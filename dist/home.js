(() => {
  // src/mnemonic-input.js
  function createWordInputRow(index) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.className = "mnemonic-index";
    span.textContent = String(index);
    const input = document.createElement("input");
    input.type = "text";
    input.className = "mnemonic-word-input";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("data-word-index", String(index));
    li.appendChild(span);
    li.appendChild(input);
    return li;
  }
  function mountMnemonicWordInputs(listAId, listBId) {
    const listA = document.getElementById(listAId);
    const listB = document.getElementById(listBId);
    if (!listA || !listB) return;
    listA.innerHTML = "";
    listB.innerHTML = "";
    for (let i = 0; i < 12; i++) {
      listA.appendChild(createWordInputRow(i + 1));
    }
    for (let i = 0; i < 12; i++) {
      listB.appendChild(createWordInputRow(i + 13));
    }
    const onPaste = (e) => {
      const text = e.clipboardData?.getData("text") || "";
      const words = text.trim().split(/\s+/).filter(Boolean);
      if (words.length < 2) return;
      e.preventDefault();
      fillMnemonicWordInputs(listAId, listBId, words);
    };
    listA.addEventListener("paste", onPaste);
    listB.addEventListener("paste", onPaste);
  }
  function readMnemonicFromWordInputs(listAId, listBId) {
    const words = [];
    for (const listId of [listAId, listBId]) {
      const list = document.getElementById(listId);
      if (!list) continue;
      list.querySelectorAll(".mnemonic-word-input").forEach((inp) => {
        const w = inp.value.trim();
        if (w) words.push(w);
      });
    }
    return words.join(" ");
  }
  function clearMnemonicWordInputs(listAId, listBId) {
    for (const listId of [listAId, listBId]) {
      document.getElementById(listId)?.querySelectorAll(".mnemonic-word-input").forEach((inp) => {
        inp.value = "";
      });
    }
  }
  function fillMnemonicWordInputs(listAId, listBId, words) {
    const inputs = [];
    for (const listId of [listAId, listBId]) {
      document.getElementById(listId)?.querySelectorAll(".mnemonic-word-input").forEach((inp) => {
        inputs.push(inp);
      });
    }
    for (let i = 0; i < inputs.length; i++) {
      inputs[i].value = words[i] || "";
    }
  }

  // src/home/home.js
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
  var BACKUP_SESSION_KEY = "platarium_pending_backup_v1";
  var VIEWS = {
    welcome: "view-welcome",
    pin: "view-pin",
    create: "view-create",
    backup: "view-backup",
    import: "view-import",
    complete: "view-complete"
  };
  var pinFlow = "create";
  var pinValue = "";
  var layoutKey = 0;
  var pinBusy = false;
  var pinAttemptGen = 0;
  function $(id) {
    return document.getElementById(id);
  }
  function navigate(hash) {
    const next = hash.startsWith("#") ? hash : `#${hash}`;
    if (location.hash !== next) {
      location.hash = next;
    } else {
      void renderRoute();
    }
  }
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, "") || "onboarding";
    const parts = raw.split("/").filter(Boolean);
    if (parts[0] !== "onboarding") {
      return { name: "welcome", flow: null };
    }
    if (parts.length === 1) return { name: "welcome", flow: null };
    if (parts[1] === "pin") {
      const flow = parts[2] === "import" ? "import" : "create";
      return { name: "pin", flow };
    }
    if (parts[1] === "unlock") return { name: "unlock", flow: "unlock" };
    if (parts[1] === "create") return { name: "create", flow: "create" };
    if (parts[1] === "backup") return { name: "backup", flow: "create" };
    if (parts[1] === "import") return { name: "import", flow: "import" };
    if (parts[1] === "complete") return { name: "complete", flow: null };
    return { name: "welcome", flow: null };
  }
  function showView(name) {
    const viewName = name === "unlock" ? "pin" : name;
    for (const [key, id] of Object.entries(VIEWS)) {
      const el = $(id);
      if (el) el.classList.toggle("hidden", key !== viewName);
    }
  }
  async function loadPendingBackup() {
    const { [BACKUP_SESSION_KEY]: data } = await chrome.storage.session.get(BACKUP_SESSION_KEY);
    return data && typeof data === "object" && data.mnemonic ? data : null;
  }
  async function savePendingBackup(wallet) {
    await chrome.storage.session.set({
      [BACKUP_SESSION_KEY]: {
        mnemonic: wallet.mnemonic,
        alphanumeric: wallet.alphanumeric,
        address: wallet.address,
        walletId: wallet.id
      }
    });
  }
  async function clearPendingBackup() {
    await chrome.storage.session.remove(BACKUP_SESSION_KEY);
  }
  function renderMnemonicLists(mnemonic) {
    const words = String(mnemonic).trim().split(/\s+/).filter(Boolean);
    const listA = $("backup-mnemonic-a");
    const listB = $("backup-mnemonic-b");
    if (!listA || !listB) return;
    listA.innerHTML = "";
    listB.innerHTML = "";
    const first = words.slice(0, 12);
    const second = words.slice(12, 24);
    for (let i = 0; i < first.length; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="mnemonic-index">${i + 1}</span><span class="mnemonic-word">${first[i]}</span>`;
      listA.appendChild(li);
    }
    for (let i = 0; i < second.length; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="mnemonic-index">${i + 13}</span><span class="mnemonic-word">${second[i]}</span>`;
      listB.appendChild(li);
    }
  }
  function resetBackupConfirm() {
    const ack = $("backup-ack");
    const btn = $("btn-backup-done");
    if (ack) ack.checked = false;
    if (btn) btn.disabled = true;
  }
  async function renderBackupView() {
    const pending = await loadPendingBackup();
    if (!pending) return;
    const addr = $("backup-address");
    const alpha = $("backup-alpha");
    if (addr) addr.textContent = pending.address || "";
    if (alpha) alpha.textContent = pending.alphanumeric || "";
    renderMnemonicLists(pending.mnemonic);
    resetBackupConfirm();
  }
  async function guardRoute(route) {
    const list = await api({ method: "listWallets" });
    const hasWallets = list.length > 0;
    const { unlocked } = await api({ method: "isUnlocked" });
    const pendingBackup = await loadPendingBackup();
    if (route.name === "backup") {
      if (!pendingBackup) {
        navigate(hasWallets ? "#/onboarding/complete" : "#/onboarding/create");
        return false;
      }
      if (!unlocked) {
        navigate("#/onboarding/pin/create");
        return false;
      }
      return true;
    }
    if (hasWallets && !unlocked) {
      if (route.name === "unlock" || route.name === "complete") {
        return true;
      }
      navigate("#/onboarding/unlock");
      return false;
    }
    if (hasWallets) {
      if (route.name !== "complete" && route.name !== "unlock") {
        navigate("#/onboarding/complete");
        return false;
      }
      return true;
    }
    if ((route.name === "create" || route.name === "import") && !unlocked) {
      const flow = route.name === "import" ? "import" : "create";
      navigate(`#/onboarding/pin/${flow}`);
      return false;
    }
    if (route.name === "pin" && unlocked) {
      navigate(`#/onboarding/${route.flow || "create"}`);
      return false;
    }
    if (route.name === "unlock") {
      navigate("#/onboarding");
      return false;
    }
    return true;
  }
  async function renderRoute() {
    const route = parseRoute();
    const ok = await guardRoute(route);
    if (!ok) return;
    showView(route.name);
    if (route.name === "welcome") return;
    if (route.name === "pin" || route.name === "unlock") {
      pinFlow = route.flow || "create";
      initPinGate();
      return;
    }
    if (route.name === "create") {
      $("create-err").textContent = "";
      return;
    }
    if (route.name === "backup") {
      await renderBackupView();
      return;
    }
    if (route.name === "import") {
      $("import-err").textContent = "";
    }
    if (route.name === "complete") {
      void prepareSidePanelTarget();
    }
  }
  var sidePanelTabId = null;
  var sidePanelWindowId = null;
  async function prepareSidePanelTarget() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) return;
      sidePanelTabId = tab.id ?? null;
      sidePanelWindowId = tab.windowId ?? null;
      if (tab.id != null) {
        await chrome.sidePanel.setOptions({
          tabId: tab.id,
          path: "popup/popup.html",
          enabled: true
        });
      }
    } catch {
    }
  }
  function setOpenWalletHint(show, message) {
    const el = $("open-wallet-hint");
    if (!el) return;
    if (show) {
      el.textContent = message || "Could not open the side panel here. Click the Platarium Multi Pass icon in the Chrome toolbar.";
      el.classList.remove("hidden");
    } else {
      el.textContent = "";
      el.classList.add("hidden");
    }
  }
  function openSidePanelFromExtensionPage() {
    setOpenWalletHint(false);
    if (typeof chrome.sidePanel?.open !== "function") {
      setOpenWalletHint(true);
      return;
    }
    const tryOpen = (opts) => {
      chrome.sidePanel.open(opts).catch(() => {
        setOpenWalletHint(true);
      });
    };
    if (sidePanelWindowId != null) {
      tryOpen({ windowId: sidePanelWindowId });
      return;
    }
    if (sidePanelTabId != null) {
      tryOpen({ tabId: sidePanelTabId });
      return;
    }
    chrome.tabs.getCurrent((tab) => {
      if (tab?.windowId != null) {
        tryOpen({ windowId: tab.windowId });
      } else if (tab?.id != null) {
        tryOpen({ tabId: tab.id });
      } else {
        setOpenWalletHint(true);
      }
    });
  }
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
    return {
      failCount: typeof raw.failCount === "number" && raw.failCount >= 0 ? raw.failCount : 0,
      lockUntil: typeof raw.lockUntil === "number" && raw.lockUntil >= 0 ? raw.lockUntil : 0,
      backoffExp: typeof raw.backoffExp === "number" && raw.backoffExp >= 0 ? raw.backoffExp : 0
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
      return { lockedNow: false, lockDurationSec: Math.ceil((s.lockUntil - now) / 1e3) };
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
  function setPinFeedback(kind, text) {
    const el = $("pin-feedback");
    if (!el) return;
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
    const mount = $("pin-keypad");
    if (!mount) return;
    mount.querySelectorAll(".pin-key").forEach((btn) => {
      btn.disabled = pinBusy;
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
    const mid = document.createElement("button");
    mid.type = "button";
    mid.className = "pin-key";
    mid.textContent = String(last);
    mid.addEventListener("click", () => appendPinDigit(last));
    const sp2 = document.createElement("span");
    sp2.className = "pin-keypad-spacer";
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
    if (pinBusy || pinValue.length === 0) return;
    pinValue = pinValue.slice(0, -1);
    updatePinDots();
  }
  async function onPinUnlocked() {
    await pinLockoutRecordSuccess();
    pinValue = "";
    if (pinFlow === "unlock") {
      navigate("#/onboarding/complete");
      return;
    }
    navigate(`#/onboarding/${pinFlow}`);
  }
  async function maybeAttemptPinUnlock() {
    if (pinValue.length < PIN_MIN) return;
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      setPinFeedback("warn", `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`);
      pinValue = "";
      updatePinDots();
      return;
    }
    const gen = ++pinAttemptGen;
    pinBusy = true;
    updateKeypadDisabled();
    setPinFeedback("", "");
    try {
      await api({ method: "unlock", params: { password: pinValue } });
      if (gen !== pinAttemptGen) return;
      await onPinUnlocked();
    } catch (e) {
      if (gen !== pinAttemptGen) return;
      const fail = await pinLockoutRecordFailure();
      if (fail.lockedNow) {
        const s = fail.lockDurationSec;
        setPinFeedback("warn", `Too many attempts. Wait ${Math.floor(s / 60)} min ${s % 60} sec`);
      } else {
        setPinFeedback("err", e.message || (pinFlow === "unlock" ? "Wrong PIN" : "Could not set PIN"));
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
  function initPinGate() {
    pinValue = "";
    pinBusy = false;
    pinAttemptGen += 1;
    layoutKey = randomLayoutSeed();
    setPinFeedback("", "");
    const title = $("pin-title");
    const sub = $("pin-subtitle");
    const backBtn = $("btn-pin-back");
    const passInput = $("pin-pass");
    const isUnlock = pinFlow === "unlock";
    if (title) {
      title.textContent = isUnlock ? "Unlock wallet" : "Set your PIN";
    }
    if (sub) {
      sub.textContent = isUnlock ? "Enter your PIN (4\u201312 digits) to unlock your wallet on this device." : pinFlow === "import" ? "Choose a PIN (4\u201312 digits) to encrypt your imported wallet on this device." : "Choose a PIN (4\u201312 digits) to encrypt your new wallet on this device.";
    }
    if (backBtn) backBtn.classList.toggle("hidden", isUnlock);
    if (passInput) passInput.autocomplete = isUnlock ? "current-password" : "new-password";
    renderPinKeypad();
    updatePinDots();
  }
  async function setSelectedId(id) {
    await chrome.storage.local.set({ [SELECT_KEY]: id });
  }
  $("btn-welcome-create")?.addEventListener("click", () => navigate("#/onboarding/pin/create"));
  $("btn-welcome-import")?.addEventListener("click", () => navigate("#/onboarding/pin/import"));
  $("btn-pin-back")?.addEventListener("click", () => navigate("#/onboarding"));
  $("btn-pin-pass")?.addEventListener("click", async () => {
    setPinFeedback("", "");
    try {
      await api({ method: "unlock", params: { password: $("pin-pass").value } });
      $("pin-pass").value = "";
      await onPinUnlocked();
    } catch (e) {
      setPinFeedback("err", e.message || "Could not set password");
    }
  });
  $("btn-create-back")?.addEventListener("click", async () => {
    await api({ method: "lock" }).catch(() => {
    });
    navigate("#/onboarding");
  });
  $("btn-import-back")?.addEventListener("click", async () => {
    await api({ method: "lock" }).catch(() => {
    });
    navigate("#/onboarding");
  });
  $("btn-do-create")?.addEventListener("click", async () => {
    const errEl = $("create-err");
    errEl.textContent = "";
    try {
      const name = $("create-name").value.trim() || "Account";
      const seedIndex = Number($("create-seed").value) || 0;
      const r = await api({ method: "createWallet", params: { name, seedIndex } });
      const w = r.wallet;
      $("create-name").value = "";
      await setSelectedId(w.id);
      await savePendingBackup(w);
      navigate("#/onboarding/backup");
    } catch (e) {
      errEl.textContent = e.message || String(e);
    }
  });
  $("backup-ack")?.addEventListener("change", () => {
    const btn = $("btn-backup-done");
    if (btn) btn.disabled = !$("backup-ack")?.checked;
  });
  $("btn-backup-done")?.addEventListener("click", async () => {
    if (!$("backup-ack")?.checked) return;
    await clearPendingBackup();
    navigate("#/onboarding/complete");
  });
  $("btn-do-import")?.addEventListener("click", async () => {
    const errEl = $("import-err");
    errEl.textContent = "";
    try {
      const r = await api({
        method: "restoreWallet",
        params: {
          name: $("import-name").value.trim() || "Imported",
          mnemonic: readMnemonicFromWordInputs("import-mnemonic-a", "import-mnemonic-b"),
          alphanumeric: $("import-alpha").value.trim(),
          seedIndex: Number($("import-seed").value) || 0
        }
      });
      clearMnemonicWordInputs("import-mnemonic-a", "import-mnemonic-b");
      $("import-alpha").value = "";
      if (r.wallet?.id) await setSelectedId(r.wallet.id);
      navigate("#/onboarding/complete");
    } catch (e) {
      errEl.textContent = e.message || String(e);
    }
  });
  $("btn-open-wallet")?.addEventListener("click", () => {
    openSidePanelFromExtensionPage();
  });
  $("btn-close-tab")?.addEventListener("click", () => {
    window.close();
  });
  window.addEventListener("hashchange", () => void renderRoute());
  mountMnemonicWordInputs("import-mnemonic-a", "import-mnemonic-b");
  if (!location.hash || location.hash === "#") {
    location.replace("#/onboarding");
  } else {
    void renderRoute();
  }
  window.setInterval(async () => {
    const route = parseRoute();
    if (route.name !== "pin" && route.name !== "unlock") return;
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      setPinFeedback("warn", `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`);
    }
  }, 500);
})();
