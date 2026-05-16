(() => {
  // src/popup/popup.js
  function api(payload) {
    return new Promise((resolve, reject) => {
      chrome.runtime.sendMessage({ type: "platarium_api", payload }, (r) => {
        const err = chrome.runtime.lastError;
        if (err) {
          reject(new Error(err.message));
          return;
        }
        if (r?.ok) resolve(r.result);
        else reject(new Error(r?.error || "Unknown error"));
      });
    });
  }
  var SELECT_KEY = "selectedWalletId";
  var PIN_MIN = 4;
  var PIN_MAX = 12;
  var LOCKOUT_KEY = "platarium_wallet_pin_lockout_v1";
  var FAILS_BEFORE_LOCK = 3;
  var BASE_LOCK_SEC = 60;
  function shuffleDigits(seed) {
    const a = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    let s = seed >>> 0;
    if (s === 0) s = 2654435769;
    for (let i = a.length - 1; i > 0; i--) {
      s = s * 1664525 + 1013904223 >>> 0;
      const j = s % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function randomLayoutSeed() {
    const u = new Uint32Array(1);
    crypto.getRandomValues(u);
    return u[0] >>> 0;
  }
  async function readLockout() {
    const { [LOCKOUT_KEY]: raw } = await chrome.storage.local.get(LOCKOUT_KEY);
    if (!raw || typeof raw !== "object") {
      return { failCount: 0, lockUntil: 0, backoffExp: 0 };
    }
    const o = raw;
    return {
      failCount: typeof o.failCount === "number" && o.failCount >= 0 ? o.failCount : 0,
      lockUntil: typeof o.lockUntil === "number" && o.lockUntil >= 0 ? o.lockUntil : 0,
      backoffExp: typeof o.backoffExp === "number" && o.backoffExp >= 0 ? o.backoffExp : 0
    };
  }
  async function pinLockoutRemainingMs() {
    const s = await readLockout();
    return Math.max(0, s.lockUntil - Date.now());
  }
  async function pinLockoutRecordSuccess() {
    await chrome.storage.local.set({
      [LOCKOUT_KEY]: { failCount: 0, lockUntil: 0, backoffExp: 0 }
    });
  }
  async function pinLockoutRecordFailure() {
    const now = Date.now();
    let s = await readLockout();
    if (now < s.lockUntil) {
      return {
        lockedNow: false,
        lockDurationSec: Math.ceil((s.lockUntil - now) / 1e3)
      };
    }
    s = { ...s, failCount: s.failCount + 1 };
    if (s.failCount < FAILS_BEFORE_LOCK) {
      await chrome.storage.local.set({ [LOCKOUT_KEY]: s });
      return { lockedNow: false, lockDurationSec: 0 };
    }
    const lockDurationSec = BASE_LOCK_SEC * 2 ** s.backoffExp;
    await chrome.storage.local.set({
      [LOCKOUT_KEY]: {
        failCount: 0,
        lockUntil: now + lockDurationSec * 1e3,
        backoffExp: s.backoffExp + 1
      }
    });
    return { lockedNow: true, lockDurationSec };
  }
  var pinValue = "";
  var layoutKey = randomLayoutSeed();
  var pinBusy = false;
  var pinAttemptGen = 0;
  function $(id) {
    return document.getElementById(id);
  }
  function setUnlockFeedback(kind, text) {
    const el = $("unlock-feedback");
    el.textContent = text;
    el.className = "unlock-feedback";
    if (kind === "warn") el.classList.add("unlock-feedback--warn");
    else if (kind === "err") el.classList.add("unlock-feedback--err");
  }
  function updatePinDots() {
    const el = $("pin-dots");
    if (!el) return;
    if (pinValue.length === 0) {
      el.textContent = "\xB7 \xB7 \xB7 \xB7";
      el.classList.add("pin-dots--empty");
    } else {
      el.classList.remove("pin-dots--empty");
      el.textContent = "\u2022".repeat(pinValue.length);
    }
  }
  function updateKeypadDisabled() {
    const busy = pinBusy;
    const mount = $("pin-keypad");
    if (!mount) return;
    mount.querySelectorAll(".pin-key").forEach((btn) => {
      btn.disabled = busy;
    });
  }
  function renderPinKeypad() {
    const mount = $("pin-keypad");
    if (!mount) return;
    mount.innerHTML = "";
    const order = shuffleDigits(layoutKey);
    const first9 = order.slice(0, 9);
    const last = order[9];
    const grid = document.createElement("div");
    grid.className = "pin-keypad-grid";
    for (const d of first9) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pin-key";
      btn.textContent = String(d);
      btn.addEventListener("click", () => appendPinDigit(d));
      grid.appendChild(btn);
    }
    const rowLast = document.createElement("div");
    rowLast.className = "pin-keypad-row-last";
    const sp1 = document.createElement("span");
    sp1.className = "pin-keypad-spacer";
    sp1.setAttribute("aria-hidden", "true");
    const mid = document.createElement("button");
    mid.type = "button";
    mid.className = "pin-key";
    mid.textContent = String(last);
    mid.addEventListener("click", () => appendPinDigit(last));
    const sp2 = document.createElement("span");
    sp2.className = "pin-keypad-spacer";
    sp2.setAttribute("aria-hidden", "true");
    rowLast.appendChild(sp1);
    rowLast.appendChild(mid);
    rowLast.appendChild(sp2);
    const back = document.createElement("button");
    back.type = "button";
    back.className = "pin-key pin-key-back";
    back.textContent = "Delete";
    back.addEventListener("click", backspacePin);
    mount.appendChild(grid);
    mount.appendChild(rowLast);
    mount.appendChild(back);
    updateKeypadDisabled();
  }
  function appendPinDigit(d) {
    if (pinBusy) return;
    void (async () => {
      const rem = await pinLockoutRemainingMs();
      if (rem > 0) return;
      if (pinValue.length >= PIN_MAX) return;
      pinValue += String(d);
      updatePinDots();
      await maybeAttemptPinUnlock();
    })();
  }
  function backspacePin() {
    if (pinBusy) return;
    if (pinValue.length === 0) return;
    pinValue = pinValue.slice(0, -1);
    updatePinDots();
  }
  async function maybeAttemptPinUnlock() {
    if (pinValue.length < PIN_MIN) return;
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      setUnlockFeedback(
        "warn",
        `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`
      );
      pinValue = "";
      updatePinDots();
      return;
    }
    const gen = ++pinAttemptGen;
    pinBusy = true;
    updateKeypadDisabled();
    setUnlockFeedback("", "");
    try {
      await api({ method: "unlock", params: { password: pinValue } });
      if (gen !== pinAttemptGen) return;
      await pinLockoutRecordSuccess();
      pinValue = "";
      await refreshUnlockState();
    } catch (e) {
      if (gen !== pinAttemptGen) return;
      const fail = await pinLockoutRecordFailure();
      if (fail.lockedNow) {
        const s = fail.lockDurationSec;
        setUnlockFeedback(
          "warn",
          `Too many attempts. Wait ${Math.floor(s / 60)} min ${s % 60} sec`
        );
      } else {
        setUnlockFeedback("err", e.message || "Wrong PIN");
      }
      pinValue = "";
      layoutKey = randomLayoutSeed();
      renderPinKeypad();
      updatePinDots();
    } finally {
      if (gen === pinAttemptGen) {
        pinBusy = false;
        updateKeypadDisabled();
      }
    }
  }
  async function readSiteAuthPrompt() {
    const { messengerSiteAuthPrompt } = await chrome.storage.session.get(
      "messengerSiteAuthPrompt"
    );
    return messengerSiteAuthPrompt && typeof messengerSiteAuthPrompt === "object" && messengerSiteAuthPrompt.id ? messengerSiteAuthPrompt : null;
  }
  async function maybeShowSiteAuthOverlay() {
    const overlay = $("site-auth-overlay");
    const originEl = $("site-auth-origin");
    if (!overlay || !originEl) return;
    const p = await readSiteAuthPrompt();
    if (!p?.id) {
      overlay.classList.add("hidden");
      return;
    }
    try {
      const r = await api({ method: "isUnlocked" });
      if (!r.unlocked) {
        overlay.classList.add("hidden");
        return;
      }
      originEl.textContent = String(p.origin || p.hostname || "");
      overlay.classList.remove("hidden");
    } catch {
      overlay.classList.add("hidden");
    }
  }
  async function updateUnlockSubtitle() {
    const sub = $("unlock-subtitle");
    if (!sub) return;
    const pending = await readSiteAuthPrompt();
    let pendingHint = "";
    if (pending?.origin) {
      pendingHint = `Unlock first, then confirm access for ${pending.hostname || pending.origin}. `;
    }
    try {
      const list = await api({ method: "listWallets" });
      sub.textContent = pendingHint + (list.length === 0 ? "Choose a PIN (4\u201312 digits). It encrypts all accounts on this device \u2014 same idea as the messenger app." : "Enter your PIN to unlock encrypted accounts.");
    } catch {
      sub.textContent = pendingHint + "Enter your PIN to unlock.";
    }
  }
  async function refreshLockoutBanner() {
    if ($("panel-unlock").classList.contains("hidden")) return;
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      setUnlockFeedback(
        "warn",
        `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`
      );
    } else {
      const el = $("unlock-feedback");
      if (el.classList.contains("unlock-feedback--warn")) {
        setUnlockFeedback("", "");
      }
    }
  }
  function initPinGate() {
    pinValue = "";
    pinBusy = false;
    pinAttemptGen += 1;
    layoutKey = randomLayoutSeed();
    setUnlockFeedback("", "");
    renderPinKeypad();
    updatePinDots();
    void updateUnlockSubtitle();
  }
  async function getSelectedId() {
    const { [SELECT_KEY]: id } = await chrome.storage.local.get(SELECT_KEY);
    return id || null;
  }
  async function setSelectedId(id) {
    await chrome.storage.local.set({ [SELECT_KEY]: id });
  }
  function showMain(on) {
    $("panel-unlock").classList.toggle("hidden", on);
    $("panel-main").classList.toggle("hidden", !on);
  }
  function shortHost(url) {
    try {
      const u = new URL(url);
      return u.hostname.replace(/^www\./, "");
    } catch {
      return "Custom RPC";
    }
  }
  function updateNetworkPill() {
    const rpc = $("rpc-url").value.trim();
    $("network-label").textContent = rpc ? shortHost(rpc) : "Network";
  }
  async function refreshHeroBalance() {
    const setBal = (t) => {
      $("balance-display").textContent = t;
      const mir = $("dash-asset-native-bal");
      if (mir) mir.textContent = t;
    };
    setBal("\u2026");
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      setBal("\u2014");
      return;
    }
    try {
      const bal = await api({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(w.address)}` }
      });
      const v = typeof bal === "object" && bal !== null && "balance" in bal ? bal.balance : String(bal);
      setBal(formatBalanceDisplay(v));
    } catch {
      setBal("\u2014");
    }
  }
  function formatBalanceDisplay(raw) {
    const s = String(raw);
    const n = parseFloat(s.replace(/,/g, ""));
    if (Number.isFinite(n)) {
      const rounded = Math.abs(n) >= 1e12 ? n.toExponential(6) : n.toLocaleString(void 0, { maximumFractionDigits: 12 });
      return rounded;
    }
    return s;
  }
  async function refreshUnlockState() {
    const r = await api({ method: "isUnlocked" });
    showMain(r.unlocked);
    if (r.unlocked) {
      await loadRpcField();
      updateNetworkPill();
      await refreshWallets();
      await refreshHeroBalance();
    } else {
      initPinGate();
    }
    await maybeShowSiteAuthOverlay();
  }
  async function loadRpcField() {
    const s = await api({ method: "getSettings" });
    $("rpc-url").value = s.rpcBaseUrl || "";
  }
  async function refreshWallets() {
    const list = await api({ method: "listWallets" });
    const sel = $("wallet-select");
    sel.innerHTML = "";
    let cur = await getSelectedId();
    if (cur && !list.some((w2) => w2.id === cur)) cur = null;
    for (const w2 of list) {
      const o = document.createElement("option");
      o.value = w2.id;
      o.textContent = `${w2.name}`;
      if (w2.id === cur) o.selected = true;
      sel.appendChild(o);
    }
    if (list.length && !sel.value) {
      await setSelectedId(list[0].id);
      sel.value = list[0].id;
    }
    const wid = sel.value;
    const w = list.find((x) => x.id === wid);
    $("addr-display").textContent = w ? w.address : "No account selected";
  }
  function switchTab(tab) {
    document.querySelectorAll(".nav-item").forEach((b) => {
      const active = b.dataset.tab === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-current", active ? "page" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("hidden", p.id !== `tab-${tab}`);
    });
  }
  $("btn-unlock").onclick = async () => {
    setUnlockFeedback("", "");
    try {
      await api({
        method: "unlock",
        params: { password: $("unlock-pass").value }
      });
      await pinLockoutRecordSuccess();
      $("unlock-pass").value = "";
      await refreshUnlockState();
    } catch (e) {
      setUnlockFeedback("err", e.message || "Wrong password");
    }
  };
  $("btn-lock").onclick = async () => {
    await api({ method: "lock" });
    $("balance-display").textContent = "\u2014";
    await refreshUnlockState();
  };
  $("btn-save-rpc").onclick = async () => {
    await api({
      method: "setRpcUrl",
      params: { rpcBaseUrl: $("rpc-url").value.trim() }
    });
    updateNetworkPill();
  };
  $("rpc-url").addEventListener("change", updateNetworkPill);
  $("rpc-url").addEventListener("input", updateNetworkPill);
  $("wallet-select").onchange = async () => {
    await setSelectedId($("wallet-select").value);
    await refreshWallets();
    await refreshHeroBalance();
  };
  $("btn-copy-addr").onclick = async () => {
    const text = $("addr-display").textContent;
    if (!text || text === "No account selected") return;
    try {
      await navigator.clipboard.writeText(text);
      const btn = $("btn-copy-addr");
      const prev = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => {
        btn.textContent = prev;
      }, 1600);
    } catch {
      $("addr-display").title = text;
    }
  };
  $("btn-hero-refresh").onclick = () => refreshHeroBalance();
  $("btn-delete").onclick = async () => {
    const id = $("wallet-select").value;
    if (!id || !confirm(
      "Remove this account from the extension? Your phrase stays safe if you backed it up."
    )) {
      return;
    }
    await api({ method: "deleteWallet", params: { id } });
    await setSelectedId(null);
    await refreshWallets();
    await refreshHeroBalance();
  };
  $("btn-create").onclick = async () => {
    $("create-out").textContent = "";
    try {
      const name = $("new-name").value.trim() || "Account";
      const seedIndex = Number($("new-seed").value) || 0;
      const r = await api({
        method: "createWallet",
        params: { name, seedIndex }
      });
      $("create-out").textContent = JSON.stringify(r.wallet, null, 2);
      $("new-name").value = "";
      await refreshWallets();
      await refreshHeroBalance();
    } catch (e) {
      $("create-out").textContent = e.message;
    }
  };
  $("btn-restore").onclick = async () => {
    $("restore-err").textContent = "";
    try {
      await api({
        method: "restoreWallet",
        params: {
          name: $("rest-name").value.trim() || "Imported",
          mnemonic: $("rest-mnemonic").value.trim(),
          alphanumeric: $("rest-alpha").value.trim(),
          seedIndex: Number($("rest-seed").value) || 0
        }
      });
      $("rest-mnemonic").value = "";
      $("rest-alpha").value = "";
      await refreshWallets();
      await refreshHeroBalance();
    } catch (e) {
      $("restore-err").textContent = e.message;
    }
  };
  $("btn-balance").onclick = async () => {
    $("network-out").textContent = "";
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      $("network-out").textContent = "Select an account first.";
      return;
    }
    try {
      const bal = await api({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(w.address)}` }
      });
      $("network-out").textContent = JSON.stringify(bal, null, 2);
    } catch (e) {
      $("network-out").textContent = e.message;
    }
  };
  $("btn-status").onclick = async () => {
    $("network-out").textContent = "";
    try {
      const st = await api({
        method: "rpc",
        params: { path: "/rpc/status" }
      });
      $("network-out").textContent = JSON.stringify(st, null, 2);
    } catch (e) {
      $("network-out").textContent = e.message;
    }
  };
  $("btn-sign-send").onclick = async () => {
    $("send-out").textContent = "";
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      $("send-out").textContent = "Select an account on the Wallet tab.";
      return;
    }
    const to = $("tx-to").value.trim();
    if (!to) {
      $("send-out").textContent = "Recipient address is required.";
      return;
    }
    try {
      const signed = await api({
        method: "signGatewayTx",
        params: {
          walletId: wid,
          tx: {
            from: w.address,
            to,
            asset: $("tx-asset").value.trim() || "PLP",
            amount: $("tx-amount").value.trim(),
            fee_uplp: $("tx-fee").value.trim(),
            nonce: Number($("tx-nonce").value),
            reads: [],
            writes: []
          }
        }
      });
      const body = { ...signed };
      delete body._dual;
      const out = await api({
        method: "rpc",
        params: {
          path: "/pg-sendtx",
          method: "POST",
          body
        }
      });
      $("send-out").textContent = JSON.stringify({ signed: body, response: out }, null, 2);
      await refreshHeroBalance();
    } catch (e) {
      $("send-out").textContent = e.message;
    }
  };
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });
  var siteAuthAllow = $("site-auth-allow");
  var siteAuthDeny = $("site-auth-deny");
  if (siteAuthAllow) {
    siteAuthAllow.onclick = async () => {
      const p = await readSiteAuthPrompt();
      if (!p?.id) return;
      try {
        await api({
          method: "respondMessengerSiteAuth",
          params: { id: p.id, approved: true }
        });
      } catch (e) {
        console.error(e);
      }
      $("site-auth-overlay")?.classList.add("hidden");
    };
  }
  if (siteAuthDeny) {
    siteAuthDeny.onclick = async () => {
      const p = await readSiteAuthPrompt();
      if (!p?.id) return;
      try {
        await api({
          method: "respondMessengerSiteAuth",
          params: { id: p.id, approved: false }
        });
      } catch (e) {
        console.error(e);
      }
      $("site-auth-overlay")?.classList.add("hidden");
    };
  }
  chrome.storage.session.onChanged.addListener((_changes, area) => {
    if (area !== "session") return;
    void maybeShowSiteAuthOverlay();
    void updateUnlockSubtitle();
  });
  window.setInterval(() => void refreshLockoutBanner(), 500);
  refreshUnlockState();
})();
