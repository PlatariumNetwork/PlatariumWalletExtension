(() => {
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
  var VIEWS = {
    welcome: "view-welcome",
    pin: "view-pin",
    create: "view-create",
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
    if (parts[1] === "create") return { name: "create", flow: "create" };
    if (parts[1] === "import") return { name: "import", flow: "import" };
    if (parts[1] === "complete") return { name: "complete", flow: null };
    return { name: "welcome", flow: null };
  }
  function showView(name) {
    for (const [key, id] of Object.entries(VIEWS)) {
      const el = $(id);
      if (el) el.classList.toggle("hidden", key !== name);
    }
  }
  async function guardRoute(route) {
    const list = await api({ method: "listWallets" });
    const hasWallets = list.length > 0;
    const { unlocked } = await api({ method: "isUnlocked" });
    if (hasWallets && route.name !== "complete") {
      navigate("#/onboarding/complete");
      return false;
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
    return true;
  }
  async function renderRoute() {
    const route = parseRoute();
    const ok = await guardRoute(route);
    if (!ok) return;
    showView(route.name);
    if (route.name === "welcome") return;
    if (route.name === "pin") {
      pinFlow = route.flow || "create";
      initPinGate();
      return;
    }
    if (route.name === "create") {
      $("create-result")?.classList.add("hidden");
      $("create-err").textContent = "";
      return;
    }
    if (route.name === "import") {
      $("import-err").textContent = "";
    }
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
        setPinFeedback("err", e.message || "Could not set PIN");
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
    const sub = $("pin-subtitle");
    if (sub) {
      sub.textContent = pinFlow === "import" ? "Choose a PIN (4\u201312 digits) to encrypt your imported wallet on this device." : "Choose a PIN (4\u201312 digits) to encrypt your new wallet on this device.";
    }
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
      $("create-out").textContent = [
        `Mnemonic:
${w.mnemonic}`,
        `
Alphanumeric:
${w.alphanumeric}`,
        `
Address:
${w.address}`
      ].join("\n");
      $("create-result")?.classList.remove("hidden");
      $("create-name").value = "";
      await setSelectedId(w.id);
    } catch (e) {
      errEl.textContent = e.message || String(e);
    }
  });
  $("btn-create-done")?.addEventListener("click", () => {
    $("create-result")?.classList.add("hidden");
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
          mnemonic: $("import-mnemonic").value.trim(),
          alphanumeric: $("import-alpha").value.trim(),
          seedIndex: Number($("import-seed").value) || 0
        }
      });
      $("import-mnemonic").value = "";
      $("import-alpha").value = "";
      if (r.wallet?.id) await setSelectedId(r.wallet.id);
      navigate("#/onboarding/complete");
    } catch (e) {
      errEl.textContent = e.message || String(e);
    }
  });
  $("btn-open-wallet")?.addEventListener("click", async () => {
    try {
      await api({ method: "openWalletPanel", params: {} });
    } catch {
    }
  });
  $("btn-close-tab")?.addEventListener("click", () => {
    window.close();
  });
  window.addEventListener("hashchange", () => void renderRoute());
  if (!location.hash || location.hash === "#") {
    location.replace("#/onboarding");
  } else {
    void renderRoute();
  }
  window.setInterval(async () => {
    if (parseRoute().name !== "pin") return;
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      setPinFeedback("warn", `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`);
    }
  }, 500);
})();
