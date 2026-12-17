(() => {
  // src/popup/session.js
  var session = {
    ZERO_BALANCE: "0",
    HIDE_BALANCES_KEY: "platariumBalancesHidden",
    SHOW_ZERO_KEY: "platariumShowZeroAssets",
    HIDDEN_TOKENS_KEY: "platariumHiddenTokens",
    CUSTOM_TOKENS_KEY: "platariumCustomAssets",
    BALANCE_CACHE_KEY: "platariumBalanceCache",
    balanceFetchedAt: /* @__PURE__ */ new Map(),
    balancesHidden: false,
    showZeroAssets: false,
    SELECT_KEY: "selectedWalletId",
    ONBOARDING_OPENED_KEY: "platarium_onboarding_tab_opened_v1",
    CREATE_BACKUP_SESSION_KEY: "platarium_popup_create_backup_v1",
    MEMO_WRITE_PREFIX: "memo:",
    revealedWalletSecrets: null,
    PANEL_IDS: [
      "panel-setup-required",
      "panel-unlock",
      "panel-main"
    ],
    /** PIN unlock - same UX pattern as MessengerPinGate + PinKeypad */
    PIN_MIN: 4,
    PIN_MAX: 20,
    LOCKOUT_KEY: "platarium_wallet_pin_lockout_v1",
    FAILS_BEFORE_LOCK: 3,
    BASE_LOCK_SEC: 60,
    pinValue: "",
    cachedUnlockPassword: null,
    layoutKey: null,
    pinBusy: false,
    pinAttemptGen: 0,
    networkAssets: {
      ethereum: {
        symbol: "ETH",
        unit: "ETH",
        name: "Ethereum",
        network: "Sepolia",
        mark: "ETH",
        status: "loading",
        display: "\u2026",
        address: "",
        error: ""
      },
      ton: {
        symbol: "GRAM",
        unit: "GRAM",
        name: "GRAM",
        network: "GRAM",
        mark: "GRAM",
        status: "loading",
        display: "\u2026",
        address: "",
        error: ""
      },
      tokens: [],
      jettons: []
    },
    networkBalanceGen: 0,
    networkBalanceJob: null,
    networkBalanceQueued: null,
    receiptMemory: /* @__PURE__ */ new Map(),
    selectedHomeAsset: "PLP",
    pickAction: null,
    sendStep: "compose",
    sendResultOk: false,
    sendDetailsOpen: false,
    sendDraft: null,
    splitSymbol: "",
    assetGroups: /* @__PURE__ */ new Map(),
    ethereumHistory: { status: "idle", rows: [], error: "", address: "", nativeNext: null, tokenNext: null },
    tonHistory: { status: "idle", rows: [], error: "", address: "", nativeNext: null, jettonNext: null },
    hiddenTokenIds: /* @__PURE__ */ new Set(),
    customTokens: [],
    customJettons: [],
    activityAssetFilter: "all",
    activityLoadingMore: false,
    showHiddenTokens: false,
    usdPrices: { ETH: null, GRAM: null, USDT: null },
    usdChanges: { ETH: null, GRAM: null, USDT: null },
    activityReceiptById: /* @__PURE__ */ new Map(),
    activityReceiptWatch: 0,
    SETTINGS_STEPS: ["list", "security", "language", "appearance", "accounts", "network"],
    settingsStep: "list",
    selectedAsset: null,
    currentView: "wallet",
    ASSET_SEND_MS: 440,
    NAV_TRANSITION_MS: 440,
    slideTransitioning: false,
    slideTransitionTimer: null,
    VIEW_RANK: {
      wallet: 0,
      activity: 0,
      assets: 1,
      split: 1,
      settings: 1,
      deals: 1,
      asset: 2,
      receive: 2,
      send: 3
    },
    SETTINGS_STEP_RANK: {
      list: 0,
      security: 1,
      language: 1,
      appearance: 1,
      accounts: 1,
      network: 1
    },
    chartRange: "7d",
    receivePanelOpen: false,
    assetPageData: null,
    homePageData: null,
    SEND_PLP_ICON: '<img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />',
    feeQuoteGen: 0,
    receiptWatch: 0,
    dealsController: null,
    pendingConfirmDeals: [],
    pendingConfirmBusy: "",
    feeTimer: 0
  };

  // src/popup/dom.js
  function $(id) {
    return document.getElementById(id);
  }
  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // src/popup/api.js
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

  // src/i18n/locales/en.js
  var en_default = {
    "app.title": "Platarium Multi Pass",
    "nav.wallet": "Wallet",
    "nav.home": "Home",
    "nav.assets": "Assets",
    "nav.activity": "Activity",
    "nav.send": "Send",
    "nav.settings": "Settings",
    "nav.preferences": "Preferences",
    "nav.preferencesShort": "Prefs",
    "nav.primary": "Primary",
    "setup.title": "Set up your wallet",
    "setup.subtitle": "Onboarding opens in a full browser tab - like Trust Wallet - so you have enough space for your recovery phrase and PIN.",
    "setup.openOnboarding": "Open onboarding",
    "unlock.title": "Platarium Multi Pass",
    "unlock.usePassword": "Use full encryption password instead",
    "unlock.passwordHint": "If your vault was created with letters or symbols, unlock here (same encryption as before).",
    "unlock.password": "Password",
    "unlock.unlock": "Unlock",
    "unlock.enterPin": "Enter your PIN to unlock encrypted accounts.",
    "unlock.pendingSite": "Unlock first, then confirm access for {site}. ",
    "wallet.title": "Wallet",
    "wallet.overview": "Overview",
    "wallet.totalBalance": "Total balance",
    "wallet.refreshBalance": "Refresh balance",
    "wallet.activeAccount": "Active account",
    "wallet.copy": "Copy",
    "wallet.copied": "Copied",
    "wallet.fullAddress": "Full address",
    "wallet.assets": "Assets",
    "wallet.nativeMeta": "Native \xB7 this network",
    "wallet.multichain": "Multichain",
    "wallet.roadmap": "roadmap",
    "wallet.chainsFootnote": "Additional chains will plug in as modules - no extra chains in this build.",
    "wallet.activity": "Activity",
    "wallet.noActivity": "No activity yet",
    "wallet.noActivityDesc": "Your sent and received transactions will appear here.",
    "wallet.selectAssetHint": "Tap an asset to send",
    "wallet.openAssetHint": "Tap an asset to view details",
    "wallet.selectedAsset": "{asset} selected",
    "wallet.send": "Send",
    "home.currentBalance": "Current balance",
    "home.totalBalance": "Total balance",
    "home.viewAll": "View all",
    "activity.all": "All",
    "activity.receipt": "Receipt",
    "activity.close": "Close",
    "activity.loadMore": "Load older",
    "activity.loadFailed": "Older transfers could not be loaded.",
    "activity.pendingTitle": "Waiting for confirmation",
    "activity.pendingAccept": "Deal ready to accept",
    "tokens.add": "Add",
    "tokens.placeholder": "0x\u2026 or UQ\u2026",
    "tokens.added": "Token added.",
    "tokens.invalid": "Enter a Sepolia contract or a GRAM jetton address.",
    "tokens.native": "That is the network coin. It is already in the list.",
    "tokens.hide": "Hide",
    "tokens.unhide": "Unhide",
    "tokens.hidden": "Hidden ({count})",
    "tokens.showListed": "Back to tokens",
    "incoming.title": "Received",
    "incoming.body": "{amount}",
    "home.last24h": "last 24 hours",
    "home.receive": "Receive",
    "home.featureSoon": "Soon",
    "deals.nav": "Deals",
    "deals.title": "Deals",
    "deals.back": "Back to wallet",
    "deals.mine": "My deals",
    "deals.volunteer": "Volunteer",
    "deals.counterparty": "Counterparty address",
    "deals.node": "Guarantor",
    "deals.nodeHint": "Assigned by the network. You cannot choose it.",
    "deals.noGuarantor": "This node has not published a guarantor address.",
    "deals.lockedBadge": "Locked",
    "deals.guaranteedBadge": "Under guarantee",
    "deals.amount": "Amount (PLP)",
    "deals.terms": "Terms",
    "deals.days": "Days until expiry",
    "deals.create": "Lock PLP",
    "deals.feePreview": "Node fee if both agree: {peaceful} PLP. If volunteers decide: {dispute} PLP.",
    "deals.loading": "Loading\u2026",
    "deals.empty": "No deals yet",
    "deals.unavailable": "Deal list is not on this network yet",
    "deals.accept": "Accept",
    "deals.lockedHint": "An open deal stays locked until both agree or volunteers decide.",
    "deals.unknownStatus": "Open",
    "deals.noTerms": "No terms text",
    "deals.required": "Counterparty and terms are required",
    "deals.badDays": "Expiry must be at least 1 day",
    "deals.noCases": "No open cases",
    "deals.fulfilled": "Fulfilled",
    "deals.notFulfilled": "Not fulfilled",
    "deals.volunteerNote": "You see the terms only. Addresses and amounts stay off this screen.",
    "deals.casesTitle": "Cases waiting for your vote",
    "deals.bondNone": "You are not a volunteer yet.",
    "deals.bondLock": "Become a volunteer: lock {amount} PLP",
    "deals.bondActive": "Volunteer. Bond: {amount} PLP. You can be drawn for a case.",
    "deals.bondMaturing": "Bond: {amount} PLP. You can be drawn from {when}.",
    "deals.bondCut": "Bond: {amount} PLP. It was cut too far to seat you. Withdraw it and bond again.",
    "deals.bondWithdraw": "Withdraw bond",
    "deals.bondRules": "A bond counts after 7 days. If you are drawn and do not vote within {days} days, {slash} PLP of the bond is taken. You cannot withdraw while you sit on an open case.",
    "deals.youVoted": "You voted: {verdict}",
    "deals.votingClosed": "Voting on this case is closed.",
    "deals.voteUntil": "Vote until {when}",
    "deals.stateVoting": "Volunteers have voted: {voted} of 5. Voting ends {when}.",
    "deals.stateSilent": "The panel did not decide. A new panel can be drawn.",
    "deals.statePending": "Verdict: {verdict}. It can be appealed until {when}.",
    "deals.stateAppeal": "Appeal in progress.",
    "deals.appealCost": "The appeal fee is {amount} PLP.",
    "deals.act.complaint": "Open a complaint",
    "deals.act.verdict": "Record the verdict",
    "deals.act.silent": "Panel did not vote",
    "deals.act.seatSecond": "Draw a new panel",
    "deals.act.unresolved": "Close without a verdict",
    "deals.act.appeal": "Appeal",
    "deals.act.appealVerdict": "Record the appeal verdict",
    "home.holdLine": "Frozen {locked} PLP \xB7 incoming under guarantee {receivable} PLP",
    "home.more": "More",
    "home.myAssets": "My assets",
    "home.hideBalances": "Hide balances",
    "home.showBalances": "Show balances",
    "home.showZero": "Show zero balances",
    "home.hideZero": "Hide zero balances",
    "home.seeAll": "See all",
    "home.assetTabs": "Asset categories",
    "home.tabCrypto": "Crypto",
    "home.tabNfts": "NFTs",
    "home.tabOther": "Other",
    "home.activity": "Activity",
    "home.noActivity": "No recent activity",
    "home.scanQr": "Receive",
    "assets.backToWallet": "Back to wallet",
    "assets.empty": "No assets yet",
    "activity.backToWallet": "Back to wallet",
    "accounts.title": "Accounts",
    "accounts.lead": "Switch between wallets - all accounts stay on this device.",
    "accounts.listAria": "Your accounts",
    "accounts.createNew": "Create new wallet",
    "accounts.importExisting": "Import existing",
    "accounts.createLead": "Adds a new account without removing existing ones.",
    "accounts.importLead": "Import another recovery phrase as a separate account.",
    "accounts.empty": "No accounts yet",
    "accounts.defaultName": "Account",
    "accounts.importedName": "Imported",
    "accounts.switching": "Switching to {name}\u2026",
    "accounts.switched": "{name} is now active",
    "wallet.noAccountSelected": "No account selected",
    "wallet.network": "Network",
    "wallet.lock": "Lock wallet",
    "autoLock.title": "Still here?",
    "autoLock.body": "Press to stay in without the password.",
    "autoLock.stay": "I'm still here",
    "autoLock.leaving": "Signing out in {seconds}s",
    "wallet.rpcEndpoint": "RPC endpoint",
    "send.sendingAsset": "Sending",
    "send.backToWallet": "Back to wallet",
    "send.backToAsset": "Back to asset",
    "asset.backToWallet": "Back to wallet",
    "asset.receive": "Receive",
    "asset.backToChart": "Back to chart",
    "asset.yourAddress": "Your address",
    "asset.transactions": "Transactions",
    "asset.noTransactions": "No transactions yet",
    "asset.loading": "Loading\u2026",
    "asset.chartRange": "Chart range",
    "asset.allTime": "All",
    "asset.received": "Received",
    "asset.sent": "Sent",
    "asset.self": "Self",
    "send.heading": "Send",
    "send.feePreview": "Fee preview",
    "send.feeFootnote": "Gas quotes & fiat conversion are placeholders until RPC exposes estimates.",
    "send.hint": "Sign and broadcast a gateway transaction (Platarium Core format).",
    "send.recipient": "Recipient",
    "send.amount": "Amount (PLP)",
    "send.amountOf": "Amount ({symbol})",
    "send.amountHint": "Enter PLP. Converted to \u03BCPLP automatically before signing (1 PLP = 1,000,000 \u03BCPLP). Example: 0.001 PLP \u2192 1000 \u03BCPLP on-chain.",
    "send.networkFeeEth": "Paid in ETH on Sepolia",
    "send.networkFeeGram": "Paid in GRAM",
    "send.feeUpTo": "Up to {fee}",
    "send.feeAbout": "About {fee}",
    "send.feeExact": "{fee}",
    "send.feeLoading": "Estimating fee\u2026",
    "send.feePaid": "Fee paid",
    "send.addressNew": "New address. Check every character before you sign.",
    "send.addressKnown": "You have sent to this address before.",
    "send.addressOwn": "This is your own address.",
    "send.addressChecksum": "Address checksum does not match.",
    "send.addressZero": "This is the zero address.",
    "send.addressBounce": "Bounceable address. An undeployed wallet sends the transfer back.",
    "send.addressMainnet": "This address is marked for mainnet.",
    "send.invalidPlp": "Enter a Platarium address (Px\u2026).",
    "send.explorer": "Explorer",
    "send.openExplorer": "View in explorer",
    "send.chainHint": "Signed on this device. The balance changes after the network accepts the transfer.",
    "send.invalidEth": "Enter a Sepolia address (0x\u2026).",
    "send.invalidGram": "Enter a GRAM address.",
    "send.addressTestnet": "This address is marked for testnet.",
    "send.invalidAmount": "Enter an amount greater than zero.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "Asset",
    "send.assetPlaceholder": "PLP or Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "Optional destination tag",
    "send.memoFootnote": "Supported for PLP and Platarium tokens. Included in transaction writes.",
    "send.reviewSend": "Review & send",
    "send.continueToReview": "Continue",
    "send.reviewTitle": "Review",
    "send.reviewKicker": "You are sending",
    "send.confirmSend": "Confirm & send",
    "send.editTransfer": "Edit",
    "send.submitting": "Sending\u2026",
    "send.submittingHint": "Stay on this screen until signing finishes.",
    "send.successTitle": "Transaction sent",
    "send.successSub": "The network is processing your transfer.",
    "send.successConfirmed": "Transfer confirmed on-chain.",
    "send.failTitle": "Transaction failed",
    "send.failSub": "Nothing was deducted. You can edit and try again.",
    "send.done": "Done",
    "send.tryAgain": "Try again",
    "send.showDetails": "Transaction details",
    "send.hideDetails": "Hide details",
    "send.networkFee": "Network fee",
    "send.txDetails": "Transaction details",
    "send.from": "From",
    "send.to": "To",
    "send.status": "Status",
    "send.hash": "Hash",
    "send.rawResponse": "Raw response",
    "send.memoCopied": "Memo tag copied to clipboard",
    "send.statusSubmitted": "Submitted",
    "send.statusConfirmed": "Confirmed",
    "send.statusFailed": "Failed",
    "send.selectAccount": "Select an account first.",
    "send.recipientRequired": "Recipient address is required.",
    "send.invalidNonce": "Invalid nonce. Refresh the send form and try again.",
    "send.invalidFee": "Fee must be at least 1 \u03BCPLP.",
    "send.insufficientFee": "Not enough PLP for the network fee (need {required} \u03BCPLP, {available} \u03BCPLP available from your balance).",
    "send.feeAvailable": "Network fee is paid from your PLP balance ({amount} \u03BCPLP available).",
    "settings.backToList": "Back to preferences",
    "settings.screenTitle": "Preferences categories",
    "settings.preferences": "Preferences",
    "settings.security": "Security",
    "settings.vaultEncryption": "Vault encryption",
    "settings.keyDerivation": "Key derivation",
    "settings.cloudSync": "Cloud sync",
    "settings.phishingScanner": "Phishing scanner",
    "settings.notEnabled": "not enabled",
    "settings.planned": "planned",
    "settings.recoveryPhrase": "Recovery phrase",
    "settings.seedWarning": "Never share your recovery phrase or alphanumeric code with anyone - including support staff, websites, or apps. Anyone with these secrets can steal your funds.",
    "settings.seedConfirmHint": "Confirm your PIN or encryption password to view the recovery phrase for the active account.",
    "settings.seedUnlockedHint": "Your wallet is unlocked. Tap below to view the recovery phrase for the active account.",
    "settings.seedRevealedWarning": "Do not share this recovery phrase with anyone. Anyone with these words can control your wallet.",
    "settings.seedRevealLoading": "Verifying\u2026",
    "settings.authFailed": "Authentication failed. Check your PIN or password.",
    "settings.pinOrPassword": "PIN or password",
    "settings.showSeed": "Show recovery phrase",
    "settings.mnemonic": "Mnemonic",
    "settings.alphanumeric": "Alphanumeric",
    "settings.copyPhrase": "Copy phrase",
    "settings.gramPhrase": "GRAM phrase",
    "settings.gramPhraseHint": "These 24 words are for a TON wallet. They come from the positions of the Platarium words, and they are a different phrase.",
    "settings.copyGram": "Copy GRAM phrase",
    "settings.gramCopied": "GRAM phrase copied to clipboard",
    "settings.copyAlpha": "Copy alphanumeric",
    "settings.hide": "Hide",
    "settings.phraseCopied": "Recovery phrase copied to clipboard",
    "settings.alphaCopied": "Alphanumeric code copied to clipboard",
    "settings.copyFailed": "Could not copy - select and copy manually",
    "settings.enterPassword": "Enter your PIN or password to continue.",
    "settings.walletLocked": "Wallet locked - unlock with your PIN and try again.",
    "settings.selectAccount": "Select an account on the Wallet tab.",
    "settings.language": "Language",
    "settings.languageLabel": "Interface language",
    "settings.appearance": "Appearance",
    "settings.theme": "Theme",
    "settings.themeAria": "Theme (preview only)",
    "settings.themeDark": "Dark",
    "settings.themeLight": "Light",
    "settings.themeContrast": "Contrast",
    "settings.themeFootnote": "Theme packs ship later; only dark UI is bundled today.",
    "settings.accounts": "Accounts",
    "settings.accountsLead": "Create, import, or remove accounts. Keys stay on this device (encrypted).",
    "settings.newWalletName": "New wallet name",
    "settings.seedIndex": "Seed index",
    "settings.createWallet": "Create new wallet",
    "settings.recoveryBackup": "Recovery phrase & backup",
    "settings.createBackupHint": "Create a new wallet above to see a one-time recovery phrase here. For existing accounts, use Security \u2192 Show recovery phrase.",
    "settings.createBackupOnce": "Save this recovery phrase now. It is only shown once after creating a wallet in this session. The GRAM phrase below is the one a TON wallet imports. It is a different 24 words, derived from the positions of these words.",
    "settings.createBackupAddress": "Address",
    "settings.importWallet": "Import wallet",
    "settings.name": "Name",
    "settings.mnemonic24": "Mnemonic (12, 15, 18, 21, or 24 words)",
    "settings.mnemonicPlaceholder": "word word word \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 characters",
    "settings.import": "Import wallet",
    "settings.removeAccount": "Remove selected account",
    "settings.removeConfirm": "Remove this account from the extension? Your phrase stays safe if you backed it up.",
    "settings.network": "Network",
    "settings.rpcUrl": "Platarium RPC",
    "settings.rpcSepolia": "Ethereum Sepolia",
    "settings.rpcTon": "GRAM",
    "settings.saveRpc": "Save RPC",
    "settings.diagnostics": "Diagnostics",
    "settings.fetchBalance": "Fetch balance",
    "settings.rpcStatus": "RPC status",
    "settings.diagSelectAccount": "Select an account first.",
    "siteAuth.title": "Authorize website",
    "siteAuth.siteAddress": "Site address",
    "siteAuth.account": "Account",
    "siteAuth.lead": "Allow this site to sign in to Platarium Messenger using your Platarium Multi Pass?",
    "siteAuth.deny": "Deny",
    "siteAuth.allow": "Allow",
    "pin.delete": "Delete",
    "pin.ok": "OK",
    "settings.langEn": "English",
    "settings.langUk": "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    "settings.langRu": "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    "settings.langDe": "Deutsch",
    "settings.langPl": "Polski"
  };

  // src/i18n/locales/uk.js
  var uk_default = {
    "app.title": "Platarium Multi Pass",
    "nav.wallet": "\u0413\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "nav.home": "\u0413\u043E\u043B\u043E\u0432\u043D\u0430",
    "nav.assets": "\u0410\u043A\u0442\u0438\u0432\u0438",
    "nav.activity": "\u0410\u043A\u0442\u0438\u0432\u043D\u0456\u0441\u0442\u044C",
    "nav.send": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "nav.settings": "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F",
    "nav.preferences": "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F",
    "nav.preferencesShort": "\u041E\u043F\u0446\u0456\u0457",
    "nav.primary": "\u0413\u043E\u043B\u043E\u0432\u043D\u0430",
    "setup.title": "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0439\u0442\u0435 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "setup.subtitle": "\u041E\u043D\u0431\u043E\u0440\u0434\u0438\u043D\u0433 \u0432\u0456\u0434\u043A\u0440\u0438\u0432\u0430\u0454\u0442\u044C\u0441\u044F \u0432 \u043E\u043A\u0440\u0435\u043C\u0456\u0439 \u0432\u043A\u043B\u0430\u0434\u0446\u0456 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430 - \u044F\u043A \u0443 Trust Wallet - \u0449\u043E\u0431 \u0431\u0443\u043B\u043E \u0434\u043E\u0441\u0442\u0430\u0442\u043D\u044C\u043E \u043C\u0456\u0441\u0446\u044F \u0434\u043B\u044F recovery phrase \u0442\u0430 PIN.",
    "setup.openOnboarding": "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u043E\u043D\u0431\u043E\u0440\u0434\u0438\u043D\u0433",
    "unlock.title": "Platarium Multi Pass",
    "unlock.usePassword": "\u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u0430\u0442\u0438 \u043F\u043E\u0432\u043D\u0438\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0448\u0438\u0444\u0440\u0443\u0432\u0430\u043D\u043D\u044F",
    "unlock.passwordHint": "\u042F\u043A\u0449\u043E vault \u0441\u0442\u0432\u043E\u0440\u0435\u043D\u043E \u0437 \u043B\u0456\u0442\u0435\u0440\u0430\u043C\u0438 \u0447\u0438 \u0441\u0438\u043C\u0432\u043E\u043B\u0430\u043C\u0438, \u0440\u043E\u0437\u0431\u043B\u043E\u043A\u0443\u0439\u0442\u0435 \u0442\u0443\u0442 (\u0442\u043E\u0439 \u0441\u0430\u043C\u0438\u0439 \u0448\u0438\u0444\u0440, \u0449\u043E \u0439 \u0440\u0430\u043D\u0456\u0448\u0435).",
    "unlock.password": "\u041F\u0430\u0440\u043E\u043B\u044C",
    "unlock.unlock": "\u0420\u043E\u0437\u0431\u043B\u043E\u043A\u0443\u0432\u0430\u0442\u0438",
    "unlock.enterPin": "\u0412\u0432\u0435\u0434\u0456\u0442\u044C PIN, \u0449\u043E\u0431 \u0440\u043E\u0437\u0431\u043B\u043E\u043A\u0443\u0432\u0430\u0442\u0438 \u0437\u0430\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0456 \u0430\u043A\u0430\u0443\u043D\u0442\u0438.",
    "unlock.pendingSite": "\u0421\u043F\u043E\u0447\u0430\u0442\u043A\u0443 \u0440\u043E\u0437\u0431\u043B\u043E\u043A\u0443\u0439\u0442\u0435, \u043F\u043E\u0442\u0456\u043C \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0456\u0442\u044C \u0434\u043E\u0441\u0442\u0443\u043F \u0434\u043B\u044F {site}. ",
    "wallet.title": "\u0413\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "wallet.overview": "\u041E\u0433\u043B\u044F\u0434",
    "wallet.totalBalance": "\u0417\u0430\u0433\u0430\u043B\u044C\u043D\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441",
    "wallet.refreshBalance": "\u041E\u043D\u043E\u0432\u0438\u0442\u0438 \u0431\u0430\u043B\u0430\u043D\u0441",
    "wallet.activeAccount": "\u0410\u043A\u0442\u0438\u0432\u043D\u0438\u0439 \u0430\u043A\u0430\u0443\u043D\u0442",
    "wallet.copy": "\u041A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438",
    "wallet.copied": "\u0421\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E",
    "wallet.fullAddress": "\u041F\u043E\u0432\u043D\u0430 \u0430\u0434\u0440\u0435\u0441\u0430",
    "wallet.assets": "\u0410\u043A\u0442\u0438\u0432\u0438",
    "wallet.nativeMeta": "\u041D\u0430\u0442\u0438\u0432\u043D\u0438\u0439 \xB7 \u0446\u044F \u043C\u0435\u0440\u0435\u0436\u0430",
    "wallet.multichain": "\u041C\u0443\u043B\u044C\u0442\u0438\u0447\u0435\u0439\u043D",
    "wallet.roadmap": "\u043D\u0435\u0437\u0430\u0431\u0430\u0440\u043E\u043C",
    "wallet.chainsFootnote": "\u0414\u043E\u0434\u0430\u0442\u043A\u043E\u0432\u0456 \u043C\u0435\u0440\u0435\u0436\u0456 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0430\u0442\u044C\u0441\u044F \u044F\u043A \u043C\u043E\u0434\u0443\u043B\u0456 - \u0443 \u0446\u0456\u0439 \u0437\u0431\u0456\u0440\u0446\u0456 \u043B\u0438\u0448\u0435 Platarium.",
    "wallet.activity": "\u0410\u043A\u0442\u0438\u0432\u043D\u0456\u0441\u0442\u044C",
    "wallet.noActivity": "\u0429\u0435 \u043D\u0435\u043C\u0430\u0454 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0456",
    "wallet.noActivityDesc": "\u0422\u0443\u0442 \u0437\u02BC\u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u043D\u0456 \u0442\u0430 \u043E\u0442\u0440\u0438\u043C\u0430\u043D\u0456 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457.",
    "wallet.selectAssetHint": "\u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u0430\u043A\u0442\u0438\u0432, \u0449\u043E\u0431 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "wallet.openAssetHint": "\u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u0430\u043A\u0442\u0438\u0432 \u0434\u043B\u044F \u0434\u0435\u0442\u0430\u043B\u0435\u0439",
    "wallet.selectedAsset": "\u041E\u0431\u0440\u0430\u043D\u043E {asset}",
    "wallet.send": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "home.currentBalance": "\u041F\u043E\u0442\u043E\u0447\u043D\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.totalBalance": "\u0417\u0430\u0433\u0430\u043B\u044C\u043D\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.viewAll": "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0432\u0441\u0456",
    "activity.all": "\u0423\u0441\u0456",
    "activity.receipt": "\u041A\u0432\u0438\u0442\u0430\u043D\u0446\u0456\u044F",
    "activity.close": "\u0417\u0430\u043A\u0440\u0438\u0442\u0438",
    "activity.loadMore": "\u0421\u0442\u0430\u0440\u0456\u0448\u0456",
    "activity.loadFailed": "\u0421\u0442\u0430\u0440\u0456\u0448\u0456 \u043F\u0435\u0440\u0435\u043A\u0430\u0437\u0438 \u043D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438.",
    "activity.pendingTitle": "\u041E\u0447\u0456\u043A\u0443\u044E\u0442\u044C \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u043D\u044F",
    "activity.pendingAccept": "\u0423\u0433\u043E\u0434\u0430 \u0433\u043E\u0442\u043E\u0432\u0430 \u0434\u043E \u043F\u0440\u0438\u0439\u043D\u044F\u0442\u0442\u044F",
    "tokens.add": "\u0414\u043E\u0434\u0430\u0442\u0438",
    "tokens.placeholder": "0x\u2026 \u0430\u0431\u043E UQ\u2026",
    "tokens.added": "\u0422\u043E\u043A\u0435\u043D \u0434\u043E\u0434\u0430\u043D\u043E.",
    "tokens.invalid": "\u0412\u043A\u0430\u0436\u0456\u0442\u044C \u043A\u043E\u043D\u0442\u0440\u0430\u043A\u0442 Sepolia \u0430\u0431\u043E \u0430\u0434\u0440\u0435\u0441\u0443 \u0436\u0435\u0442\u043E\u043D\u0430 GRAM.",
    "tokens.native": "\u0426\u0435 \u043C\u043E\u043D\u0435\u0442\u0430 \u043C\u0435\u0440\u0435\u0436\u0456. \u0412\u043E\u043D\u0430 \u0432\u0436\u0435 \u0454 \u0432 \u0441\u043F\u0438\u0441\u043A\u0443.",
    "tokens.hide": "\u0421\u0445\u043E\u0432\u0430\u0442\u0438",
    "tokens.unhide": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438",
    "tokens.hidden": "\u0421\u0445\u043E\u0432\u0430\u043D\u0456 ({count})",
    "tokens.showListed": "\u0414\u043E \u0441\u043F\u0438\u0441\u043A\u0443",
    "incoming.title": "\u041E\u0442\u0440\u0438\u043C\u0430\u043D\u043E",
    "incoming.body": "{amount}",
    "home.last24h": "\u0437\u0430 24 \u0433\u043E\u0434\u0438\u043D\u0438",
    "home.receive": "\u041E\u0442\u0440\u0438\u043C\u0430\u0442\u0438",
    "home.featureSoon": "\u041D\u0435\u0437\u0430\u0431\u0430\u0440\u043E\u043C",
    "home.more": "\u0429\u0435",
    "home.myAssets": "\u041C\u043E\u0457 \u0430\u043A\u0442\u0438\u0432\u0438",
    "home.hideBalances": "\u0421\u0445\u043E\u0432\u0430\u0442\u0438 \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.showBalances": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.showZero": "\u041F\u043E\u043A\u0430\u0437\u0443\u0432\u0430\u0442\u0438 \u043D\u0443\u043B\u044C\u043E\u0432\u0456",
    "home.hideZero": "\u0425\u043E\u0432\u0430\u0442\u0438 \u043D\u0443\u043B\u044C\u043E\u0432\u0456",
    "home.seeAll": "\u0423\u0441\u0456",
    "home.assetTabs": "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0456\u0457 \u0430\u043A\u0442\u0438\u0432\u0456\u0432",
    "home.tabCrypto": "\u041A\u0440\u0438\u043F\u0442\u043E",
    "home.tabNfts": "NFT",
    "home.tabOther": "\u0406\u043D\u0448\u0435",
    "home.activity": "\u0410\u043A\u0442\u0438\u0432\u043D\u0456\u0441\u0442\u044C",
    "home.noActivity": "\u041D\u0435\u043C\u0430\u0454 \u043D\u0435\u0434\u0430\u0432\u043D\u044C\u043E\u0457 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0456",
    "home.scanQr": "\u041E\u0442\u0440\u0438\u043C\u0430\u0442\u0438",
    "assets.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "assets.empty": "\u0429\u0435 \u043D\u0435\u043C\u0430\u0454 \u0430\u043A\u0442\u0438\u0432\u0456\u0432",
    "activity.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "accounts.title": "\u0410\u043A\u0430\u0443\u043D\u0442\u0438",
    "accounts.lead": "\u041F\u0435\u0440\u0435\u043C\u0438\u043A\u0430\u0439\u0442\u0435 \u0433\u0430\u043C\u0430\u043D\u0446\u0456 - \u0443\u0441\u0456 \u0430\u043A\u0430\u0443\u043D\u0442\u0438 \u0437\u0430\u043B\u0438\u0448\u0430\u044E\u0442\u044C\u0441\u044F \u043D\u0430 \u043F\u0440\u0438\u0441\u0442\u0440\u043E\u0457.",
    "accounts.listAria": "\u0412\u0430\u0448\u0456 \u0430\u043A\u0430\u0443\u043D\u0442\u0438",
    "accounts.createNew": "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u043D\u043E\u0432\u0438\u0439 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "accounts.importExisting": "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0456\u0441\u043D\u0443\u044E\u0447\u0438\u0439",
    "accounts.createLead": "\u0414\u043E\u0434\u0430\u0454 \u043D\u043E\u0432\u0438\u0439 \u0430\u043A\u0430\u0443\u043D\u0442 \u0431\u0435\u0437 \u0432\u0438\u0434\u0430\u043B\u0435\u043D\u043D\u044F \u043D\u0430\u044F\u0432\u043D\u0438\u0445.",
    "accounts.importLead": "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0439\u0442\u0435 \u0456\u043D\u0448\u0443 recovery phrase \u044F\u043A \u043E\u043A\u0440\u0435\u043C\u0438\u0439 \u0430\u043A\u0430\u0443\u043D\u0442.",
    "accounts.empty": "\u0429\u0435 \u043D\u0435\u043C\u0430\u0454 \u0430\u043A\u0430\u0443\u043D\u0442\u0456\u0432",
    "accounts.defaultName": "\u0410\u043A\u0430\u0443\u043D\u0442",
    "accounts.importedName": "\u0406\u043C\u043F\u043E\u0440\u0442\u043E\u0432\u0430\u043D\u0438\u0439",
    "accounts.switching": "\u041F\u0435\u0440\u0435\u043C\u0438\u043A\u0430\u043D\u043D\u044F \u043D\u0430 {name}\u2026",
    "accounts.switched": "{name} \u0442\u0435\u043F\u0435\u0440 \u0430\u043A\u0442\u0438\u0432\u043D\u0438\u0439",
    "wallet.noAccountSelected": "\u0410\u043A\u0430\u0443\u043D\u0442 \u043D\u0435 \u043E\u0431\u0440\u0430\u043D\u043E",
    "wallet.network": "\u041C\u0435\u0440\u0435\u0436\u0430",
    "wallet.lock": "\u0417\u0430\u0431\u043B\u043E\u043A\u0443\u0432\u0430\u0442\u0438 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "autoLock.title": "\u0412\u0438 \u0449\u0435 \u0442\u0443\u0442?",
    "autoLock.body": "\u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C, \u0449\u043E\u0431 \u043B\u0438\u0448\u0438\u0442\u0438\u0441\u044C \u0431\u0435\u0437 \u043F\u0430\u0440\u043E\u043B\u044F.",
    "autoLock.stay": "\u042F \u0449\u0435 \u0442\u0443\u0442",
    "autoLock.leaving": "\u0412\u0438\u0445\u0456\u0434 \u0437\u0430 {seconds} \u0441",
    "wallet.rpcEndpoint": "RPC endpoint",
    "send.sendingAsset": "\u041D\u0430\u0434\u0441\u0438\u043B\u0430\u043D\u043D\u044F",
    "send.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "send.backToAsset": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u0430\u043A\u0442\u0438\u0432\u0443",
    "asset.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "asset.receive": "\u041E\u0442\u0440\u0438\u043C\u0430\u0442\u0438",
    "asset.backToChart": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u0433\u0440\u0430\u0444\u0456\u043A\u0430",
    "asset.yourAddress": "\u0412\u0430\u0448\u0430 \u0430\u0434\u0440\u0435\u0441\u0430",
    "asset.transactions": "\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457",
    "asset.noTransactions": "\u0429\u0435 \u043D\u0435\u043C\u0430\u0454 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0439",
    "asset.loading": "\u0417\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F\u2026",
    "asset.chartRange": "\u041F\u0435\u0440\u0456\u043E\u0434 \u0433\u0440\u0430\u0444\u0456\u043A\u0430",
    "asset.allTime": "\u0412\u0441\u0435",
    "asset.received": "\u041E\u0442\u0440\u0438\u043C\u0430\u043D\u043E",
    "asset.sent": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u043D\u043E",
    "asset.self": "\u0421\u043E\u0431\u0456",
    "send.heading": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "send.feePreview": "\u041F\u043E\u043F\u0435\u0440\u0435\u0434\u043D\u0456\u0439 fee",
    "send.feeFootnote": "\u041A\u043E\u0442\u0438\u0440\u0443\u0432\u0430\u043D\u043D\u044F gas \u0456 \u0444\u0456\u0430\u0442 - \u0437\u0430\u0433\u043B\u0443\u0448\u043A\u0438, \u0434\u043E\u043A\u0438 RPC \u043D\u0435 \u043D\u0430\u0434\u0430\u0441\u0442\u044C \u043E\u0446\u0456\u043D\u043A\u0438.",
    "send.hint": "\u041F\u0456\u0434\u043F\u0438\u0441 \u0456 \u0432\u0456\u0434\u043F\u0440\u0430\u0432\u043A\u0430 gateway-\u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457 (\u0444\u043E\u0440\u043C\u0430\u0442 Platarium Core).",
    "send.recipient": "\u041E\u0442\u0440\u0438\u043C\u0443\u0432\u0430\u0447",
    "send.amount": "\u0421\u0443\u043C\u0430 (PLP)",
    "send.amountOf": "\u0421\u0443\u043C\u0430 ({symbol})",
    "send.amountHint": "\u0412\u0432\u043E\u0434\u044C\u0442\u0435 PLP. \u041F\u0435\u0440\u0435\u0434 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043C \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u043E \u0432 \u03BCPLP (1 PLP = 1 000 000 \u03BCPLP). \u041F\u0440\u0438\u043A\u043B\u0430\u0434: 0.001 PLP \u2192 1000 \u03BCPLP \u0443 \u043C\u0435\u0440\u0435\u0436\u0456.",
    "send.networkFeeEth": "\u041A\u043E\u043C\u0456\u0441\u0456\u044F \u0432 ETH \u0443 Sepolia",
    "send.networkFeeGram": "\u041A\u043E\u043C\u0456\u0441\u0456\u044F \u0432 GRAM",
    "send.feeUpTo": "\u0414\u043E {fee}",
    "send.feeAbout": "\u0411\u043B\u0438\u0437\u044C\u043A\u043E {fee}",
    "send.feeExact": "{fee}",
    "send.feeLoading": "\u0420\u0430\u0445\u0443\u0454\u043C\u043E \u043A\u043E\u043C\u0456\u0441\u0456\u044E\u2026",
    "send.feePaid": "\u0421\u043F\u043B\u0430\u0447\u0435\u043D\u0430 \u043A\u043E\u043C\u0456\u0441\u0456\u044F",
    "send.addressNew": "\u041D\u043E\u0432\u0430 \u0430\u0434\u0440\u0435\u0441\u0430. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043A\u043E\u0436\u0435\u043D \u0441\u0438\u043C\u0432\u043E\u043B \u043F\u0435\u0440\u0435\u0434 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043C.",
    "send.addressKnown": "\u0412\u0438 \u0432\u0436\u0435 \u043D\u0430\u0434\u0441\u0438\u043B\u0430\u043B\u0438 \u043D\u0430 \u0446\u044E \u0430\u0434\u0440\u0435\u0441\u0443.",
    "send.addressOwn": "\u0426\u0435 \u0432\u0430\u0448\u0430 \u0432\u043B\u0430\u0441\u043D\u0430 \u0430\u0434\u0440\u0435\u0441\u0430.",
    "send.addressChecksum": "\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C\u043D\u0430 \u0441\u0443\u043C\u0430 \u0430\u0434\u0440\u0435\u0441\u0438 \u043D\u0435 \u0437\u0431\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F.",
    "send.addressZero": "\u0426\u0435 \u043D\u0443\u043B\u044C\u043E\u0432\u0430 \u0430\u0434\u0440\u0435\u0441\u0430.",
    "send.addressBounce": "\u0410\u0434\u0440\u0435\u0441\u0430 \u0437 bounce. \u042F\u043A\u0449\u043E \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C \u043D\u0435 \u0440\u043E\u0437\u0433\u043E\u0440\u043D\u0443\u0442\u0438\u0439, \u043F\u0435\u0440\u0435\u043A\u0430\u0437 \u043F\u043E\u0432\u0435\u0440\u043D\u0435\u0442\u044C\u0441\u044F.",
    "send.addressMainnet": "\u0426\u044F \u0430\u0434\u0440\u0435\u0441\u0430 \u043F\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u0430 \u044F\u043A mainnet.",
    "send.invalidPlp": "\u0412\u043A\u0430\u0436\u0456\u0442\u044C \u0430\u0434\u0440\u0435\u0441\u0443 Platarium (Px\u2026).",
    "send.explorer": "Explorer",
    "send.openExplorer": "\u0412\u0456\u0434\u043A\u0440\u0438\u0442\u0438 \u0432 explorer",
    "send.chainHint": "\u041F\u0456\u0434\u043F\u0438\u0441 \u043D\u0430 \u0446\u044C\u043E\u043C\u0443 \u043F\u0440\u0438\u0441\u0442\u0440\u043E\u0457. \u0411\u0430\u043B\u0430\u043D\u0441 \u0437\u043C\u0456\u043D\u0438\u0442\u044C\u0441\u044F \u043F\u0456\u0441\u043B\u044F \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u043D\u044F \u043C\u0435\u0440\u0435\u0436\u0456.",
    "send.invalidEth": "\u0412\u043A\u0430\u0436\u0456\u0442\u044C \u0430\u0434\u0440\u0435\u0441\u0443 Sepolia (0x\u2026).",
    "send.invalidGram": "\u0412\u043A\u0430\u0436\u0456\u0442\u044C \u0430\u0434\u0440\u0435\u0441\u0443 GRAM.",
    "send.addressTestnet": "\u0426\u044F \u0430\u0434\u0440\u0435\u0441\u0430 \u043F\u043E\u0437\u043D\u0430\u0447\u0435\u043D\u0430 \u044F\u043A testnet.",
    "send.invalidAmount": "\u0412\u043A\u0430\u0436\u0456\u0442\u044C \u0441\u0443\u043C\u0443 \u0431\u0456\u043B\u044C\u0448\u0443 \u0437\u0430 \u043D\u0443\u043B\u044C.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "\u0410\u043A\u0442\u0438\u0432",
    "send.assetPlaceholder": "PLP \u0430\u0431\u043E Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "\u041D\u0435\u043E\u0431\u043E\u0432\u02BC\u044F\u0437\u043A\u043E\u0432\u0438\u0439 destination tag",
    "send.memoFootnote": "\u041F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0454\u0442\u044C\u0441\u044F \u0434\u043B\u044F PLP \u0456 \u0442\u043E\u043A\u0435\u043D\u0456\u0432 Platarium. \u0417\u0431\u0435\u0440\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F \u0432 writes \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457.",
    "send.reviewSend": "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0438\u0442\u0438 \u0439 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "send.continueToReview": "\u0414\u0430\u043B\u0456",
    "send.reviewTitle": "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u043A\u0430",
    "send.reviewKicker": "\u0412\u0438 \u043D\u0430\u0434\u0441\u0438\u043B\u0430\u0454\u0442\u0435",
    "send.confirmSend": "\u041F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0438 \u0439 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "send.editTransfer": "\u0420\u0435\u0434\u0430\u0433\u0443\u0432\u0430\u0442\u0438",
    "send.submitting": "\u041D\u0430\u0434\u0441\u0438\u043B\u0430\u043D\u043D\u044F\u2026",
    "send.submittingHint": "\u041D\u0435 \u0437\u0430\u043A\u0440\u0438\u0432\u0430\u0439\u0442\u0435 \u0435\u043A\u0440\u0430\u043D, \u043F\u043E\u043A\u0438 \u043F\u0456\u0434\u043F\u0438\u0441 \u043D\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u044C\u0441\u044F.",
    "send.successTitle": "\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u044E \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u043D\u043E",
    "send.successSub": "\u041C\u0435\u0440\u0435\u0436\u0430 \u043E\u0431\u0440\u043E\u0431\u043B\u044F\u0454 \u043F\u0435\u0440\u0435\u043A\u0430\u0437.",
    "send.successConfirmed": "\u041F\u0435\u0440\u0435\u043A\u0430\u0437 \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u043E \u0432 \u043C\u0435\u0440\u0435\u0436\u0456.",
    "send.failTitle": "\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u044E \u043D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "send.failSub": "\u041A\u043E\u0448\u0442\u0438 \u043D\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u043E. \u0412\u0456\u0434\u0440\u0435\u0434\u0430\u0433\u0443\u0439\u0442\u0435 \u0444\u043E\u0440\u043C\u0443 \u0439 \u0441\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0437\u043D\u043E\u0432\u0443.",
    "send.done": "\u0413\u043E\u0442\u043E\u0432\u043E",
    "send.tryAgain": "\u0421\u043F\u0440\u043E\u0431\u0443\u0432\u0430\u0442\u0438 \u0437\u043D\u043E\u0432\u0443",
    "send.showDetails": "\u0414\u0435\u0442\u0430\u043B\u0456 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457",
    "send.hideDetails": "\u0421\u0445\u043E\u0432\u0430\u0442\u0438 \u0434\u0435\u0442\u0430\u043B\u0456",
    "send.networkFee": "\u041A\u043E\u043C\u0456\u0441\u0456\u044F \u043C\u0435\u0440\u0435\u0436\u0456",
    "send.txDetails": "\u0414\u0435\u0442\u0430\u043B\u0456 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457",
    "send.from": "\u0412\u0456\u0434",
    "send.to": "\u041A\u043E\u043C\u0443",
    "send.status": "\u0421\u0442\u0430\u0442\u0443\u0441",
    "send.hash": "Hash",
    "send.rawResponse": "\u0421\u0438\u0440\u0430 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u044C",
    "send.memoCopied": "Memo tag \u0441\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E \u0432 \u0431\u0443\u0444\u0435\u0440 \u043E\u0431\u043C\u0456\u043D\u0443",
    "send.statusSubmitted": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u043D\u043E",
    "send.statusConfirmed": "\u041F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u043E",
    "send.statusFailed": "\u041F\u043E\u043C\u0438\u043B\u043A\u0430",
    "send.selectAccount": "\u0421\u043F\u043E\u0447\u0430\u0442\u043A\u0443 \u043E\u0431\u0435\u0440\u0456\u0442\u044C \u0430\u043A\u0430\u0443\u043D\u0442.",
    "send.recipientRequired": "\u041F\u043E\u0442\u0440\u0456\u0431\u043D\u0430 \u0430\u0434\u0440\u0435\u0441\u0430 \u043E\u0442\u0440\u0438\u043C\u0443\u0432\u0430\u0447\u0430.",
    "send.invalidNonce": "\u041D\u0435\u0432\u0456\u0440\u043D\u0438\u0439 nonce. \u041E\u043D\u043E\u0432\u0456\u0442\u044C \u0444\u043E\u0440\u043C\u0443 \u0432\u0456\u0434\u043F\u0440\u0430\u0432\u043A\u0438 \u0442\u0430 \u0441\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0437\u043D\u043E\u0432\u0443.",
    "send.invalidFee": "\u041A\u043E\u043C\u0456\u0441\u0456\u044F \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0449\u043E\u043D\u0430\u0439\u043C\u0435\u043D\u0448\u0435 1 \u03BCPLP.",
    "send.insufficientFee": "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043D\u044C\u043E PLP \u0434\u043B\u044F \u043A\u043E\u043C\u0456\u0441\u0456\u0457 \u043C\u0435\u0440\u0435\u0436\u0456 (\u043F\u043E\u0442\u0440\u0456\u0431\u043D\u043E {required} \u03BCPLP, \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E {available} \u03BCPLP \u0437 \u0431\u0430\u043B\u0430\u043D\u0441\u0443).",
    "send.feeAvailable": "\u041A\u043E\u043C\u0456\u0441\u0456\u044F \u043C\u0435\u0440\u0435\u0436\u0456 \u0441\u043F\u0438\u0441\u0443\u0454\u0442\u044C\u0441\u044F \u0437 PLP-\u0431\u0430\u043B\u0430\u043D\u0441\u0443 (\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E {amount} \u03BCPLP).",
    "settings.backToList": "\u041D\u0430\u0437\u0430\u0434 \u0434\u043E \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u044C",
    "settings.screenTitle": "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0456\u0457 \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u044C",
    "settings.preferences": "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F",
    "settings.security": "\u0411\u0435\u0437\u043F\u0435\u043A\u0430",
    "settings.vaultEncryption": "\u0428\u0438\u0444\u0440\u0443\u0432\u0430\u043D\u043D\u044F vault",
    "settings.keyDerivation": "\u0414\u0435\u0440\u0438\u0432\u0430\u0446\u0456\u044F \u043A\u043B\u044E\u0447\u0456\u0432",
    "settings.cloudSync": "\u0425\u043C\u0430\u0440\u043D\u0430 \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0456\u0437\u0430\u0446\u0456\u044F",
    "settings.phishingScanner": "\u0410\u043D\u0442\u0438\u0444\u0456\u0448\u0438\u043D\u0433",
    "settings.notEnabled": "\u043D\u0435 \u0443\u0432\u0456\u043C\u043A\u043D\u0435\u043D\u043E",
    "settings.planned": "\u0437\u0430\u043F\u043B\u0430\u043D\u043E\u0432\u0430\u043D\u043E",
    "settings.recoveryPhrase": "Recovery phrase",
    "settings.seedWarning": "\u041D\u0456\u043A\u043E\u043B\u0438 \u043D\u0435 \u0434\u0456\u043B\u0456\u0442\u044C\u0441\u044F recovery phrase \u0430\u0431\u043E alphanumeric code \u0437 \u0442\u0440\u0435\u0442\u0456\u043C\u0438 \u0441\u0442\u043E\u0440\u043E\u043D\u0430\u043C\u0438 - \u0432\u043A\u043B\u044E\u0447\u043D\u043E \u0437 \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u043A\u043E\u044E, \u0441\u0430\u0439\u0442\u0430\u043C\u0438 \u0442\u0430 \u0434\u043E\u0434\u0430\u0442\u043A\u0430\u043C\u0438. \u0425\u0442\u043E \u043C\u0430\u0454 \u0446\u0456 \u0441\u0435\u043A\u0440\u0435\u0442\u0438 - \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044E\u0454 \u0432\u0430\u0448\u0456 \u043A\u043E\u0448\u0442\u0438.",
    "settings.seedConfirmHint": "\u041F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0456\u0442\u044C PIN \u0430\u0431\u043E \u043F\u0430\u0440\u043E\u043B\u044C \u0448\u0438\u0444\u0440\u0443\u0432\u0430\u043D\u043D\u044F, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 recovery phrase \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u0430\u043A\u0430\u0443\u043D\u0442\u0430.",
    "settings.seedUnlockedHint": "\u0413\u0430\u043C\u0430\u043D\u0435\u0446\u044C \u0440\u043E\u0437\u0431\u043B\u043E\u043A\u043E\u0432\u0430\u043D\u043E. \u041D\u0430\u0442\u0438\u0441\u043D\u0456\u0442\u044C \u043D\u0438\u0436\u0447\u0435, \u0449\u043E\u0431 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 recovery phrase \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u0430\u043A\u0430\u0443\u043D\u0442\u0430.",
    "settings.seedRevealedWarning": "\u041D\u0435 \u0434\u0456\u043B\u0456\u0442\u044C\u0441\u044F \u0446\u0456\u0454\u044E recovery phrase \u0437 \u0456\u043D\u0448\u0438\u043C\u0438. \u0425\u0442\u043E \u043C\u0430\u0454 \u0446\u0456 \u0441\u043B\u043E\u0432\u0430 - \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044E\u0454 \u0432\u0430\u0448 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C.",
    "settings.seedRevealLoading": "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u043A\u0430\u2026",
    "settings.authFailed": "\u041F\u043E\u043C\u0438\u043B\u043A\u0430 \u0430\u0432\u0442\u0435\u043D\u0442\u0438\u0444\u0456\u043A\u0430\u0446\u0456\u0457. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 PIN \u0430\u0431\u043E \u043F\u0430\u0440\u043E\u043B\u044C.",
    "settings.pinOrPassword": "PIN \u0430\u0431\u043E \u043F\u0430\u0440\u043E\u043B\u044C",
    "settings.showSeed": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 recovery phrase",
    "settings.mnemonic": "\u041C\u043D\u0435\u043C\u043E\u043D\u0456\u043A\u0430",
    "settings.alphanumeric": "Alphanumeric",
    "settings.copyPhrase": "\u041A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438 \u0444\u0440\u0430\u0437\u0443",
    "settings.gramPhrase": "\u0424\u0440\u0430\u0437\u0430 GRAM",
    "settings.gramPhraseHint": "\u0426\u0456 24 \u0441\u043B\u043E\u0432\u0430 \u0434\u043B\u044F \u0433\u0430\u043C\u0430\u043D\u0446\u044F TON. \u0412\u043E\u043D\u0438 \u0432\u0437\u044F\u0442\u0456 \u0437 \u043F\u043E\u0437\u0438\u0446\u0456\u0439 \u0441\u043B\u0456\u0432 Platarium \u0456 \u0454 \u0456\u043D\u0448\u043E\u044E \u0444\u0440\u0430\u0437\u043E\u044E.",
    "settings.copyGram": "\u041A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438 \u0444\u0440\u0430\u0437\u0443 GRAM",
    "settings.gramCopied": "\u0424\u0440\u0430\u0437\u0443 GRAM \u0441\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E",
    "settings.copyAlpha": "\u041A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438 alphanumeric",
    "settings.hide": "\u041F\u0440\u0438\u0445\u043E\u0432\u0430\u0442\u0438",
    "settings.phraseCopied": "Recovery phrase \u0441\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E",
    "settings.alphaCopied": "Alphanumeric code \u0441\u043A\u043E\u043F\u0456\u0439\u043E\u0432\u0430\u043D\u043E",
    "settings.copyFailed": "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0441\u043A\u043E\u043F\u0456\u044E\u0432\u0430\u0442\u0438 - \u0432\u0438\u0434\u0456\u043B\u0456\u0442\u044C \u0456 \u0441\u043A\u043E\u043F\u0456\u044E\u0439\u0442\u0435 \u0432\u0440\u0443\u0447\u043D\u0443",
    "settings.enterPassword": "\u0412\u0432\u0435\u0434\u0456\u0442\u044C PIN \u0430\u0431\u043E \u043F\u0430\u0440\u043E\u043B\u044C.",
    "settings.walletLocked": "\u0413\u0430\u043C\u0430\u043D\u0435\u0446\u044C \u0437\u0430\u0431\u043B\u043E\u043A\u043E\u0432\u0430\u043D\u043E - \u0440\u043E\u0437\u0431\u043B\u043E\u043A\u0443\u0439\u0442\u0435 PIN \u0456 \u0441\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0437\u043D\u043E\u0432\u0443.",
    "settings.selectAccount": "\u041E\u0431\u0435\u0440\u0456\u0442\u044C \u0430\u043A\u0430\u0443\u043D\u0442 \u043D\u0430 \u0432\u043A\u043B\u0430\u0434\u0446\u0456 \u0413\u0430\u043C\u0430\u043D\u0435\u0446\u044C.",
    "settings.language": "\u041C\u043E\u0432\u0430",
    "settings.languageLabel": "\u041C\u043E\u0432\u0430 \u0456\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0443",
    "settings.appearance": "\u0417\u043E\u0432\u043D\u0456\u0448\u043D\u0456\u0439 \u0432\u0438\u0433\u043B\u044F\u0434",
    "settings.theme": "\u0422\u0435\u043C\u0430",
    "settings.themeAria": "\u0422\u0435\u043C\u0430 (\u043B\u0438\u0448\u0435 \u043F\u043E\u043F\u0435\u0440\u0435\u0434\u043D\u0456\u0439 \u043F\u0435\u0440\u0435\u0433\u043B\u044F\u0434)",
    "settings.themeDark": "\u0422\u0435\u043C\u043D\u0430",
    "settings.themeLight": "\u0421\u0432\u0456\u0442\u043B\u0430",
    "settings.themeContrast": "\u041A\u043E\u043D\u0442\u0440\u0430\u0441\u0442",
    "settings.themeFootnote": "\u041D\u0430\u0431\u043E\u0440\u0438 \u0442\u0435\u043C \u0437\u02BC\u044F\u0432\u043B\u044F\u0442\u044C\u0441\u044F \u043F\u0456\u0437\u043D\u0456\u0448\u0435; \u0437\u0430\u0440\u0430\u0437 \u043B\u0438\u0448\u0435 \u0442\u0435\u043C\u043D\u0430 UI.",
    "settings.accounts": "\u0410\u043A\u0430\u0443\u043D\u0442\u0438",
    "settings.accountsLead": "\u0421\u0442\u0432\u043E\u0440\u0435\u043D\u043D\u044F, \u0456\u043C\u043F\u043E\u0440\u0442 \u0430\u0431\u043E \u0432\u0438\u0434\u0430\u043B\u0435\u043D\u043D\u044F \u0430\u043A\u0430\u0443\u043D\u0442\u0456\u0432. \u041A\u043B\u044E\u0447\u0456 \u043B\u0438\u0448\u0435 \u043D\u0430 \u0446\u044C\u043E\u043C\u0443 \u043F\u0440\u0438\u0441\u0442\u0440\u043E\u0457 (\u0437\u0430\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u043E).",
    "settings.newWalletName": "\u041D\u0430\u0437\u0432\u0430 \u043D\u043E\u0432\u043E\u0433\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "settings.seedIndex": "Seed index",
    "settings.createWallet": "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "settings.recoveryBackup": "Recovery phrase \u0442\u0430 backup",
    "settings.createBackupHint": "\u0421\u0442\u0432\u043E\u0440\u0456\u0442\u044C \u043D\u043E\u0432\u0438\u0439 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C \u0432\u0438\u0449\u0435, \u0449\u043E\u0431 \u043F\u043E\u0431\u0430\u0447\u0438\u0442\u0438 recovery phrase (\u043E\u0434\u0438\u043D \u0440\u0430\u0437). \u0414\u043B\u044F \u043D\u0430\u044F\u0432\u043D\u0438\u0445 \u0430\u043A\u0430\u0443\u043D\u0442\u0456\u0432 - \u0411\u0435\u0437\u043F\u0435\u043A\u0430 \u2192 \u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 recovery phrase.",
    "settings.createBackupOnce": "\u0417\u0431\u0435\u0440\u0435\u0436\u0456\u0442\u044C recovery phrase \u0437\u0430\u0440\u0430\u0437. \u0412\u043E\u043D\u0430 \u043F\u043E\u043A\u0430\u0437\u0443\u0454\u0442\u044C\u0441\u044F \u043B\u0438\u0448\u0435 \u043E\u0434\u0438\u043D \u0440\u0430\u0437 \u043F\u0456\u0441\u043B\u044F \u0441\u0442\u0432\u043E\u0440\u0435\u043D\u043D\u044F \u0433\u0430\u043C\u0430\u043D\u0446\u044F \u0432 \u0446\u0456\u0439 \u0441\u0435\u0441\u0456\u0457. \u0424\u0440\u0430\u0437\u0430 GRAM \u043D\u0438\u0436\u0447\u0435 \u2014 \u0446\u0435 \u0442\u0435, \u0449\u043E \u0432\u0432\u043E\u0434\u0438\u0442\u044C \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C TON. \u0426\u0435 \u0456\u043D\u0448\u0456 24 \u0441\u043B\u043E\u0432\u0430, \u0432\u0438\u0432\u0435\u0434\u0435\u043D\u0456 \u0437 \u043F\u043E\u0437\u0438\u0446\u0456\u0439 \u0446\u0438\u0445 \u0441\u043B\u0456\u0432.",
    "settings.createBackupAddress": "\u0410\u0434\u0440\u0435\u0441\u0430",
    "settings.importWallet": "\u0406\u043C\u043F\u043E\u0440\u0442 \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "settings.name": "\u041D\u0430\u0437\u0432\u0430",
    "settings.mnemonic24": "\u041C\u043D\u0435\u043C\u043E\u043D\u0456\u043A\u0430 (12, 15, 18, 21 \u0430\u0431\u043E 24 \u0441\u043B\u043E\u0432\u0430)",
    "settings.mnemonicPlaceholder": "\u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 \u0441\u0438\u043C\u0432\u043E\u043B\u0456\u0432",
    "settings.import": "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438",
    "settings.removeAccount": "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043E\u0431\u0440\u0430\u043D\u0438\u0439 \u0430\u043A\u0430\u0443\u043D\u0442",
    "settings.removeConfirm": "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u0446\u0435\u0439 \u0430\u043A\u0430\u0443\u043D\u0442 \u0437 \u0440\u043E\u0437\u0448\u0438\u0440\u0435\u043D\u043D\u044F? \u0424\u0440\u0430\u0437\u0430 \u0437\u0430\u043B\u0438\u0448\u0438\u0442\u044C\u0441\u044F \u0432 \u0431\u0435\u0437\u043F\u0435\u0446\u0456, \u044F\u043A\u0449\u043E \u0432\u0438 \u0437\u0440\u043E\u0431\u0438\u043B\u0438 backup.",
    "settings.network": "\u041C\u0435\u0440\u0435\u0436\u0430",
    "settings.rpcUrl": "RPC Platarium",
    "settings.rpcSepolia": "Ethereum Sepolia",
    "settings.rpcTon": "GRAM",
    "settings.saveRpc": "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 RPC",
    "settings.diagnostics": "\u0414\u0456\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430",
    "settings.fetchBalance": "\u041E\u0442\u0440\u0438\u043C\u0430\u0442\u0438 \u0431\u0430\u043B\u0430\u043D\u0441",
    "settings.rpcStatus": "\u0421\u0442\u0430\u0442\u0443\u0441 RPC",
    "settings.diagSelectAccount": "\u0421\u043F\u043E\u0447\u0430\u0442\u043A\u0443 \u043E\u0431\u0435\u0440\u0456\u0442\u044C \u0430\u043A\u0430\u0443\u043D\u0442.",
    "siteAuth.title": "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F \u0441\u0430\u0439\u0442\u0443",
    "siteAuth.siteAddress": "\u0410\u0434\u0440\u0435\u0441\u0430 \u0441\u0430\u0439\u0442\u0443",
    "siteAuth.account": "\u0410\u043A\u0430\u0443\u043D\u0442",
    "siteAuth.lead": "\u0414\u043E\u0437\u0432\u043E\u043B\u0438\u0442\u0438 \u0446\u044C\u043E\u043C\u0443 \u0441\u0430\u0439\u0442\u0443 \u0432\u0445\u0456\u0434 \u0443 Platarium Messenger \u0447\u0435\u0440\u0435\u0437 \u0432\u0430\u0448 Platarium Multi Pass?",
    "siteAuth.deny": "\u0412\u0456\u0434\u0445\u0438\u043B\u0438\u0442\u0438",
    "siteAuth.allow": "\u0414\u043E\u0437\u0432\u043E\u043B\u0438\u0442\u0438",
    "pin.delete": "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438",
    "pin.ok": "OK",
    "settings.langEn": "English",
    "settings.langUk": "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    "settings.langRu": "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    "settings.langDe": "Deutsch",
    "settings.langPl": "Polski"
  };

  // src/i18n/locales/ru.js
  var ru_default = {
    "app.title": "Platarium Multi Pass",
    "nav.wallet": "\u041A\u043E\u0448\u0435\u043B\u0451\u043A",
    "nav.home": "\u0413\u043B\u0430\u0432\u043D\u0430\u044F",
    "nav.assets": "\u0410\u043A\u0442\u0438\u0432\u044B",
    "nav.activity": "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C",
    "nav.send": "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "nav.settings": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    "nav.preferences": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    "nav.preferencesShort": "\u041E\u043F\u0446\u0438\u0438",
    "nav.primary": "\u0413\u043B\u0430\u0432\u043D\u0430\u044F",
    "setup.title": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u0442\u0435 \u043A\u043E\u0448\u0435\u043B\u0451\u043A",
    "setup.subtitle": "\u041E\u043D\u0431\u043E\u0440\u0434\u0438\u043D\u0433 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0432 \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u043E\u0439 \u0432\u043A\u043B\u0430\u0434\u043A\u0435 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0430 - \u043A\u0430\u043A \u0432 Trust Wallet - \u0447\u0442\u043E\u0431\u044B \u0431\u044B\u043B\u043E \u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u043C\u0435\u0441\u0442\u0430 \u0434\u043B\u044F recovery phrase \u0438 PIN.",
    "setup.openOnboarding": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043E\u043D\u0431\u043E\u0440\u0434\u0438\u043D\u0433",
    "unlock.title": "Platarium Multi Pass",
    "unlock.usePassword": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u043F\u043E\u043B\u043D\u044B\u0439 \u043F\u0430\u0440\u043E\u043B\u044C \u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0438\u044F",
    "unlock.passwordHint": "\u0415\u0441\u043B\u0438 vault \u0441\u043E\u0437\u0434\u0430\u043D \u0441 \u0431\u0443\u043A\u0432\u0430\u043C\u0438 \u0438\u043B\u0438 \u0441\u0438\u043C\u0432\u043E\u043B\u0430\u043C\u0438, \u0440\u0430\u0437\u0431\u043B\u043E\u043A\u0438\u0440\u0443\u0439\u0442\u0435 \u0437\u0434\u0435\u0441\u044C (\u0442\u043E \u0436\u0435 \u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0438\u0435, \u0447\u0442\u043E \u0438 \u0440\u0430\u043D\u044C\u0448\u0435).",
    "unlock.password": "\u041F\u0430\u0440\u043E\u043B\u044C",
    "unlock.unlock": "\u0420\u0430\u0437\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
    "unlock.enterPin": "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 PIN, \u0447\u0442\u043E\u0431\u044B \u0440\u0430\u0437\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0437\u0430\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u044B.",
    "unlock.pendingSite": "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0440\u0430\u0437\u0431\u043B\u043E\u043A\u0438\u0440\u0443\u0439\u0442\u0435, \u0437\u0430\u0442\u0435\u043C \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 \u0434\u043E\u0441\u0442\u0443\u043F \u0434\u043B\u044F {site}. ",
    "wallet.title": "\u041A\u043E\u0448\u0435\u043B\u0451\u043A",
    "wallet.overview": "\u041E\u0431\u0437\u043E\u0440",
    "wallet.totalBalance": "\u041E\u0431\u0449\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441",
    "wallet.refreshBalance": "\u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C \u0431\u0430\u043B\u0430\u043D\u0441",
    "wallet.activeAccount": "\u0410\u043A\u0442\u0438\u0432\u043D\u044B\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442",
    "wallet.copy": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
    "wallet.copied": "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
    "wallet.fullAddress": "\u041F\u043E\u043B\u043D\u044B\u0439 \u0430\u0434\u0440\u0435\u0441",
    "wallet.assets": "\u0410\u043A\u0442\u0438\u0432\u044B",
    "wallet.nativeMeta": "\u041D\u0430\u0442\u0438\u0432\u043D\u044B\u0439 \xB7 \u044D\u0442\u0430 \u0441\u0435\u0442\u044C",
    "wallet.multichain": "\u041C\u0443\u043B\u044C\u0442\u0438\u0447\u0435\u0439\u043D",
    "wallet.roadmap": "\u0441\u043A\u043E\u0440\u043E",
    "wallet.chainsFootnote": "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0435 \u0441\u0435\u0442\u0438 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0442\u0441\u044F \u043A\u0430\u043A \u043C\u043E\u0434\u0443\u043B\u0438 - \u0432 \u044D\u0442\u043E\u0439 \u0441\u0431\u043E\u0440\u043A\u0435 \u043B\u0438\u0448\u043D\u0438\u0445 \u0441\u0435\u0442\u0435\u0439 \u043D\u0435\u0442.",
    "wallet.activity": "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C",
    "wallet.noActivity": "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438",
    "wallet.noActivityDesc": "\u0417\u0434\u0435\u0441\u044C \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u044B\u0435 \u0438 \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u043D\u044B\u0435 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438.",
    "wallet.selectAssetHint": "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u0430\u043A\u0442\u0438\u0432, \u0447\u0442\u043E\u0431\u044B \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "wallet.openAssetHint": "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u0430\u043A\u0442\u0438\u0432 \u0434\u043B\u044F \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430 \u0434\u0435\u0442\u0430\u043B\u0435\u0439",
    "wallet.selectedAsset": "\u0412\u044B\u0431\u0440\u0430\u043D\u043E {asset}",
    "wallet.send": "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "home.currentBalance": "\u0422\u0435\u043A\u0443\u0449\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.totalBalance": "\u041E\u0431\u0449\u0438\u0439 \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.viewAll": "\u0421\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0432\u0441\u0435",
    "activity.all": "\u0412\u0441\u0435",
    "activity.receipt": "\u041A\u0432\u0438\u0442\u0430\u043D\u0446\u0438\u044F",
    "activity.close": "\u0417\u0430\u043A\u0440\u044B\u0442\u044C",
    "activity.loadMore": "\u0421\u0442\u0430\u0440\u0435\u0435",
    "activity.loadFailed": "\u0411\u043E\u043B\u0435\u0435 \u0441\u0442\u0430\u0440\u044B\u0435 \u043F\u0435\u0440\u0435\u0432\u043E\u0434\u044B \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044C.",
    "activity.pendingTitle": "\u0416\u0434\u0443\u0442 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F",
    "activity.pendingAccept": "\u0421\u0434\u0435\u043B\u043A\u0430 \u0433\u043E\u0442\u043E\u0432\u0430 \u043A \u043F\u0440\u0438\u043D\u044F\u0442\u0438\u044E",
    "tokens.add": "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C",
    "tokens.placeholder": "0x\u2026 \u0438\u043B\u0438 UQ\u2026",
    "tokens.added": "\u0422\u043E\u043A\u0435\u043D \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D.",
    "tokens.invalid": "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043A\u043E\u043D\u0442\u0440\u0430\u043A\u0442 Sepolia \u0438\u043B\u0438 \u0430\u0434\u0440\u0435\u0441 \u0436\u0435\u0442\u043E\u043D\u0430 GRAM.",
    "tokens.native": "\u042D\u0442\u043E \u043C\u043E\u043D\u0435\u0442\u0430 \u0441\u0435\u0442\u0438. \u041E\u043D\u0430 \u0443\u0436\u0435 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435.",
    "tokens.hide": "\u0421\u043A\u0440\u044B\u0442\u044C",
    "tokens.unhide": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C",
    "tokens.hidden": "\u0421\u043A\u0440\u044B\u0442\u044B\u0435 ({count})",
    "tokens.showListed": "\u041A \u0441\u043F\u0438\u0441\u043A\u0443",
    "incoming.title": "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E",
    "incoming.body": "{amount}",
    "home.last24h": "\u0437\u0430 24 \u0447\u0430\u0441\u0430",
    "home.receive": "\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C",
    "home.featureSoon": "\u0421\u043A\u043E\u0440\u043E",
    "home.more": "\u0415\u0449\u0451",
    "home.myAssets": "\u041C\u043E\u0438 \u0430\u043A\u0442\u0438\u0432\u044B",
    "home.hideBalances": "\u0421\u043A\u0440\u044B\u0442\u044C \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.showBalances": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0431\u0430\u043B\u0430\u043D\u0441",
    "home.showZero": "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u043D\u0443\u043B\u0435\u0432\u044B\u0435",
    "home.hideZero": "\u0421\u043A\u0440\u044B\u0432\u0430\u0442\u044C \u043D\u0443\u043B\u0435\u0432\u044B\u0435",
    "home.seeAll": "\u0412\u0441\u0435",
    "home.assetTabs": "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438 \u0430\u043A\u0442\u0438\u0432\u043E\u0432",
    "home.tabCrypto": "\u041A\u0440\u0438\u043F\u0442\u043E",
    "home.tabNfts": "NFT",
    "home.tabOther": "\u0414\u0440\u0443\u0433\u043E\u0435",
    "home.activity": "\u0410\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u044C",
    "home.noActivity": "\u041D\u0435\u0442 \u043D\u0435\u0434\u0430\u0432\u043D\u0435\u0439 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438",
    "home.scanQr": "\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C",
    "assets.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u043A \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0443",
    "assets.empty": "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0430\u043A\u0442\u0438\u0432\u043E\u0432",
    "activity.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u043A \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0443",
    "accounts.title": "\u0410\u043A\u043A\u0430\u0443\u043D\u0442\u044B",
    "accounts.lead": "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u0439\u0442\u0435\u0441\u044C \u043C\u0435\u0436\u0434\u0443 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430\u043C\u0438 - \u0432\u0441\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u044B \u043E\u0441\u0442\u0430\u044E\u0442\u0441\u044F \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435.",
    "accounts.listAria": "\u0412\u0430\u0448\u0438 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u044B",
    "accounts.createNew": "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0448\u0435\u043B\u0451\u043A",
    "accounts.importExisting": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439",
    "accounts.createLead": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0435\u0442 \u043D\u043E\u0432\u044B\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u0431\u0435\u0437 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u044F \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0445.",
    "accounts.importLead": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u0443\u0439\u0442\u0435 \u0434\u0440\u0443\u0433\u0443\u044E recovery phrase \u043A\u0430\u043A \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442.",
    "accounts.empty": "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u043E\u0432",
    "accounts.defaultName": "\u0410\u043A\u043A\u0430\u0443\u043D\u0442",
    "accounts.importedName": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439",
    "accounts.switching": "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435 \u043D\u0430 {name}\u2026",
    "accounts.switched": "{name} \u0442\u0435\u043F\u0435\u0440\u044C \u0430\u043A\u0442\u0438\u0432\u0435\u043D",
    "wallet.noAccountSelected": "\u0410\u043A\u043A\u0430\u0443\u043D\u0442 \u043D\u0435 \u0432\u044B\u0431\u0440\u0430\u043D",
    "wallet.network": "\u0421\u0435\u0442\u044C",
    "wallet.lock": "\u0417\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u043A\u043E\u0448\u0435\u043B\u0451\u043A",
    "autoLock.title": "\u0412\u044B \u0435\u0449\u0451 \u0437\u0434\u0435\u0441\u044C?",
    "autoLock.body": "\u041D\u0430\u0436\u043C\u0438\u0442\u0435, \u0447\u0442\u043E\u0431\u044B \u043E\u0441\u0442\u0430\u0442\u044C\u0441\u044F \u0431\u0435\u0437 \u043F\u0430\u0440\u043E\u043B\u044F.",
    "autoLock.stay": "\u042F \u0435\u0449\u0451 \u0437\u0434\u0435\u0441\u044C",
    "autoLock.leaving": "\u0412\u044B\u0445\u043E\u0434 \u0447\u0435\u0440\u0435\u0437 {seconds} \u0441",
    "wallet.rpcEndpoint": "RPC endpoint",
    "send.sendingAsset": "\u041E\u0442\u043F\u0440\u0430\u0432\u043A\u0430",
    "send.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u043A \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0443",
    "send.backToAsset": "\u041D\u0430\u0437\u0430\u0434 \u043A \u0430\u043A\u0442\u0438\u0432\u0443",
    "asset.backToWallet": "\u041D\u0430\u0437\u0430\u0434 \u043A \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0443",
    "asset.receive": "\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C",
    "asset.backToChart": "\u041D\u0430\u0437\u0430\u0434 \u043A \u0433\u0440\u0430\u0444\u0438\u043A\u0443",
    "asset.yourAddress": "\u0412\u0430\u0448 \u0430\u0434\u0440\u0435\u0441",
    "asset.transactions": "\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438",
    "asset.noTransactions": "\u041F\u043E\u043A\u0430 \u043D\u0435\u0442 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0439",
    "asset.loading": "\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0430\u2026",
    "asset.chartRange": "\u041F\u0435\u0440\u0438\u043E\u0434 \u0433\u0440\u0430\u0444\u0438\u043A\u0430",
    "asset.allTime": "\u0412\u0441\u0451",
    "asset.received": "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u043E",
    "asset.sent": "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E",
    "asset.self": "\u0421\u0435\u0431\u0435",
    "send.heading": "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "send.feePreview": "\u041F\u0440\u0435\u0434\u0432\u0430\u0440\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 fee",
    "send.feeFootnote": "\u041A\u043E\u0442\u0438\u0440\u043E\u0432\u043A\u0438 gas \u0438 \u0444\u0438\u0430\u0442 - \u0437\u0430\u0433\u043B\u0443\u0448\u043A\u0438, \u043F\u043E\u043A\u0430 RPC \u043D\u0435 \u043F\u0440\u0435\u0434\u043E\u0441\u0442\u0430\u0432\u0438\u0442 \u043E\u0446\u0435\u043D\u043A\u0438.",
    "send.hint": "\u041F\u043E\u0434\u043F\u0438\u0441\u044C \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0430 gateway-\u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438 (\u0444\u043E\u0440\u043C\u0430\u0442 Platarium Core).",
    "send.recipient": "\u041F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044C",
    "send.amount": "\u0421\u0443\u043C\u043C\u0430 (PLP)",
    "send.amountOf": "\u0421\u0443\u043C\u043C\u0430 ({symbol})",
    "send.amountHint": "\u0412\u0432\u043E\u0434\u0438\u0442\u0435 PLP. \u041F\u0435\u0440\u0435\u0434 \u043F\u043E\u0434\u043F\u0438\u0441\u044C\u044E \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0432 \u03BCPLP (1 PLP = 1 000 000 \u03BCPLP). \u041F\u0440\u0438\u043C\u0435\u0440: 0.001 PLP \u2192 1000 \u03BCPLP \u0432 \u0441\u0435\u0442\u0438.",
    "send.networkFeeEth": "\u041A\u043E\u043C\u0438\u0441\u0441\u0438\u044F \u0432 ETH \u0432 Sepolia",
    "send.networkFeeGram": "\u041A\u043E\u043C\u0438\u0441\u0441\u0438\u044F \u0432 GRAM",
    "send.feeUpTo": "\u0414\u043E {fee}",
    "send.feeAbout": "\u041E\u043A\u043E\u043B\u043E {fee}",
    "send.feeExact": "{fee}",
    "send.feeLoading": "\u0421\u0447\u0438\u0442\u0430\u0435\u043C \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u044E\u2026",
    "send.feePaid": "\u0423\u043F\u043B\u0430\u0447\u0435\u043D\u043D\u0430\u044F \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u044F",
    "send.addressNew": "\u041D\u043E\u0432\u044B\u0439 \u0430\u0434\u0440\u0435\u0441. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u043A\u0430\u0436\u0434\u044B\u0439 \u0441\u0438\u043C\u0432\u043E\u043B \u043F\u0435\u0440\u0435\u0434 \u043F\u043E\u0434\u043F\u0438\u0441\u044C\u044E.",
    "send.addressKnown": "\u0412\u044B \u0443\u0436\u0435 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u043B\u0438 \u043D\u0430 \u044D\u0442\u043E\u0442 \u0430\u0434\u0440\u0435\u0441.",
    "send.addressOwn": "\u042D\u0442\u043E \u0432\u0430\u0448 \u0441\u043E\u0431\u0441\u0442\u0432\u0435\u043D\u043D\u044B\u0439 \u0430\u0434\u0440\u0435\u0441.",
    "send.addressChecksum": "\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C\u043D\u0430\u044F \u0441\u0443\u043C\u043C\u0430 \u0430\u0434\u0440\u0435\u0441\u0430 \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u0435\u0442.",
    "send.addressZero": "\u042D\u0442\u043E \u043D\u0443\u043B\u0435\u0432\u043E\u0439 \u0430\u0434\u0440\u0435\u0441.",
    "send.addressBounce": "\u0410\u0434\u0440\u0435\u0441 \u0441 bounce. \u0415\u0441\u043B\u0438 \u043A\u043E\u0448\u0435\u043B\u0451\u043A \u043D\u0435 \u0440\u0430\u0437\u0432\u0451\u0440\u043D\u0443\u0442, \u043F\u0435\u0440\u0435\u0432\u043E\u0434 \u0432\u0435\u0440\u043D\u0451\u0442\u0441\u044F.",
    "send.addressMainnet": "\u042D\u0442\u043E\u0442 \u0430\u0434\u0440\u0435\u0441 \u043F\u043E\u043C\u0435\u0447\u0435\u043D \u043A\u0430\u043A mainnet.",
    "send.invalidPlp": "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0430\u0434\u0440\u0435\u0441 Platarium (Px\u2026).",
    "send.explorer": "Explorer",
    "send.openExplorer": "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0432 explorer",
    "send.chainHint": "\u041F\u043E\u0434\u043F\u0438\u0441\u044C \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435. \u0411\u0430\u043B\u0430\u043D\u0441 \u0438\u0437\u043C\u0435\u043D\u0438\u0442\u0441\u044F \u043F\u043E\u0441\u043B\u0435 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u044F \u0441\u0435\u0442\u0438.",
    "send.invalidEth": "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0430\u0434\u0440\u0435\u0441 Sepolia (0x\u2026).",
    "send.invalidGram": "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0430\u0434\u0440\u0435\u0441 GRAM.",
    "send.addressTestnet": "\u042D\u0442\u043E\u0442 \u0430\u0434\u0440\u0435\u0441 \u043F\u043E\u043C\u0435\u0447\u0435\u043D \u043A\u0430\u043A testnet.",
    "send.invalidAmount": "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u0441\u0443\u043C\u043C\u0443 \u0431\u043E\u043B\u044C\u0448\u0435 \u043D\u0443\u043B\u044F.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "\u0410\u043A\u0442\u0438\u0432",
    "send.assetPlaceholder": "PLP \u0438\u043B\u0438 Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "\u041D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 destination tag",
    "send.memoFootnote": "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0434\u043B\u044F PLP \u0438 \u0442\u043E\u043A\u0435\u043D\u043E\u0432 Platarium. \u0412\u043A\u043B\u044E\u0447\u0430\u0435\u0442\u0441\u044F \u0432 writes \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438.",
    "send.reviewSend": "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "send.continueToReview": "\u0414\u0430\u043B\u0435\u0435",
    "send.reviewTitle": "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430",
    "send.reviewKicker": "\u0412\u044B \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442\u0435",
    "send.confirmSend": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u044C \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "send.editTransfer": "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C",
    "send.submitting": "\u041E\u0442\u043F\u0440\u0430\u0432\u043A\u0430\u2026",
    "send.submittingHint": "\u041D\u0435 \u0437\u0430\u043A\u0440\u044B\u0432\u0430\u0439\u0442\u0435 \u044D\u043A\u0440\u0430\u043D, \u043F\u043E\u043A\u0430 \u043F\u043E\u0434\u043F\u0438\u0441\u044C \u043D\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0441\u044F.",
    "send.successTitle": "\u0422\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0430",
    "send.successSub": "\u0421\u0435\u0442\u044C \u043E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u0435\u0442 \u043F\u0435\u0440\u0435\u0432\u043E\u0434.",
    "send.successConfirmed": "\u041F\u0435\u0440\u0435\u0432\u043E\u0434 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0451\u043D \u0432 \u0441\u0435\u0442\u0438.",
    "send.failTitle": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "send.failSub": "\u0421\u0440\u0435\u0434\u0441\u0442\u0432\u0430 \u043D\u0435 \u0441\u043F\u0438\u0441\u0430\u043D\u044B. \u0418\u0437\u043C\u0435\u043D\u0438\u0442\u0435 \u0444\u043E\u0440\u043C\u0443 \u0438 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0441\u043D\u043E\u0432\u0430.",
    "send.done": "\u0413\u043E\u0442\u043E\u0432\u043E",
    "send.tryAgain": "\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C",
    "send.showDetails": "\u0414\u0435\u0442\u0430\u043B\u0438 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438",
    "send.hideDetails": "\u0421\u043A\u0440\u044B\u0442\u044C \u0434\u0435\u0442\u0430\u043B\u0438",
    "send.networkFee": "\u041A\u043E\u043C\u0438\u0441\u0441\u0438\u044F \u0441\u0435\u0442\u0438",
    "send.txDetails": "\u0414\u0435\u0442\u0430\u043B\u0438 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438",
    "send.from": "\u041E\u0442",
    "send.to": "\u041A\u043E\u043C\u0443",
    "send.status": "\u0421\u0442\u0430\u0442\u0443\u0441",
    "send.hash": "Hash",
    "send.rawResponse": "\u0421\u044B\u0440\u043E\u0439 \u043E\u0442\u0432\u0435\u0442",
    "send.memoCopied": "Memo tag \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D \u0432 \u0431\u0443\u0444\u0435\u0440 \u043E\u0431\u043C\u0435\u043D\u0430",
    "send.statusSubmitted": "\u041E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043E",
    "send.statusConfirmed": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u043E",
    "send.statusFailed": "\u041E\u0448\u0438\u0431\u043A\u0430",
    "send.selectAccount": "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442.",
    "send.recipientRequired": "\u0422\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F \u0430\u0434\u0440\u0435\u0441 \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044F.",
    "send.invalidNonce": "\u041D\u0435\u0432\u0435\u0440\u043D\u044B\u0439 nonce. \u041E\u0431\u043D\u043E\u0432\u0438\u0442\u0435 \u0444\u043E\u0440\u043C\u0443 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u0438 \u0438 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0441\u043D\u043E\u0432\u0430.",
    "send.invalidFee": "\u041A\u043E\u043C\u0438\u0441\u0441\u0438\u044F \u0434\u043E\u043B\u0436\u043D\u0430 \u0431\u044B\u0442\u044C \u043D\u0435 \u043C\u0435\u043D\u0435\u0435 1 \u03BCPLP.",
    "send.insufficientFee": "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E PLP \u0434\u043B\u044F \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u0438 \u0441\u0435\u0442\u0438 (\u043D\u0443\u0436\u043D\u043E {required} \u03BCPLP, \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E {available} \u03BCPLP \u0441 \u0431\u0430\u043B\u0430\u043D\u0441\u0430).",
    "send.feeAvailable": "\u041A\u043E\u043C\u0438\u0441\u0441\u0438\u044F \u0441\u0435\u0442\u0438 \u0441\u043F\u0438\u0441\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0441 PLP-\u0431\u0430\u043B\u0430\u043D\u0441\u0430 (\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E {amount} \u03BCPLP).",
    "settings.backToList": "\u041D\u0430\u0437\u0430\u0434 \u043A \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0430\u043C",
    "settings.screenTitle": "\u041A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0435\u043A",
    "settings.preferences": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    "settings.security": "\u0411\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C",
    "settings.vaultEncryption": "\u0428\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0438\u0435 vault",
    "settings.keyDerivation": "\u0414\u0435\u0440\u0438\u0432\u0430\u0446\u0438\u044F \u043A\u043B\u044E\u0447\u0435\u0439",
    "settings.cloudSync": "\u041E\u0431\u043B\u0430\u0447\u043D\u0430\u044F \u0441\u0438\u043D\u0445\u0440\u043E\u043D\u0438\u0437\u0430\u0446\u0438\u044F",
    "settings.phishingScanner": "\u0410\u043D\u0442\u0438\u0444\u0438\u0448\u0438\u043D\u0433",
    "settings.notEnabled": "\u043D\u0435 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E",
    "settings.planned": "\u0437\u0430\u043F\u043B\u0430\u043D\u0438\u0440\u043E\u0432\u0430\u043D\u043E",
    "settings.recoveryPhrase": "Recovery phrase",
    "settings.seedWarning": "\u041D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0434\u0435\u043B\u0438\u0442\u0435\u0441\u044C recovery phrase \u0438\u043B\u0438 alphanumeric code \u0441 \u0442\u0440\u0435\u0442\u044C\u0438\u043C\u0438 \u043B\u0438\u0446\u0430\u043C\u0438 - \u0432\u043A\u043B\u044E\u0447\u0430\u044F \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0443, \u0441\u0430\u0439\u0442\u044B \u0438 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F. \u041A\u0442\u043E \u0438\u043C\u0435\u0435\u0442 \u044D\u0442\u0438 \u0441\u0435\u043A\u0440\u0435\u0442\u044B - \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u0438\u0440\u0443\u0435\u0442 \u0432\u0430\u0448\u0438 \u0441\u0440\u0435\u0434\u0441\u0442\u0432\u0430.",
    "settings.seedConfirmHint": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435 PIN \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C \u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0438\u044F, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C recovery phrase \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430.",
    "settings.seedUnlockedHint": "\u041A\u043E\u0448\u0435\u043B\u0451\u043A \u0440\u0430\u0437\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D. \u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0438\u0436\u0435, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C recovery phrase \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0433\u043E \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u0430.",
    "settings.seedRevealedWarning": "\u041D\u0435 \u0434\u0435\u043B\u0438\u0442\u0435\u0441\u044C \u044D\u0442\u043E\u0439 recovery phrase \u0441 \u0434\u0440\u0443\u0433\u0438\u043C\u0438. \u041A\u0442\u043E \u0437\u043D\u0430\u0435\u0442 \u044D\u0442\u0438 \u0441\u043B\u043E\u0432\u0430 - \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u0438\u0440\u0443\u0435\u0442 \u0432\u0430\u0448 \u043A\u043E\u0448\u0435\u043B\u0451\u043A.",
    "settings.seedRevealLoading": "\u041F\u0440\u043E\u0432\u0435\u0440\u043A\u0430\u2026",
    "settings.authFailed": "\u041E\u0448\u0438\u0431\u043A\u0430 \u0430\u0443\u0442\u0435\u043D\u0442\u0438\u0444\u0438\u043A\u0430\u0446\u0438\u0438. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 PIN \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C.",
    "settings.pinOrPassword": "PIN \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C",
    "settings.showSeed": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C recovery phrase",
    "settings.mnemonic": "\u041C\u043D\u0435\u043C\u043E\u043D\u0438\u043A\u0430",
    "settings.alphanumeric": "Alphanumeric",
    "settings.copyPhrase": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0444\u0440\u0430\u0437\u0443",
    "settings.gramPhrase": "\u0424\u0440\u0430\u0437\u0430 GRAM",
    "settings.gramPhraseHint": "\u042D\u0442\u0438 24 \u0441\u043B\u043E\u0432\u0430 \u0434\u043B\u044F \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430 TON. \u041E\u043D\u0438 \u0432\u0437\u044F\u0442\u044B \u0438\u0437 \u043F\u043E\u0437\u0438\u0446\u0438\u0439 \u0441\u043B\u043E\u0432 Platarium \u0438 \u044F\u0432\u043B\u044F\u044E\u0442\u0441\u044F \u0434\u0440\u0443\u0433\u043E\u0439 \u0444\u0440\u0430\u0437\u043E\u0439.",
    "settings.copyGram": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0444\u0440\u0430\u0437\u0443 GRAM",
    "settings.gramCopied": "\u0424\u0440\u0430\u0437\u0430 GRAM \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0430",
    "settings.copyAlpha": "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C alphanumeric",
    "settings.hide": "\u0421\u043A\u0440\u044B\u0442\u044C",
    "settings.phraseCopied": "Recovery phrase \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0430",
    "settings.alphaCopied": "Alphanumeric code \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D",
    "settings.copyFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C - \u0432\u044B\u0434\u0435\u043B\u0438\u0442\u0435 \u0438 \u0441\u043A\u043E\u043F\u0438\u0440\u0443\u0439\u0442\u0435 \u0432\u0440\u0443\u0447\u043D\u0443\u044E",
    "settings.enterPassword": "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 PIN \u0438\u043B\u0438 \u043F\u0430\u0440\u043E\u043B\u044C.",
    "settings.walletLocked": "\u041A\u043E\u0448\u0435\u043B\u0451\u043A \u0437\u0430\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u0430\u043D - \u0440\u0430\u0437\u0431\u043B\u043E\u043A\u0438\u0440\u0443\u0439\u0442\u0435 PIN \u0438 \u043F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0441\u043D\u043E\u0432\u0430.",
    "settings.selectAccount": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u043D\u0430 \u0432\u043A\u043B\u0430\u0434\u043A\u0435 \u041A\u043E\u0448\u0435\u043B\u0451\u043A.",
    "settings.language": "\u042F\u0437\u044B\u043A",
    "settings.languageLabel": "\u042F\u0437\u044B\u043A \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430",
    "settings.appearance": "\u0412\u043D\u0435\u0448\u043D\u0438\u0439 \u0432\u0438\u0434",
    "settings.theme": "\u0422\u0435\u043C\u0430",
    "settings.themeAria": "\u0422\u0435\u043C\u0430 (\u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0440\u0435\u0434\u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440)",
    "settings.themeDark": "\u0422\u0451\u043C\u043D\u0430\u044F",
    "settings.themeLight": "\u0421\u0432\u0435\u0442\u043B\u0430\u044F",
    "settings.themeContrast": "\u041A\u043E\u043D\u0442\u0440\u0430\u0441\u0442",
    "settings.themeFootnote": "\u041D\u0430\u0431\u043E\u0440\u044B \u0442\u0435\u043C \u043F\u043E\u044F\u0432\u044F\u0442\u0441\u044F \u043F\u043E\u0437\u0436\u0435; \u0441\u0435\u0439\u0447\u0430\u0441 \u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D \u0442\u043E\u043B\u044C\u043A\u043E \u0442\u0451\u043C\u043D\u044B\u0439 UI.",
    "settings.accounts": "\u0410\u043A\u043A\u0430\u0443\u043D\u0442\u044B",
    "settings.accountsLead": "\u0421\u043E\u0437\u0434\u0430\u043D\u0438\u0435, \u0438\u043C\u043F\u043E\u0440\u0442 \u0438\u043B\u0438 \u0443\u0434\u0430\u043B\u0435\u043D\u0438\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u043E\u0432. \u041A\u043B\u044E\u0447\u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u043D\u0430 \u044D\u0442\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435 (\u0437\u0430\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u044B).",
    "settings.newWalletName": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u043D\u043E\u0432\u043E\u0433\u043E \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "settings.seedIndex": "Seed index",
    "settings.createWallet": "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u043A\u043E\u0448\u0435\u043B\u0451\u043A",
    "settings.recoveryBackup": "Recovery phrase \u0438 backup",
    "settings.createBackupHint": "\u0421\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0448\u0435\u043B\u0451\u043A \u0432\u044B\u0448\u0435, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C recovery phrase (\u043E\u0434\u0438\u043D \u0440\u0430\u0437). \u0414\u043B\u044F \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0445 \u0430\u043A\u043A\u0430\u0443\u043D\u0442\u043E\u0432 - \u0411\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C \u2192 \u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C recovery phrase.",
    "settings.createBackupOnce": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 recovery phrase \u0441\u0435\u0439\u0447\u0430\u0441. \u041E\u043D\u0430 \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0434\u0438\u043D \u0440\u0430\u0437 \u043F\u043E\u0441\u043B\u0435 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430 \u0432 \u044D\u0442\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438. \u0424\u0440\u0430\u0437\u0430 GRAM \u043D\u0438\u0436\u0435 \u2014 \u0442\u043E, \u0447\u0442\u043E \u0432\u0432\u043E\u0434\u0438\u0442 \u043A\u043E\u0448\u0435\u043B\u0451\u043A TON. \u042D\u0442\u043E \u0434\u0440\u0443\u0433\u0438\u0435 24 \u0441\u043B\u043E\u0432\u0430, \u0432\u044B\u0432\u0435\u0434\u0435\u043D\u043D\u044B\u0435 \u0438\u0437 \u043F\u043E\u0437\u0438\u0446\u0438\u0439 \u044D\u0442\u0438\u0445 \u0441\u043B\u043E\u0432.",
    "settings.createBackupAddress": "\u0410\u0434\u0440\u0435\u0441",
    "settings.importWallet": "\u0418\u043C\u043F\u043E\u0440\u0442 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "settings.name": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
    "settings.mnemonic24": "\u041C\u043D\u0435\u043C\u043E\u043D\u0438\u043A\u0430 (12, 15, 18, 21 \u0438\u043B\u0438 24 \u0441\u043B\u043E\u0432\u0430)",
    "settings.mnemonicPlaceholder": "\u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432",
    "settings.import": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
    "settings.removeAccount": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442",
    "settings.removeConfirm": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u044D\u0442\u043E\u0442 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u0438\u0437 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F? \u0424\u0440\u0430\u0437\u0430 \u043E\u0441\u0442\u0430\u043D\u0435\u0442\u0441\u044F \u0432 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438, \u0435\u0441\u043B\u0438 \u0432\u044B \u0441\u0434\u0435\u043B\u0430\u043B\u0438 backup.",
    "settings.network": "\u0421\u0435\u0442\u044C",
    "settings.rpcUrl": "RPC Platarium",
    "settings.rpcSepolia": "Ethereum Sepolia",
    "settings.rpcTon": "GRAM",
    "settings.saveRpc": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C RPC",
    "settings.diagnostics": "\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430",
    "settings.fetchBalance": "\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0431\u0430\u043B\u0430\u043D\u0441",
    "settings.rpcStatus": "\u0421\u0442\u0430\u0442\u0443\u0441 RPC",
    "settings.diagSelectAccount": "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442.",
    "siteAuth.title": "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0441\u0430\u0439\u0442\u0430",
    "siteAuth.siteAddress": "\u0410\u0434\u0440\u0435\u0441 \u0441\u0430\u0439\u0442\u0430",
    "siteAuth.account": "\u0410\u043A\u043A\u0430\u0443\u043D\u0442",
    "siteAuth.lead": "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u044D\u0442\u043E\u043C\u0443 \u0441\u0430\u0439\u0442\u0443 \u0432\u0445\u043E\u0434 \u0432 Platarium Messenger \u0447\u0435\u0440\u0435\u0437 \u0432\u0430\u0448 Platarium Multi Pass?",
    "siteAuth.deny": "\u041E\u0442\u043A\u043B\u043E\u043D\u0438\u0442\u044C",
    "siteAuth.allow": "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C",
    "pin.delete": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
    "pin.ok": "OK",
    "settings.langEn": "English",
    "settings.langUk": "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    "settings.langRu": "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    "settings.langDe": "Deutsch",
    "settings.langPl": "Polski"
  };

  // src/i18n/locales/de.js
  var de_default = {
    "app.title": "Platarium Multi Pass",
    "nav.wallet": "Wallet",
    "nav.home": "Start",
    "nav.assets": "Assets",
    "nav.activity": "Aktivit\xE4t",
    "nav.send": "Senden",
    "nav.settings": "Einstellungen",
    "nav.preferences": "Einstellungen",
    "nav.preferencesShort": "Opts",
    "nav.primary": "Start",
    "setup.title": "Wallet einrichten",
    "setup.subtitle": "Das Onboarding \xF6ffnet sich in einem Browser-Tab - wie bei Trust Wallet - damit genug Platz f\xFCr recovery phrase und PIN ist.",
    "setup.openOnboarding": "Onboarding \xF6ffnen",
    "unlock.title": "Platarium Multi Pass",
    "unlock.usePassword": "Vollst\xE4ndiges Verschl\xFCsselungspasswort verwenden",
    "unlock.passwordHint": "Wenn Ihr vault mit Buchstaben oder Symbolen erstellt wurde, entsperren Sie hier (gleiche Verschl\xFCsselung wie zuvor).",
    "unlock.password": "Passwort",
    "unlock.unlock": "Entsperren",
    "unlock.enterPin": "Geben Sie Ihre PIN ein, um verschl\xFCsselte Konten zu entsperren.",
    "unlock.pendingSite": "Zuerst entsperren, dann Zugriff f\xFCr {site} best\xE4tigen. ",
    "wallet.title": "Wallet",
    "wallet.overview": "\xDCbersicht",
    "wallet.totalBalance": "Gesamtsaldo",
    "wallet.refreshBalance": "Saldo aktualisieren",
    "wallet.activeAccount": "Aktives Konto",
    "wallet.copy": "Kopieren",
    "wallet.copied": "Kopiert",
    "wallet.fullAddress": "Vollst\xE4ndige Adresse",
    "wallet.assets": "Assets",
    "wallet.nativeMeta": "Nativ \xB7 dieses Netzwerk",
    "wallet.multichain": "Multichain",
    "wallet.roadmap": "demn\xE4chst",
    "wallet.chainsFootnote": "Weitere Netzwerke werden als Module angebunden - in diesem Build keine zus\xE4tzlichen Chains.",
    "wallet.activity": "Aktivit\xE4t",
    "wallet.noActivity": "Noch keine Aktivit\xE4t",
    "wallet.noActivityDesc": "Gesendete und empfangene Transaktionen erscheinen hier.",
    "wallet.selectAssetHint": "Asset antippen zum Senden",
    "wallet.openAssetHint": "Asset antippen f\xFCr Details",
    "wallet.selectedAsset": "{asset} ausgew\xE4hlt",
    "wallet.send": "Senden",
    "home.currentBalance": "Aktueller Saldo",
    "home.totalBalance": "Gesamtsaldo",
    "home.viewAll": "Alle ansehen",
    "activity.all": "Alle",
    "activity.receipt": "Beleg",
    "activity.close": "Schlie\xDFen",
    "activity.loadMore": "\xC4ltere",
    "activity.loadFailed": "\xC4ltere \xDCberweisungen konnten nicht geladen werden.",
    "activity.pendingTitle": "Warten auf Best\xE4tigung",
    "activity.pendingAccept": "Deal bereit zur Annahme",
    "tokens.add": "Hinzuf\xFCgen",
    "tokens.placeholder": "0x\u2026 oder UQ\u2026",
    "tokens.added": "Token hinzugef\xFCgt.",
    "tokens.invalid": "Sepolia-Vertrag oder GRAM-Jetton-Adresse eingeben.",
    "tokens.native": "Das ist die Netzwerkm\xFCnze. Sie steht schon in der Liste.",
    "tokens.hide": "Ausblenden",
    "tokens.unhide": "Einblenden",
    "tokens.hidden": "Ausgeblendet ({count})",
    "tokens.showListed": "Zur Liste",
    "incoming.title": "Erhalten",
    "incoming.body": "{amount}",
    "home.last24h": "letzte 24 Stunden",
    "home.receive": "Empfangen",
    "home.featureSoon": "Demn\xE4chst",
    "home.more": "Mehr",
    "home.myAssets": "Meine Assets",
    "home.hideBalances": "Saldo verbergen",
    "home.showBalances": "Saldo anzeigen",
    "home.showZero": "Nullsalden anzeigen",
    "home.hideZero": "Nullsalden ausblenden",
    "home.seeAll": "Alle",
    "home.assetTabs": "Asset-Kategorien",
    "home.tabCrypto": "Krypto",
    "home.tabNfts": "NFTs",
    "home.tabOther": "Sonstige",
    "home.activity": "Aktivit\xE4t",
    "home.noActivity": "Keine k\xFCrzliche Aktivit\xE4t",
    "home.scanQr": "Empfangen",
    "assets.backToWallet": "Zur\xFCck zum Wallet",
    "assets.empty": "Noch keine Assets",
    "activity.backToWallet": "Zur\xFCck zum Wallet",
    "accounts.title": "Konten",
    "accounts.lead": "Zwischen Wallets wechseln - alle Konten bleiben auf diesem Ger\xE4t.",
    "accounts.listAria": "Ihre Konten",
    "accounts.createNew": "Neues Wallet erstellen",
    "accounts.importExisting": "Bestehendes importieren",
    "accounts.createLead": "F\xFCgt ein neues Konto hinzu, ohne bestehende zu entfernen.",
    "accounts.importLead": "Importieren Sie eine andere recovery phrase als separates Konto.",
    "accounts.empty": "Noch keine Konten",
    "accounts.defaultName": "Konto",
    "accounts.importedName": "Importiert",
    "accounts.switching": "Wechsel zu {name}\u2026",
    "accounts.switched": "{name} ist jetzt aktiv",
    "wallet.noAccountSelected": "Kein Konto ausgew\xE4hlt",
    "wallet.network": "Netzwerk",
    "wallet.lock": "Wallet sperren",
    "autoLock.title": "Noch da?",
    "autoLock.body": "Tippen, um ohne Passwort zu bleiben.",
    "autoLock.stay": "Ich bin noch da",
    "autoLock.leaving": "Abmeldung in {seconds} s",
    "wallet.rpcEndpoint": "RPC endpoint",
    "send.sendingAsset": "Senden",
    "send.backToWallet": "Zur\xFCck zum Wallet",
    "send.backToAsset": "Zur\xFCck zum Asset",
    "asset.backToWallet": "Zur\xFCck zum Wallet",
    "asset.receive": "Empfangen",
    "asset.backToChart": "Zur\xFCck zum Chart",
    "asset.yourAddress": "Ihre Adresse",
    "asset.transactions": "Transaktionen",
    "asset.noTransactions": "Noch keine Transaktionen",
    "asset.loading": "Laden\u2026",
    "asset.chartRange": "Chart-Zeitraum",
    "asset.allTime": "Gesamt",
    "asset.received": "Empfangen",
    "asset.sent": "Gesendet",
    "asset.self": "An mich",
    "send.heading": "Senden",
    "send.feePreview": "Fee-Vorschau",
    "send.feeFootnote": "Gas-Kurse und Fiat-Umrechnung sind Platzhalter, bis RPC Sch\xE4tzungen bereitstellt.",
    "send.hint": "Gateway-Transaktion signieren und senden (Platarium Core-Format).",
    "send.recipient": "Empf\xE4nger",
    "send.amount": "Betrag (PLP)",
    "send.amountOf": "Betrag ({symbol})",
    "send.amountHint": "PLP eingeben. Vor dem Signieren automatisch in \u03BCPLP (1 PLP = 1.000.000 \u03BCPLP). Beispiel: 0,001 PLP \u2192 1000 \u03BCPLP on-chain.",
    "send.networkFeeEth": "Geb\xFChr in ETH auf Sepolia",
    "send.networkFeeGram": "Geb\xFChr in GRAM",
    "send.feeUpTo": "Bis zu {fee}",
    "send.feeAbout": "Etwa {fee}",
    "send.feeExact": "{fee}",
    "send.feeLoading": "Geb\xFChr wird gesch\xE4tzt\u2026",
    "send.feePaid": "Gezahlte Geb\xFChr",
    "send.addressNew": "Neue Adresse. Pr\xFCfe jedes Zeichen vor der Signatur.",
    "send.addressKnown": "An diese Adresse wurde schon gesendet.",
    "send.addressOwn": "Das ist deine eigene Adresse.",
    "send.addressChecksum": "Die Pr\xFCfsumme der Adresse stimmt nicht.",
    "send.addressZero": "Das ist die Nulladresse.",
    "send.addressBounce": "Bounce-Adresse. Eine nicht bereitgestellte Wallet schickt die \xDCberweisung zur\xFCck.",
    "send.addressMainnet": "Diese Adresse ist als Mainnet markiert.",
    "send.invalidPlp": "Platarium-Adresse eingeben (Px\u2026).",
    "send.explorer": "Explorer",
    "send.openExplorer": "Im Explorer \xF6ffnen",
    "send.chainHint": "Signiert auf diesem Ger\xE4t. Der Saldo \xE4ndert sich, nachdem das Netzwerk die \xDCberweisung annimmt.",
    "send.invalidEth": "Sepolia-Adresse eingeben (0x\u2026).",
    "send.invalidGram": "GRAM-Adresse eingeben.",
    "send.addressTestnet": "Diese Adresse ist als Testnet markiert.",
    "send.invalidAmount": "Betrag gr\xF6\xDFer als null eingeben.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "Asset",
    "send.assetPlaceholder": "PLP oder Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "Optionaler destination tag",
    "send.memoFootnote": "Unterst\xFCtzt f\xFCr PLP und Platarium-Tokens. In Transaktions-writes enthalten.",
    "send.reviewSend": "Pr\xFCfen & senden",
    "send.continueToReview": "Weiter",
    "send.reviewTitle": "Pr\xFCfen",
    "send.reviewKicker": "Du sendest",
    "send.confirmSend": "Best\xE4tigen & senden",
    "send.editTransfer": "Bearbeiten",
    "send.submitting": "Wird gesendet\u2026",
    "send.submittingHint": "Bleib auf diesem Bildschirm, bis die Signierung fertig ist.",
    "send.successTitle": "Transaktion gesendet",
    "send.successSub": "Das Netzwerk verarbeitet die \xDCberweisung.",
    "send.successConfirmed": "\xDCberweisung on-chain best\xE4tigt.",
    "send.failTitle": "Transaktion fehlgeschlagen",
    "send.failSub": "Es wurde nichts abgebucht. Formular bearbeiten und erneut versuchen.",
    "send.done": "Fertig",
    "send.tryAgain": "Erneut versuchen",
    "send.showDetails": "Transaktionsdetails",
    "send.hideDetails": "Details ausblenden",
    "send.networkFee": "Netzwerkgeb\xFChr",
    "send.txDetails": "Transaktionsdetails",
    "send.from": "Von",
    "send.to": "An",
    "send.status": "Status",
    "send.hash": "Hash",
    "send.rawResponse": "Rohantwort",
    "send.memoCopied": "Memo tag in Zwischenablage kopiert",
    "send.statusSubmitted": "Gesendet",
    "send.statusConfirmed": "Best\xE4tigt",
    "send.statusFailed": "Fehlgeschlagen",
    "send.selectAccount": "Zuerst ein Konto ausw\xE4hlen.",
    "send.recipientRequired": "Empf\xE4ngeradresse ist erforderlich.",
    "send.invalidNonce": "Ung\xFCltiger Nonce. Formular aktualisieren und erneut versuchen.",
    "send.invalidFee": "Die Geb\xFChr muss mindestens 1 \u03BCPLP betragen.",
    "send.insufficientFee": "Nicht genug PLP f\xFCr die Netzwerkgeb\xFChr (ben\xF6tigt {required} \u03BCPLP, {available} \u03BCPLP vom Guthaben verf\xFCgbar).",
    "send.feeAvailable": "Die Netzwerkgeb\xFChr wird vom PLP-Guthaben abgezogen ({amount} \u03BCPLP verf\xFCgbar).",
    "settings.backToList": "Zur\xFCck zu Einstellungen",
    "settings.screenTitle": "Einstellungskategorien",
    "settings.preferences": "Einstellungen",
    "settings.security": "Sicherheit",
    "settings.vaultEncryption": "Vault-Verschl\xFCsselung",
    "settings.keyDerivation": "Schl\xFCsselableitung",
    "settings.cloudSync": "Cloud-Sync",
    "settings.phishingScanner": "Phishing-Scanner",
    "settings.notEnabled": "nicht aktiviert",
    "settings.planned": "geplant",
    "settings.recoveryPhrase": "Recovery phrase",
    "settings.seedWarning": "Teilen Sie Ihre recovery phrase oder alphanumeric code niemals mit Dritten - einschlie\xDFlich Support, Websites oder Apps. Wer diese Geheimnisse hat, kontrolliert Ihre Mittel.",
    "settings.seedConfirmHint": "Best\xE4tigen Sie PIN oder Verschl\xFCsselungspasswort, um die recovery phrase des aktiven Kontos anzuzeigen.",
    "settings.seedUnlockedHint": "Wallet ist entsperrt. Tippen Sie unten, um die recovery phrase des aktiven Kontos anzuzeigen.",
    "settings.seedRevealedWarning": "Teilen Sie diese recovery phrase mit niemandem. Wer diese W\xF6rter hat, kontrolliert Ihr Wallet.",
    "settings.seedRevealLoading": "Wird gepr\xFCft\u2026",
    "settings.authFailed": "Authentifizierung fehlgeschlagen. PIN oder Passwort pr\xFCfen.",
    "settings.pinOrPassword": "PIN oder Passwort",
    "settings.showSeed": "Recovery phrase anzeigen",
    "settings.mnemonic": "Mnemonic",
    "settings.alphanumeric": "Alphanumeric",
    "settings.copyPhrase": "Phrase kopieren",
    "settings.gramPhrase": "GRAM-Phrase",
    "settings.gramPhraseHint": "Diese 24 W\xF6rter sind f\xFCr eine TON-Wallet. Sie stammen aus den Positionen der Platarium-W\xF6rter und sind eine andere Phrase.",
    "settings.copyGram": "GRAM-Phrase kopieren",
    "settings.gramCopied": "GRAM-Phrase kopiert",
    "settings.copyAlpha": "Alphanumeric kopieren",
    "settings.hide": "Ausblenden",
    "settings.phraseCopied": "Recovery phrase kopiert",
    "settings.alphaCopied": "Alphanumeric code kopiert",
    "settings.copyFailed": "Kopieren fehlgeschlagen - manuell markieren und kopieren",
    "settings.enterPassword": "Geben Sie PIN oder Passwort ein.",
    "settings.walletLocked": "Wallet gesperrt - mit PIN entsperren und erneut versuchen.",
    "settings.selectAccount": "W\xE4hlen Sie ein Konto auf der Wallet-Registerkarte.",
    "settings.language": "Sprache",
    "settings.languageLabel": "Oberfl\xE4chensprache",
    "settings.appearance": "Erscheinungsbild",
    "settings.theme": "Design",
    "settings.themeAria": "Design (nur Vorschau)",
    "settings.themeDark": "Dunkel",
    "settings.themeLight": "Hell",
    "settings.themeContrast": "Kontrast",
    "settings.themeFootnote": "Design-Pakete folgen sp\xE4ter; derzeit ist nur dunkle UI enthalten.",
    "settings.accounts": "Konten",
    "settings.accountsLead": "Konten erstellen, importieren oder entfernen. Schl\xFCssel bleiben auf diesem Ger\xE4t (verschl\xFCsselt).",
    "settings.newWalletName": "Name des neuen Wallets",
    "settings.seedIndex": "Seed index",
    "settings.createWallet": "Neues Wallet erstellen",
    "settings.recoveryBackup": "Recovery phrase & backup",
    "settings.createBackupHint": "Erstellen Sie oben ein neues Wallet, um hier eine einmalige recovery phrase zu sehen. F\xFCr bestehende Konten: Sicherheit \u2192 Recovery phrase anzeigen.",
    "settings.createBackupOnce": "Speichern Sie die recovery phrase jetzt. Sie wird nur einmal nach der Wallet-Erstellung in dieser Sitzung angezeigt. Die GRAM-Phrase darunter importiert eine TON-Wallet. Es sind andere 24 W\xF6rter, abgeleitet aus den Positionen dieser W\xF6rter.",
    "settings.createBackupAddress": "Adresse",
    "settings.importWallet": "Wallet importieren",
    "settings.name": "Name",
    "settings.mnemonic24": "Mnemonic (12, 15, 18, 21 oder 24 W\xF6rter)",
    "settings.mnemonicPlaceholder": "Wort Wort Wort \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 Zeichen",
    "settings.import": "Importieren",
    "settings.removeAccount": "Ausgew\xE4hltes Konto entfernen",
    "settings.removeConfirm": "Dieses Konto aus der Erweiterung entfernen? Ihre Phrase bleibt sicher, wenn Sie ein backup erstellt haben.",
    "settings.network": "Netzwerk",
    "settings.rpcUrl": "Platarium-RPC",
    "settings.rpcSepolia": "Ethereum Sepolia",
    "settings.rpcTon": "GRAM",
    "settings.saveRpc": "RPC speichern",
    "settings.diagnostics": "Diagnose",
    "settings.fetchBalance": "Saldo abrufen",
    "settings.rpcStatus": "RPC-Status",
    "settings.diagSelectAccount": "Zuerst ein Konto ausw\xE4hlen.",
    "siteAuth.title": "Website autorisieren",
    "siteAuth.siteAddress": "Website-Adresse",
    "siteAuth.account": "Konto",
    "siteAuth.lead": "Dieser Website erlauben, sich bei Platarium Messenger mit Ihrem Platarium Multi Pass anzumelden?",
    "siteAuth.deny": "Ablehnen",
    "siteAuth.allow": "Erlauben",
    "pin.delete": "L\xF6schen",
    "pin.ok": "OK",
    "settings.langEn": "English",
    "settings.langUk": "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    "settings.langRu": "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    "settings.langDe": "Deutsch",
    "settings.langPl": "Polski"
  };

  // src/i18n/locales/pl.js
  var pl_default = {
    "app.title": "Platarium Multi Pass",
    "nav.wallet": "Portfel",
    "nav.home": "Start",
    "nav.assets": "Aktywa",
    "nav.activity": "Aktywno\u015B\u0107",
    "nav.send": "Wy\u015Blij",
    "nav.settings": "Ustawienia",
    "nav.preferences": "Ustawienia",
    "nav.preferencesShort": "Opcje",
    "nav.primary": "Start",
    "setup.title": "Skonfiguruj portfel",
    "setup.subtitle": "Onboarding otwiera si\u0119 w osobnej karcie przegl\u0105darki - jak w Trust Wallet - aby by\u0142o wystarczaj\u0105co miejsca na recovery phrase i PIN.",
    "setup.openOnboarding": "Otw\xF3rz onboarding",
    "unlock.title": "Platarium Multi Pass",
    "unlock.usePassword": "U\u017Cyj pe\u0142nego has\u0142a szyfrowania",
    "unlock.passwordHint": "Je\u015Bli vault utworzono z literami lub symbolami, odblokuj tutaj (to samo szyfrowanie co wcze\u015Bniej).",
    "unlock.password": "Has\u0142o",
    "unlock.unlock": "Odblokuj",
    "unlock.enterPin": "Wprowad\u017A PIN, aby odblokowa\u0107 zaszyfrowane konta.",
    "unlock.pendingSite": "Najpierw odblokuj, potem potwierd\u017A dost\u0119p dla {site}. ",
    "wallet.title": "Portfel",
    "wallet.overview": "Przegl\u0105d",
    "wallet.totalBalance": "Ca\u0142kowite saldo",
    "wallet.refreshBalance": "Od\u015Bwie\u017C saldo",
    "wallet.activeAccount": "Aktywne konto",
    "wallet.copy": "Kopiuj",
    "wallet.copied": "Skopiowano",
    "wallet.fullAddress": "Pe\u0142ny adres",
    "wallet.assets": "Aktywa",
    "wallet.nativeMeta": "Natywny \xB7 ta sie\u0107",
    "wallet.multichain": "Multichain",
    "wallet.roadmap": "wkr\xF3tce",
    "wallet.chainsFootnote": "Dodatkowe sieci zostan\u0105 pod\u0142\u0105czone jako modu\u0142y - w tej wersji bez dodatkowych chain\xF3w.",
    "wallet.activity": "Aktywno\u015B\u0107",
    "wallet.noActivity": "Brak aktywno\u015Bci",
    "wallet.noActivityDesc": "Wys\u0142ane i odebrane transakcje pojawi\u0105 si\u0119 tutaj.",
    "wallet.selectAssetHint": "Dotknij aktywa, aby wys\u0142a\u0107",
    "wallet.openAssetHint": "Dotknij aktywa, aby zobaczy\u0107 szczeg\xF3\u0142y",
    "wallet.selectedAsset": "Wybrano {asset}",
    "wallet.send": "Wy\u015Blij",
    "home.currentBalance": "Aktualne saldo",
    "home.totalBalance": "Saldo ca\u0142kowite",
    "home.viewAll": "Zobacz wszystkie",
    "activity.all": "Wszystkie",
    "activity.receipt": "Pokwitowanie",
    "activity.close": "Zamknij",
    "activity.loadMore": "Starsze",
    "activity.loadFailed": "Starszych przelew\xF3w nie uda\u0142o si\u0119 wczyta\u0107.",
    "activity.pendingTitle": "Czekaj\u0105 na potwierdzenie",
    "activity.pendingAccept": "Umowa gotowa do przyj\u0119cia",
    "tokens.add": "Dodaj",
    "tokens.placeholder": "0x\u2026 lub UQ\u2026",
    "tokens.added": "Token dodany.",
    "tokens.invalid": "Podaj kontrakt Sepolia albo adres jettona GRAM.",
    "tokens.native": "To moneta sieci. Jest ju\u017C na li\u015Bcie.",
    "tokens.hide": "Ukryj",
    "tokens.unhide": "Poka\u017C",
    "tokens.hidden": "Ukryte ({count})",
    "tokens.showListed": "Do listy",
    "incoming.title": "Otrzymano",
    "incoming.body": "{amount}",
    "home.last24h": "ostatnie 24 godziny",
    "home.receive": "Odbierz",
    "home.featureSoon": "Wkr\xF3tce",
    "home.more": "Wi\u0119cej",
    "home.myAssets": "Moje aktywa",
    "home.hideBalances": "Ukryj saldo",
    "home.showBalances": "Poka\u017C saldo",
    "home.showZero": "Poka\u017C zerowe salda",
    "home.hideZero": "Ukryj zerowe salda",
    "home.seeAll": "Wszystkie",
    "home.assetTabs": "Kategorie aktyw\xF3w",
    "home.tabCrypto": "Krypto",
    "home.tabNfts": "NFT",
    "home.tabOther": "Inne",
    "home.activity": "Aktywno\u015B\u0107",
    "home.noActivity": "Brak ostatniej aktywno\u015Bci",
    "home.scanQr": "Odbierz",
    "assets.backToWallet": "Wr\xF3\u0107 do portfela",
    "assets.empty": "Brak aktyw\xF3w",
    "activity.backToWallet": "Wr\xF3\u0107 do portfela",
    "accounts.title": "Konta",
    "accounts.lead": "Prze\u0142\u0105czaj portfele - wszystkie konta pozostaj\u0105 na tym urz\u0105dzeniu.",
    "accounts.listAria": "Twoje konta",
    "accounts.createNew": "Utw\xF3rz nowy portfel",
    "accounts.importExisting": "Importuj istniej\u0105cy",
    "accounts.createLead": "Dodaje nowe konto bez usuwania istniej\u0105cych.",
    "accounts.importLead": "Zaimportuj inn\u0105 recovery phrase jako osobne konto.",
    "accounts.empty": "Brak kont",
    "accounts.defaultName": "Konto",
    "accounts.importedName": "Zaimportowane",
    "accounts.switching": "Prze\u0142\u0105czanie na {name}\u2026",
    "accounts.switched": "{name} jest teraz aktywny",
    "wallet.noAccountSelected": "Nie wybrano konta",
    "wallet.network": "Sie\u0107",
    "wallet.lock": "Zablokuj portfel",
    "autoLock.title": "Jeste\u015B jeszcze tutaj?",
    "autoLock.body": "Naci\u015Bnij, aby zosta\u0107 bez has\u0142a.",
    "autoLock.stay": "Jestem tutaj",
    "autoLock.leaving": "Wyj\u015Bcie za {seconds} s",
    "wallet.rpcEndpoint": "RPC endpoint",
    "send.sendingAsset": "Wysy\u0142anie",
    "send.backToWallet": "Wr\xF3\u0107 do portfela",
    "send.backToAsset": "Wr\xF3\u0107 do aktywa",
    "asset.backToWallet": "Wr\xF3\u0107 do portfela",
    "asset.receive": "Odbierz",
    "asset.backToChart": "Wr\xF3\u0107 do wykresu",
    "asset.yourAddress": "Tw\xF3j adres",
    "asset.transactions": "Transakcje",
    "asset.noTransactions": "Brak transakcji",
    "asset.loading": "\u0141adowanie\u2026",
    "asset.chartRange": "Zakres wykresu",
    "asset.allTime": "Ca\u0142y",
    "asset.received": "Odebrano",
    "asset.sent": "Wys\u0142ano",
    "asset.self": "Do siebie",
    "send.heading": "Wy\u015Blij",
    "send.feePreview": "Podgl\u0105d fee",
    "send.feeFootnote": "Kursy gas i przeliczenie fiat to placeholdery, dop\xF3ki RPC nie udost\u0119pni szacunk\xF3w.",
    "send.hint": "Podpisz i wy\u015Blij transakcj\u0119 gateway (format Platarium Core).",
    "send.recipient": "Odbiorca",
    "send.amount": "Kwota (PLP)",
    "send.amountOf": "Kwota ({symbol})",
    "send.amountHint": "Wpisz PLP. Przed podpisem automatycznie do \u03BCPLP (1 PLP = 1 000 000 \u03BCPLP). Przyk\u0142ad: 0.001 PLP \u2192 1000 \u03BCPLP w sieci.",
    "send.networkFeeEth": "Op\u0142ata w ETH na Sepolia",
    "send.networkFeeGram": "Op\u0142ata w GRAM",
    "send.feeUpTo": "Do {fee}",
    "send.feeAbout": "Oko\u0142o {fee}",
    "send.feeExact": "{fee}",
    "send.feeLoading": "Szacujemy op\u0142at\u0119\u2026",
    "send.feePaid": "Zap\u0142acona op\u0142ata",
    "send.addressNew": "Nowy adres. Sprawd\u017A ka\u017Cdy znak przed podpisem.",
    "send.addressKnown": "Na ten adres ju\u017C wysy\u0142a\u0142e\u015B.",
    "send.addressOwn": "To tw\xF3j w\u0142asny adres.",
    "send.addressChecksum": "Suma kontrolna adresu si\u0119 nie zgadza.",
    "send.addressZero": "To adres zerowy.",
    "send.addressBounce": "Adres z bounce. Niewdro\u017Cony portfel ode\u015Ble przelew.",
    "send.addressMainnet": "Ten adres jest oznaczony jako mainnet.",
    "send.invalidPlp": "Podaj adres Platarium (Px\u2026).",
    "send.explorer": "Explorer",
    "send.openExplorer": "Otw\xF3rz w explorerze",
    "send.chainHint": "Podpis na tym urz\u0105dzeniu. Saldo zmieni si\u0119 po akceptacji przez sie\u0107.",
    "send.invalidEth": "Podaj adres Sepolia (0x\u2026).",
    "send.invalidGram": "Podaj adres GRAM.",
    "send.addressTestnet": "Ten adres jest oznaczony jako testnet.",
    "send.invalidAmount": "Podaj kwot\u0119 wi\u0119ksz\u0105 od zera.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "Aktywo",
    "send.assetPlaceholder": "PLP lub Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "Opcjonalny destination tag",
    "send.memoFootnote": "Obs\u0142ugiwane dla PLP i token\xF3w Platarium. Uwzgl\u0119dniane w writes transakcji.",
    "send.reviewSend": "Sprawd\u017A i wy\u015Blij",
    "send.continueToReview": "Dalej",
    "send.reviewTitle": "Podsumowanie",
    "send.reviewKicker": "Wysy\u0142asz",
    "send.confirmSend": "Potwierd\u017A i wy\u015Blij",
    "send.editTransfer": "Edytuj",
    "send.submitting": "Wysy\u0142anie\u2026",
    "send.submittingHint": "Zosta\u0144 na tym ekranie do ko\u0144ca podpisywania.",
    "send.successTitle": "Transakcja wys\u0142ana",
    "send.successSub": "Sie\u0107 przetwarza przelew.",
    "send.successConfirmed": "Przelew potwierdzony on-chain.",
    "send.failTitle": "Nie uda\u0142o si\u0119 wys\u0142a\u0107",
    "send.failSub": "\u015Arodki nie zosta\u0142y pobrane. Edytuj formularz i spr\xF3buj ponownie.",
    "send.done": "Gotowe",
    "send.tryAgain": "Spr\xF3buj ponownie",
    "send.showDetails": "Szczeg\xF3\u0142y transakcji",
    "send.hideDetails": "Ukryj szczeg\xF3\u0142y",
    "send.networkFee": "Op\u0142ata sieciowa",
    "send.txDetails": "Szczeg\xF3\u0142y transakcji",
    "send.from": "Od",
    "send.to": "Do",
    "send.status": "Status",
    "send.hash": "Hash",
    "send.rawResponse": "Surowa odpowied\u017A",
    "send.memoCopied": "Memo tag skopiowany do schowka",
    "send.statusSubmitted": "Wys\u0142ano",
    "send.statusConfirmed": "Potwierdzono",
    "send.statusFailed": "Niepowodzenie",
    "send.selectAccount": "Najpierw wybierz konto.",
    "send.recipientRequired": "Wymagany jest adres odbiorcy.",
    "send.invalidNonce": "Nieprawid\u0142owy nonce. Od\u015Bwie\u017C formularz wysy\u0142ki i spr\xF3buj ponownie.",
    "send.invalidFee": "Op\u0142ata musi wynosi\u0107 co najmniej 1 \u03BCPLP.",
    "send.insufficientFee": "Za ma\u0142o PLP na op\u0142at\u0119 sieciow\u0105 (wymagane {required} \u03BCPLP, dost\u0119pne {available} \u03BCPLP z salda).",
    "send.feeAvailable": "Op\u0142ata sieciowa jest pobierana z salda PLP (dost\u0119pne {amount} \u03BCPLP).",
    "settings.backToList": "Wr\xF3\u0107 do ustawie\u0144",
    "settings.screenTitle": "Kategorie ustawie\u0144",
    "settings.preferences": "Ustawienia",
    "settings.security": "Bezpiecze\u0144stwo",
    "settings.vaultEncryption": "Szyfrowanie vault",
    "settings.keyDerivation": "Pochodzenie kluczy",
    "settings.cloudSync": "Synchronizacja w chmurze",
    "settings.phishingScanner": "Skaner phishingu",
    "settings.notEnabled": "nie w\u0142\u0105czone",
    "settings.planned": "planowane",
    "settings.recoveryPhrase": "Recovery phrase",
    "settings.seedWarning": "Nigdy nie udost\u0119pniaj recovery phrase ani alphanumeric code osobom trzecim - w tym wsparciu, stronom i aplikacjom. Kto ma te sekrety - kontroluje Twoje \u015Brodki.",
    "settings.seedConfirmHint": "Potwierd\u017A PIN lub has\u0142o szyfrowania, aby wy\u015Bwietli\u0107 recovery phrase aktywnego konta.",
    "settings.seedUnlockedHint": "Portfel jest odblokowany. Naci\u015Bnij poni\u017Cej, aby wy\u015Bwietli\u0107 recovery phrase aktywnego konta.",
    "settings.seedRevealedWarning": "Nie udost\u0119pniaj tej recovery phrase nikomu. Kto ma te s\u0142owa - kontroluje tw\xF3j portfel.",
    "settings.seedRevealLoading": "Weryfikacja\u2026",
    "settings.authFailed": "Uwierzytelnianie nie powiod\u0142o si\u0119. Sprawd\u017A PIN lub has\u0142o.",
    "settings.pinOrPassword": "PIN lub has\u0142o",
    "settings.showSeed": "Poka\u017C recovery phrase",
    "settings.mnemonic": "Mnemonic",
    "settings.alphanumeric": "Alphanumeric",
    "settings.copyPhrase": "Kopiuj fraz\u0119",
    "settings.gramPhrase": "Fraza GRAM",
    "settings.gramPhraseHint": "Te 24 s\u0142owa s\u0105 dla portfela TON. Pochodz\u0105 z pozycji s\u0142\xF3w Platarium i s\u0105 inn\u0105 fraz\u0105.",
    "settings.copyGram": "Kopiuj fraz\u0119 GRAM",
    "settings.gramCopied": "Skopiowano fraz\u0119 GRAM",
    "settings.copyAlpha": "Kopiuj alphanumeric",
    "settings.hide": "Ukryj",
    "settings.phraseCopied": "Recovery phrase skopiowana",
    "settings.alphaCopied": "Alphanumeric code skopiowany",
    "settings.copyFailed": "Nie uda\u0142o si\u0119 skopiowa\u0107 - zaznacz i skopiuj r\u0119cznie",
    "settings.enterPassword": "Wprowad\u017A PIN lub has\u0142o.",
    "settings.walletLocked": "Portfel zablokowany - odblokuj PIN-em i spr\xF3buj ponownie.",
    "settings.selectAccount": "Wybierz konto na karcie Portfel.",
    "settings.language": "J\u0119zyk",
    "settings.languageLabel": "J\u0119zyk interfejsu",
    "settings.appearance": "Wygl\u0105d",
    "settings.theme": "Motyw",
    "settings.themeAria": "Motyw (tylko podgl\u0105d)",
    "settings.themeDark": "Ciemny",
    "settings.themeLight": "Jasny",
    "settings.themeContrast": "Kontrast",
    "settings.themeFootnote": "Pakiety motyw\xF3w pojawi\u0105 si\u0119 p\xF3\u017Aniej; obecnie dost\u0119pny jest tylko ciemny UI.",
    "settings.accounts": "Konta",
    "settings.accountsLead": "Tw\xF3rz, importuj lub usuwaj konta. Klucze pozostaj\u0105 na tym urz\u0105dzeniu (zaszyfrowane).",
    "settings.newWalletName": "Nazwa nowego portfela",
    "settings.seedIndex": "Seed index",
    "settings.createWallet": "Utw\xF3rz portfel",
    "settings.recoveryBackup": "Recovery phrase i backup",
    "settings.createBackupHint": "Utw\xF3rz nowy portfel powy\u017Cej, aby zobaczy\u0107 jednorazow\u0105 recovery phrase. Dla istniej\u0105cych kont: Bezpiecze\u0144stwo \u2192 Poka\u017C recovery phrase.",
    "settings.createBackupOnce": "Zapisz recovery phrase teraz. Jest wy\u015Bwietlana tylko raz po utworzeniu portfela w tej sesji. Fraza GRAM poni\u017Cej jest tym, co importuje portfel TON. To inne 24 s\u0142owa, wyprowadzone z pozycji tych s\u0142\xF3w.",
    "settings.createBackupAddress": "Adres",
    "settings.importWallet": "Importuj portfel",
    "settings.name": "Nazwa",
    "settings.mnemonic24": "Mnemonic (12, 15, 18, 21 lub 24 s\u0142owa)",
    "settings.mnemonicPlaceholder": "s\u0142owo s\u0142owo s\u0142owo \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 znak\xF3w",
    "settings.import": "Importuj",
    "settings.removeAccount": "Usu\u0144 wybrane konto",
    "settings.removeConfirm": "Usun\u0105\u0107 to konto z rozszerzenia? Twoja fraza pozostanie bezpieczna, je\u015Bli utworzy\u0142e\u015B backup.",
    "settings.network": "Sie\u0107",
    "settings.rpcUrl": "RPC Platarium",
    "settings.rpcSepolia": "Ethereum Sepolia",
    "settings.rpcTon": "GRAM",
    "settings.saveRpc": "Zapisz RPC",
    "settings.diagnostics": "Diagnostyka",
    "settings.fetchBalance": "Pobierz saldo",
    "settings.rpcStatus": "Status RPC",
    "settings.diagSelectAccount": "Najpierw wybierz konto.",
    "siteAuth.title": "Autoryzacja strony",
    "siteAuth.siteAddress": "Adres strony",
    "siteAuth.account": "Konto",
    "siteAuth.lead": "Zezwoli\u0107 tej stronie na logowanie do Platarium Messenger przez Tw\xF3j Platarium Multi Pass?",
    "siteAuth.deny": "Odm\xF3w",
    "siteAuth.allow": "Zezw\xF3l",
    "pin.delete": "Usu\u0144",
    "pin.ok": "OK",
    "settings.langEn": "English",
    "settings.langUk": "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    "settings.langRu": "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    "settings.langDe": "Deutsch",
    "settings.langPl": "Polski"
  };

  // src/i18n/messages.js
  var LOCALES = ["en", "uk", "ru", "de", "pl"];
  var DEFAULT_LOCALE = "en";
  var LANGUAGE_LABELS = {
    en: "English",
    uk: "\u0423\u043A\u0440\u0430\u0457\u043D\u0441\u044C\u043A\u0430",
    ru: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439",
    de: "Deutsch",
    pl: "Polski"
  };
  var messages = {
    en: en_default,
    uk: uk_default,
    ru: ru_default,
    de: de_default,
    pl: pl_default
  };

  // src/i18n/index.js
  var currentLocale = DEFAULT_LOCALE;
  function t(key, vars = {}) {
    let str = messages[currentLocale]?.[key] ?? messages[DEFAULT_LOCALE]?.[key] ?? key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replaceAll(`{${k}}`, String(v));
    }
    return str;
  }
  function getLocale() {
    return currentLocale;
  }
  function normalizeLocale(locale) {
    return LOCALES.includes(locale) ? locale : DEFAULT_LOCALE;
  }
  function setLocale(locale) {
    currentLocale = normalizeLocale(locale);
    if (typeof document !== "undefined") {
      document.documentElement.lang = currentLocale;
      applyI18n();
    }
  }
  function applyI18n(root = document) {
    if (!root) return;
    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (key) el.textContent = t(key);
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (key) el.placeholder = t(key);
    });
    root.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.title = t(key);
    });
    root.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", t(key));
    });
    const titleEl = root.querySelector("title[data-i18n]");
    if (titleEl) titleEl.textContent = t(titleEl.dataset.i18n);
  }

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

  // node_modules/qrcode-generator/dist/qrcode.mjs
  var qrcode = function(typeNumber, errorCorrectionLevel) {
    const PAD0 = 236;
    const PAD1 = 17;
    let _typeNumber = typeNumber;
    const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    let _modules = null;
    let _moduleCount = 0;
    let _dataCache = null;
    const _dataList = [];
    const _this = {};
    const makeImpl = function(test, maskPattern) {
      _moduleCount = _typeNumber * 4 + 17;
      _modules = (function(moduleCount) {
        const modules = new Array(moduleCount);
        for (let row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (let col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      })(_moduleCount);
      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);
      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }
      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }
      mapData(_dataCache, maskPattern);
    };
    const setupPositionProbePattern = function(row, col) {
      for (let r = -1; r <= 7; r += 1) {
        if (row + r <= -1 || _moduleCount <= row + r) continue;
        for (let c = -1; c <= 7; c += 1) {
          if (col + c <= -1 || _moduleCount <= col + c) continue;
          if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };
    const getBestMaskPattern = function() {
      let minLostPoint = 0;
      let pattern = 0;
      for (let i = 0; i < 8; i += 1) {
        makeImpl(true, i);
        const lostPoint = QRUtil.getLostPoint(_this);
        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }
      return pattern;
    };
    const setupTimingPattern = function() {
      for (let r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = r % 2 == 0;
      }
      for (let c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = c % 2 == 0;
      }
    };
    const setupPositionAdjustPattern = function() {
      const pos = QRUtil.getPatternPosition(_typeNumber);
      for (let i = 0; i < pos.length; i += 1) {
        for (let j = 0; j < pos.length; j += 1) {
          const row = pos[i];
          const col = pos[j];
          if (_modules[row][col] != null) {
            continue;
          }
          for (let r = -2; r <= 2; r += 1) {
            for (let c = -2; c <= 2; c += 1) {
              if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };
    const setupTypeNumber = function(test) {
      const bits = QRUtil.getBCHTypeNumber(_typeNumber);
      for (let i = 0; i < 18; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }
      for (let i = 0; i < 18; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };
    const setupTypeInfo = function(test, maskPattern) {
      const data = _errorCorrectionLevel << 3 | maskPattern;
      const bits = QRUtil.getBCHTypeInfo(data);
      for (let i = 0; i < 15; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }
      for (let i = 0; i < 15; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }
      _modules[_moduleCount - 8][8] = !test;
    };
    const mapData = function(data, maskPattern) {
      let inc = -1;
      let row = _moduleCount - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      const maskFunc = QRUtil.getMaskFunction(maskPattern);
      for (let col = _moduleCount - 1; col > 0; col -= 2) {
        if (col == 6) col -= 1;
        while (true) {
          for (let c = 0; c < 2; c += 1) {
            if (_modules[row][col - c] == null) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) == 1;
              }
              const mask = maskFunc(row, col - c);
              if (mask) {
                dark = !dark;
              }
              _modules[row][col - c] = dark;
              bitIndex -= 1;
              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };
    const createBytes = function(buffer, rsBlocks) {
      let offset = 0;
      let maxDcCount = 0;
      let maxEcCount = 0;
      const dcdata = new Array(rsBlocks.length);
      const ecdata = new Array(rsBlocks.length);
      for (let r = 0; r < rsBlocks.length; r += 1) {
        const dcCount = rsBlocks[r].dataCount;
        const ecCount = rsBlocks[r].totalCount - dcCount;
        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);
        dcdata[r] = new Array(dcCount);
        for (let i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;
        const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
        const modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (let i = 0; i < ecdata[r].length; i += 1) {
          const modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
        }
      }
      let totalCodeCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }
      const data = new Array(totalCodeCount);
      let index = 0;
      for (let i = 0; i < maxDcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }
      for (let i = 0; i < maxEcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }
      return data;
    };
    const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
      const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
      const buffer = qrBitBuffer();
      for (let i = 0; i < dataList.length; i += 1) {
        const data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
        data.write(buffer);
      }
      let totalDataCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }
      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }
      while (true) {
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }
      return createBytes(buffer, rsBlocks);
    };
    _this.addData = function(data, mode) {
      mode = mode || "Byte";
      let newData = null;
      switch (mode) {
        case "Numeric":
          newData = qrNumber(data);
          break;
        case "Alphanumeric":
          newData = qrAlphaNum(data);
          break;
        case "Byte":
          newData = qr8BitByte(data);
          break;
        case "Kanji":
          newData = qrKanji(data);
          break;
        default:
          throw "mode:" + mode;
      }
      _dataList.push(newData);
      _dataCache = null;
    };
    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + "," + col;
      }
      return _modules[row][col];
    };
    _this.getModuleCount = function() {
      return _moduleCount;
    };
    _this.make = function() {
      if (_typeNumber < 1) {
        let typeNumber2 = 1;
        for (; typeNumber2 < 40; typeNumber2++) {
          const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
          const buffer = qrBitBuffer();
          for (let i = 0; i < _dataList.length; i++) {
            const data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          let totalDataCount = 0;
          for (let i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }
          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }
        _typeNumber = typeNumber2;
      }
      makeImpl(false, getBestMaskPattern());
    };
    _this.createTableTag = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      let qrHtml = "";
      qrHtml += '<table style="';
      qrHtml += " border-width: 0px; border-style: none;";
      qrHtml += " border-collapse: collapse;";
      qrHtml += " padding: 0px; margin: " + margin + "px;";
      qrHtml += '">';
      qrHtml += "<tbody>";
      for (let r = 0; r < _this.getModuleCount(); r += 1) {
        qrHtml += "<tr>";
        for (let c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: 0px;";
          qrHtml += " width: " + cellSize + "px;";
          qrHtml += " height: " + cellSize + "px;";
          qrHtml += " background-color: ";
          qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
          qrHtml += ";";
          qrHtml += '"/>';
        }
        qrHtml += "</tr>";
      }
      qrHtml += "</tbody>";
      qrHtml += "</table>";
      return qrHtml;
    };
    _this.createSvgTag = function(cellSize, margin, alt, title) {
      let opts = {};
      if (typeof arguments[0] == "object") {
        opts = arguments[0];
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      alt = typeof alt === "string" ? { text: alt } : alt || {};
      alt.text = alt.text || null;
      alt.id = alt.text ? alt.id || "qrcode-description" : null;
      title = typeof title === "string" ? { text: title } : title || {};
      title.text = title.text || null;
      title.id = title.text ? title.id || "qrcode-title" : null;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let c, mc, r, mr, qrSvg = "", rect;
      rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
      qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
      qrSvg += ">";
      qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
      qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';
      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c)) {
            mc = c * cellSize + margin;
            qrSvg += "M" + mc + "," + mr + rect;
          }
        }
      }
      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += "</svg>";
      return qrSvg;
    };
    _this.createDataURL = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          const c = Math.floor((x - min) / cellSize);
          const r = Math.floor((y - min) / cellSize);
          return _this.isDark(r, c) ? 0 : 1;
        } else {
          return 1;
        }
      });
    };
    _this.createImgTag = function(cellSize, margin, alt) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let img = "";
      img += "<img";
      img += ' src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += ' width="';
      img += size;
      img += '"';
      img += ' height="';
      img += size;
      img += '"';
      if (alt) {
        img += ' alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += "/>";
      return img;
    };
    const escapeXml = function(s) {
      let escaped = "";
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charAt(i);
        switch (c) {
          case "<":
            escaped += "&lt;";
            break;
          case ">":
            escaped += "&gt;";
            break;
          case "&":
            escaped += "&amp;";
            break;
          case '"':
            escaped += "&quot;";
            break;
          default:
            escaped += c;
            break;
        }
      }
      return escaped;
    };
    const _createHalfASCII = function(margin) {
      const cellSize = 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r1, r2, p;
      const blocks = {
        "\u2588\u2588": "\u2588",
        "\u2588 ": "\u2580",
        " \u2588": "\u2584",
        "  ": " "
      };
      const blocksLastLineNoMargin = {
        "\u2588\u2588": "\u2580",
        "\u2588 ": "\u2580",
        " \u2588": " ",
        "  ": " "
      };
      let ascii = "";
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = "\u2588";
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = " ";
          }
          if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += " ";
          } else {
            p += "\u2588";
          }
          ascii += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
        }
        ascii += "\n";
      }
      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size + 1).join("\u2580");
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;
      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }
      cellSize -= 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r, p;
      const white = Array(cellSize + 1).join("\u2588\u2588");
      const black = Array(cellSize + 1).join("  ");
      let ascii = "";
      let line = "";
      for (y = 0; y < size; y += 1) {
        r = Math.floor((y - min) / cellSize);
        line = "";
        for (x = 0; x < size; x += 1) {
          p = 1;
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }
          line += p ? white : black;
        }
        for (r = 0; r < cellSize; r += 1) {
          ascii += line + "\n";
        }
      }
      return ascii.substring(0, ascii.length - 1);
    };
    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      const length = _this.getModuleCount();
      for (let row = 0; row < length; row++) {
        for (let col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? "black" : "white";
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    };
    return _this;
  };
  qrcode.stringToBytes = function(s) {
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      bytes.push(c & 255);
    }
    return bytes;
  };
  qrcode.createStringToBytes = function(unicodeData, numChars) {
    const unicodeMap = (function() {
      const bin = base64DecodeInputStream(unicodeData);
      const read = function() {
        const b = bin.read();
        if (b == -1) throw "eof";
        return b;
      };
      let count = 0;
      const unicodeMap2 = {};
      while (true) {
        const b0 = bin.read();
        if (b0 == -1) break;
        const b1 = read();
        const b2 = read();
        const b3 = read();
        const k = String.fromCharCode(b0 << 8 | b1);
        const v = b2 << 8 | b3;
        unicodeMap2[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + " != " + numChars;
      }
      return unicodeMap2;
    })();
    const unknownChar = "?".charCodeAt(0);
    return function(s) {
      const bytes = [];
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          const b = unicodeMap[s.charAt(i)];
          if (typeof b == "number") {
            if ((b & 255) == b) {
              bytes.push(b);
            } else {
              bytes.push(b >>> 8);
              bytes.push(b & 255);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };
  var QRMode = {
    MODE_NUMBER: 1 << 0,
    MODE_ALPHA_NUM: 1 << 1,
    MODE_8BIT_BYTE: 1 << 2,
    MODE_KANJI: 1 << 3
  };
  var QRErrorCorrectionLevel = {
    L: 1,
    M: 0,
    Q: 3,
    H: 2
  };
  var QRMaskPattern = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  };
  var QRUtil = (function() {
    const PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    const _this = {};
    const getBCHDigit = function(data) {
      let digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };
    _this.getBCHTypeInfo = function(data) {
      let d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
      }
      return (data << 10 | d) ^ G15_MASK;
    };
    _this.getBCHTypeNumber = function(data) {
      let d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
      }
      return data << 12 | d;
    };
    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };
    _this.getMaskFunction = function(maskPattern) {
      switch (maskPattern) {
        case QRMaskPattern.PATTERN000:
          return function(i, j) {
            return (i + j) % 2 == 0;
          };
        case QRMaskPattern.PATTERN001:
          return function(i, j) {
            return i % 2 == 0;
          };
        case QRMaskPattern.PATTERN010:
          return function(i, j) {
            return j % 3 == 0;
          };
        case QRMaskPattern.PATTERN011:
          return function(i, j) {
            return (i + j) % 3 == 0;
          };
        case QRMaskPattern.PATTERN100:
          return function(i, j) {
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
          };
        case QRMaskPattern.PATTERN101:
          return function(i, j) {
            return i * j % 2 + i * j % 3 == 0;
          };
        case QRMaskPattern.PATTERN110:
          return function(i, j) {
            return (i * j % 2 + i * j % 3) % 2 == 0;
          };
        case QRMaskPattern.PATTERN111:
          return function(i, j) {
            return (i * j % 3 + (i + j) % 2) % 2 == 0;
          };
        default:
          throw "bad maskPattern:" + maskPattern;
      }
    };
    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      let a = qrPolynomial([1], 0);
      for (let i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
      }
      return a;
    };
    _this.getLengthInBits = function(mode, type) {
      if (1 <= type && type < 10) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 10;
          case QRMode.MODE_ALPHA_NUM:
            return 9;
          case QRMode.MODE_8BIT_BYTE:
            return 8;
          case QRMode.MODE_KANJI:
            return 8;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 27) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 12;
          case QRMode.MODE_ALPHA_NUM:
            return 11;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 10;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 41) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 14;
          case QRMode.MODE_ALPHA_NUM:
            return 13;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 12;
          default:
            throw "mode:" + mode;
        }
      } else {
        throw "type:" + type;
      }
    };
    _this.getLostPoint = function(qrcode2) {
      const moduleCount = qrcode2.getModuleCount();
      let lostPoint = 0;
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          let sameCount = 0;
          const dark = qrcode2.isDark(row, col);
          for (let r = -1; r <= 1; r += 1) {
            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }
            for (let c = -1; c <= 1; c += 1) {
              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }
              if (r == 0 && c == 0) {
                continue;
              }
              if (dark == qrcode2.isDark(row + r, col + c)) {
                sameCount += 1;
              }
            }
          }
          if (sameCount > 5) {
            lostPoint += 3 + sameCount - 5;
          }
        }
      }
      ;
      for (let row = 0; row < moduleCount - 1; row += 1) {
        for (let col = 0; col < moduleCount - 1; col += 1) {
          let count = 0;
          if (qrcode2.isDark(row, col)) count += 1;
          if (qrcode2.isDark(row + 1, col)) count += 1;
          if (qrcode2.isDark(row, col + 1)) count += 1;
          if (qrcode2.isDark(row + 1, col + 1)) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
            lostPoint += 40;
          }
        }
      }
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
            lostPoint += 40;
          }
        }
      }
      let darkCount = 0;
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount; row += 1) {
          if (qrcode2.isDark(row, col)) {
            darkCount += 1;
          }
        }
      }
      const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;
      return lostPoint;
    };
    return _this;
  })();
  var QRMath = (function() {
    const EXP_TABLE = new Array(256);
    const LOG_TABLE = new Array(256);
    for (let i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (let i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
    }
    for (let i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i]] = i;
    }
    const _this = {};
    _this.glog = function(n) {
      if (n < 1) {
        throw "glog(" + n + ")";
      }
      return LOG_TABLE[n];
    };
    _this.gexp = function(n) {
      while (n < 0) {
        n += 255;
      }
      while (n >= 256) {
        n -= 255;
      }
      return EXP_TABLE[n];
    };
    return _this;
  })();
  var qrPolynomial = function(num, shift) {
    if (typeof num.length == "undefined") {
      throw num.length + "/" + shift;
    }
    const _num = (function() {
      let offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      const _num2 = new Array(num.length - offset + shift);
      for (let i = 0; i < num.length - offset; i += 1) {
        _num2[i] = num[i + offset];
      }
      return _num2;
    })();
    const _this = {};
    _this.getAt = function(index) {
      return _num[index];
    };
    _this.getLength = function() {
      return _num.length;
    };
    _this.multiply = function(e) {
      const num2 = new Array(_this.getLength() + e.getLength() - 1);
      for (let i = 0; i < _this.getLength(); i += 1) {
        for (let j = 0; j < e.getLength(); j += 1) {
          num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
        }
      }
      return qrPolynomial(num2, 0);
    };
    _this.mod = function(e) {
      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }
      const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
      const num2 = new Array(_this.getLength());
      for (let i = 0; i < _this.getLength(); i += 1) {
        num2[i] = _this.getAt(i);
      }
      for (let i = 0; i < e.getLength(); i += 1) {
        num2[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
      }
      return qrPolynomial(num2, 0).mod(e);
    };
    return _this;
  };
  var QRRSBlock = (function() {
    const RS_BLOCK_TABLE = [
      // L
      // M
      // Q
      // H
      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];
    const qrRSBlock = function(totalCount, dataCount) {
      const _this2 = {};
      _this2.totalCount = totalCount;
      _this2.dataCount = dataCount;
      return _this2;
    };
    const _this = {};
    const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case QRErrorCorrectionLevel.L:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectionLevel.M:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectionLevel.Q:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectionLevel.H:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
      const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
      if (typeof rsBlock == "undefined") {
        throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
      }
      const length = rsBlock.length / 3;
      const list = [];
      for (let i = 0; i < length; i += 1) {
        const count = rsBlock[i * 3 + 0];
        const totalCount = rsBlock[i * 3 + 1];
        const dataCount = rsBlock[i * 3 + 2];
        for (let j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount));
        }
      }
      return list;
    };
    return _this;
  })();
  var qrBitBuffer = function() {
    const _buffer = [];
    let _length = 0;
    const _this = {};
    _this.getBuffer = function() {
      return _buffer;
    };
    _this.getAt = function(index) {
      const bufIndex = Math.floor(index / 8);
      return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
    };
    _this.put = function(num, length) {
      for (let i = 0; i < length; i += 1) {
        _this.putBit((num >>> length - i - 1 & 1) == 1);
      }
    };
    _this.getLengthInBits = function() {
      return _length;
    };
    _this.putBit = function(bit) {
      const bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }
      if (bit) {
        _buffer[bufIndex] |= 128 >>> _length % 8;
      }
      _length += 1;
    };
    return _this;
  };
  var qrNumber = function(data) {
    const _mode = QRMode.MODE_NUMBER;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const data2 = _data;
      let i = 0;
      while (i + 2 < data2.length) {
        buffer.put(strToNum(data2.substring(i, i + 3)), 10);
        i += 3;
      }
      if (i < data2.length) {
        if (data2.length - i == 1) {
          buffer.put(strToNum(data2.substring(i, i + 1)), 4);
        } else if (data2.length - i == 2) {
          buffer.put(strToNum(data2.substring(i, i + 2)), 7);
        }
      }
    };
    const strToNum = function(s) {
      let num = 0;
      for (let i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i));
      }
      return num;
    };
    const chatToNum = function(c) {
      if ("0" <= c && c <= "9") {
        return c.charCodeAt(0) - "0".charCodeAt(0);
      }
      throw "illegal char :" + c;
    };
    return _this;
  };
  var qrAlphaNum = function(data) {
    const _mode = QRMode.MODE_ALPHA_NUM;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const s = _data;
      let i = 0;
      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
          11
        );
        i += 2;
      }
      if (i < s.length) {
        buffer.put(getCode(s.charAt(i)), 6);
      }
    };
    const getCode = function(c) {
      if ("0" <= c && c <= "9") {
        return c.charCodeAt(0) - "0".charCodeAt(0);
      } else if ("A" <= c && c <= "Z") {
        return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
      } else {
        switch (c) {
          case " ":
            return 36;
          case "$":
            return 37;
          case "%":
            return 38;
          case "*":
            return 39;
          case "+":
            return 40;
          case "-":
            return 41;
          case ".":
            return 42;
          case "/":
            return 43;
          case ":":
            return 44;
          default:
            throw "illegal char :" + c;
        }
      }
    };
    return _this;
  };
  var qr8BitByte = function(data) {
    const _mode = QRMode.MODE_8BIT_BYTE;
    const _data = data;
    const _bytes = qrcode.stringToBytes(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _bytes.length;
    };
    _this.write = function(buffer) {
      for (let i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };
    return _this;
  };
  var qrKanji = function(data) {
    const _mode = QRMode.MODE_KANJI;
    const _data = data;
    const stringToBytes2 = qrcode.stringToBytes;
    !(function(c, code) {
      const test = stringToBytes2(c);
      if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
        throw "sjis not supported.";
      }
    })("\u53CB", 38726);
    const _bytes = stringToBytes2(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };
    _this.write = function(buffer) {
      const data2 = _bytes;
      let i = 0;
      while (i + 1 < data2.length) {
        let c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
        if (33088 <= c && c <= 40956) {
          c -= 33088;
        } else if (57408 <= c && c <= 60351) {
          c -= 49472;
        } else {
          throw "illegal char at " + (i + 1) + "/" + c;
        }
        c = (c >>> 8 & 255) * 192 + (c & 255);
        buffer.put(c, 13);
        i += 2;
      }
      if (i < data2.length) {
        throw "illegal char at " + (i + 1);
      }
    };
    return _this;
  };
  var byteArrayOutputStream = function() {
    const _bytes = [];
    const _this = {};
    _this.writeByte = function(b) {
      _bytes.push(b & 255);
    };
    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };
    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (let i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };
    _this.writeString = function(s) {
      for (let i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i));
      }
    };
    _this.toByteArray = function() {
      return _bytes;
    };
    _this.toString = function() {
      let s = "";
      s += "[";
      for (let i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ",";
        }
        s += _bytes[i];
      }
      s += "]";
      return s;
    };
    return _this;
  };
  var base64EncodeOutputStream = function() {
    let _buffer = 0;
    let _buflen = 0;
    let _length = 0;
    let _base64 = "";
    const _this = {};
    const writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 63));
    };
    const encode = function(n) {
      if (n < 0) {
        throw "n:" + n;
      } else if (n < 26) {
        return 65 + n;
      } else if (n < 52) {
        return 97 + (n - 26);
      } else if (n < 62) {
        return 48 + (n - 52);
      } else if (n == 62) {
        return 43;
      } else if (n == 63) {
        return 47;
      } else {
        throw "n:" + n;
      }
    };
    _this.writeByte = function(n) {
      _buffer = _buffer << 8 | n & 255;
      _buflen += 8;
      _length += 1;
      while (_buflen >= 6) {
        writeEncoded(_buffer >>> _buflen - 6);
        _buflen -= 6;
      }
    };
    _this.flush = function() {
      if (_buflen > 0) {
        writeEncoded(_buffer << 6 - _buflen);
        _buffer = 0;
        _buflen = 0;
      }
      if (_length % 3 != 0) {
        const padlen = 3 - _length % 3;
        for (let i = 0; i < padlen; i += 1) {
          _base64 += "=";
        }
      }
    };
    _this.toString = function() {
      return _base64;
    };
    return _this;
  };
  var base64DecodeInputStream = function(str) {
    const _str = str;
    let _pos = 0;
    let _buffer = 0;
    let _buflen = 0;
    const _this = {};
    _this.read = function() {
      while (_buflen < 8) {
        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw "unexpected end of file./" + _buflen;
        }
        const c = _str.charAt(_pos);
        _pos += 1;
        if (c == "=") {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/)) {
          continue;
        }
        _buffer = _buffer << 6 | decode(c.charCodeAt(0));
        _buflen += 6;
      }
      const n = _buffer >>> _buflen - 8 & 255;
      _buflen -= 8;
      return n;
    };
    const decode = function(c) {
      if (65 <= c && c <= 90) {
        return c - 65;
      } else if (97 <= c && c <= 122) {
        return c - 97 + 26;
      } else if (48 <= c && c <= 57) {
        return c - 48 + 52;
      } else if (c == 43) {
        return 62;
      } else if (c == 47) {
        return 63;
      } else {
        throw "c:" + c;
      }
    };
    return _this;
  };
  var gifImage = function(width, height) {
    const _width = width;
    const _height = height;
    const _data = new Array(width * height);
    const _this = {};
    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };
    _this.write = function(out) {
      out.writeString("GIF87a");
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(128);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(255);
      out.writeByte(255);
      out.writeByte(255);
      out.writeString(",");
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);
      const lzwMinCodeSize = 2;
      const raster = getLZWRaster(lzwMinCodeSize);
      out.writeByte(lzwMinCodeSize);
      let offset = 0;
      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }
      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0);
      out.writeString(";");
    };
    const bitOutputStream = function(out) {
      const _out = out;
      let _bitLength = 0;
      let _bitBuffer = 0;
      const _this2 = {};
      _this2.write = function(data, length) {
        if (data >>> length != 0) {
          throw "length over";
        }
        while (_bitLength + length >= 8) {
          _out.writeByte(255 & (data << _bitLength | _bitBuffer));
          length -= 8 - _bitLength;
          data >>>= 8 - _bitLength;
          _bitBuffer = 0;
          _bitLength = 0;
        }
        _bitBuffer = data << _bitLength | _bitBuffer;
        _bitLength = _bitLength + length;
      };
      _this2.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };
      return _this2;
    };
    const getLZWRaster = function(lzwMinCodeSize) {
      const clearCode = 1 << lzwMinCodeSize;
      const endCode = (1 << lzwMinCodeSize) + 1;
      let bitLength = lzwMinCodeSize + 1;
      const table = lzwTable();
      for (let i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i));
      }
      table.add(String.fromCharCode(clearCode));
      table.add(String.fromCharCode(endCode));
      const byteOut = byteArrayOutputStream();
      const bitOut = bitOutputStream(byteOut);
      bitOut.write(clearCode, bitLength);
      let dataIndex = 0;
      let s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      while (dataIndex < _data.length) {
        const c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;
        if (table.contains(s + c)) {
          s = s + c;
        } else {
          bitOut.write(table.indexOf(s), bitLength);
          if (table.size() < 4095) {
            if (table.size() == 1 << bitLength) {
              bitLength += 1;
            }
            table.add(s + c);
          }
          s = c;
        }
      }
      bitOut.write(table.indexOf(s), bitLength);
      bitOut.write(endCode, bitLength);
      bitOut.flush();
      return byteOut.toByteArray();
    };
    const lzwTable = function() {
      const _map = {};
      let _size = 0;
      const _this2 = {};
      _this2.add = function(key) {
        if (_this2.contains(key)) {
          throw "dup key:" + key;
        }
        _map[key] = _size;
        _size += 1;
      };
      _this2.size = function() {
        return _size;
      };
      _this2.indexOf = function(key) {
        return _map[key];
      };
      _this2.contains = function(key) {
        return typeof _map[key] != "undefined";
      };
      return _this2;
    };
    return _this;
  };
  var createDataURL = function(width, height, getPixel) {
    const gif = gifImage(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y));
      }
    }
    const b = byteArrayOutputStream();
    gif.write(b);
    const base64 = base64EncodeOutputStream();
    const bytes = b.toByteArray();
    for (let i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();
    return "data:image/gif;base64," + base64;
  };
  var qrcode_default = qrcode;
  var stringToBytes = qrcode.stringToBytes;

  // src/popup/qr.js
  function drawQrToCanvas(canvas, text, { margin = 10, dark = "#09090b", light = "#fafafa", size = 148 } = {}) {
    if (!canvas || !text) return;
    const qr = qrcode_default(0, "M");
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const inner = size - margin * 2;
    const cell = Math.max(1, Math.floor(inner / count));
    const qrSide = count * cell;
    const offset = Math.floor((size - qrSide) / 2);
    canvas.width = size;
    canvas.height = size;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = dark;
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
        }
      }
    }
  }

  // src/lib/units.js
  var MICRO_PLP_PER_PLP = 1e6;
  function parseNumeric(value) {
    if (typeof value === "number") return value;
    if (typeof value === "bigint") return Number(value);
    const n = parseFloat(String(value ?? "").replace(/,/g, "").trim());
    return Number.isFinite(n) ? n : NaN;
  }
  function uplpToPlp(uplp) {
    const n = parseNumeric(uplp);
    if (!Number.isFinite(n)) return NaN;
    return n / MICRO_PLP_PER_PLP;
  }
  function plpToUplp(plp) {
    const n = parseNumeric(plp);
    if (!Number.isFinite(n) || n <= 0) {
      throw new Error("amount must be a positive PLP number");
    }
    const uplp = Math.round(n * MICRO_PLP_PER_PLP);
    if (uplp < 1) {
      throw new Error(`amount ${n} PLP rounds to 0 \u03BCPLP`);
    }
    return uplp;
  }
  function formatUplpAsPlp(uplp, maxFractionDigits = 8) {
    const plp = uplpToPlp(uplp);
    if (!Number.isFinite(plp)) return String(uplp ?? "0");
    if (plp === 0) return "0";
    const abs = Math.abs(plp);
    let digits = maxFractionDigits;
    if (abs >= 1) digits = Math.min(maxFractionDigits, 6);
    if (abs >= 1e3) digits = Math.min(digits, 4);
    let s = plp.toLocaleString(void 0, {
      maximumFractionDigits: digits,
      minimumFractionDigits: 0
    });
    if (s.includes(".")) {
      s = s.replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "");
    }
    return s;
  }

  // src/popup/asset-page.js
  var ZERO_BALANCE = "0";
  function tsMs(tx) {
    const t3 = tx?.timestamp ?? 0;
    if (!t3) return 0;
    return t3 > 1e12 ? t3 : t3 * 1e3;
  }
  function canonicalAssetSymbol(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (s.toLowerCase() === "native" || s.toUpperCase() === "PLP") return "PLP";
    if (s.toLowerCase().startsWith("token:")) return s.slice(6).toUpperCase();
    return s.toUpperCase();
  }
  function txAssetSymbol(tx) {
    const fromAsset = canonicalAssetSymbol(tx?.asset);
    if (fromAsset) return fromAsset;
    const fromType = canonicalAssetSymbol(tx?.assetType);
    return fromType || "PLP";
  }
  function sameAccount(left, right) {
    const a = String(left || "").trim();
    const b = String(right || "").trim();
    if (!a || !b) return false;
    if (a.startsWith("0x") || b.startsWith("0x")) return a.toLowerCase() === b.toLowerCase();
    return a === b;
  }
  function txNetForAddress(tx, address, asset) {
    if (txAssetSymbol(tx) !== asset) return 0;
    const amt = parseFloat(String(tx.value ?? 0).replace(/,/g, "")) || 0;
    if (sameAccount(tx.from, address) && sameAccount(tx.to, address)) return 0;
    if (sameAccount(tx.to, address)) return amt;
    if (sameAccount(tx.from, address)) return -amt;
    return 0;
  }
  function chartParties(address, direction) {
    if (direction === "in") return { from: "", to: address };
    if (direction === "out") return { from: address, to: "" };
    return { from: address, to: address };
  }
  function startOfLocalDay(ms) {
    const day = new Date(ms);
    day.setHours(0, 0, 0, 0);
    return day.getTime();
  }
  function addLocalDays(ms, days) {
    const day = new Date(ms);
    day.setDate(day.getDate() + days);
    day.setHours(0, 0, 0, 0);
    return day.getTime();
  }
  function chainChartSeries(data, selectedAsset) {
    const kind = data?.assetKind;
    const chain2 = selectedAsset === "ETH" || selectedAsset === "GRAM" || kind === "token" || kind === "jetton";
    if (!chain2) return null;
    const asset = selectedAsset === "ETH" || selectedAsset === "GRAM" ? selectedAsset : data.assetSymbol || selectedAsset;
    const owner = data.address || "owner";
    const rows = (data.chainRows || []).filter((row) => {
      if (row.status === "failed") return false;
      if (selectedAsset === "ETH") return row.kind === "eth" || row.unit === "ETH";
      if (selectedAsset === "GRAM") return row.kind !== "jetton" && (row.unit === "GRAM" || row.unit === "TON");
      return row.unit === asset;
    });
    return {
      asset,
      balance: data.displayBalance ?? data.balance,
      amountMode: "human",
      address: owner,
      txs: rows.map((row) => ({
        asset,
        value: row.display,
        timestamp: row.timestamp,
        ...chartParties(owner, row.direction)
      }))
    };
  }
  function txDirection(address, tx) {
    const norm = address.trim();
    const from = tx.from?.trim();
    const to = tx.to?.trim();
    if (from === norm && to === norm) return "self";
    if (to === norm) return "in";
    if (from === norm) return "out";
    return "out";
  }
  function shortHash(hash) {
    const h = String(hash || "").trim();
    if (h.length <= 14) return h;
    return `${h.slice(0, 8)}\u2026${h.slice(-6)}`;
  }
  function formatTxAge(timestamp, t3) {
    if (!timestamp) return "-";
    const ts = timestamp > 1e12 ? timestamp : timestamp * 1e3;
    const diff = Math.max(0, Date.now() - ts);
    const sec = Math.floor(diff / 1e3);
    if (sec < 60) return `${sec}s`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min}m`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr}h`;
    const days = Math.floor(hr / 24);
    if (days < 7) return `${days}d`;
    return new Date(ts).toLocaleDateString();
  }
  function formatChartDayLabel(ms, locale) {
    return new Date(ms).toLocaleDateString(locale || void 0, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }
  function formatChartAmount(n, amountMode) {
    if (amountMode === "human") {
      const value = Number(n);
      if (!Number.isFinite(value) || value === 0) return "0";
      const abs = Math.abs(value);
      const digits = abs >= 1e3 ? 2 : abs >= 1 ? 4 : 6;
      return value.toLocaleString("en-US", { maximumFractionDigits: digits });
    }
    return formatUplpAsPlp(n, 8);
  }
  function buildChartPoints(balance, txs, address, asset, rangeKey, locale) {
    const endDay = startOfLocalDay(Date.now());
    const current = parseFloat(String(balance).replace(/,/g, "")) || 0;
    let bucketCount;
    let startMs;
    if (rangeKey === "7d") {
      bucketCount = 7;
      startMs = addLocalDays(endDay, -(bucketCount - 1));
    } else if (rangeKey === "28d") {
      bucketCount = 28;
      startMs = addLocalDays(endDay, -(bucketCount - 1));
    } else {
      const assetTxs = txs.filter((tx) => txAssetSymbol(tx) === asset && tsMs(tx) > 0);
      const oldest = assetTxs.length ? startOfLocalDay(Math.min(...assetTxs.map(tsMs))) : addLocalDays(endDay, -6);
      bucketCount = Math.min(60, Math.max(7, Math.round((endDay - oldest) / 864e5) + 1));
      startMs = addLocalDays(endDay, -(bucketCount - 1));
    }
    const netAfterStart = txs.filter((tx) => txAssetSymbol(tx) === asset && tsMs(tx) >= startMs).reduce((sum, tx) => sum + txNetForAddress(tx, address, asset), 0);
    let running = current - netAfterStart;
    const points = [];
    for (let i = 0; i < bucketCount; i++) {
      const dayStart = addLocalDays(startMs, i);
      const dayEnd = addLocalDays(dayStart, 1);
      let dayIn = 0;
      let dayOut = 0;
      for (const tx of txs) {
        const t3 = tsMs(tx);
        if (txAssetSymbol(tx) !== asset) continue;
        if (t3 >= dayStart && t3 < dayEnd) {
          const net = txNetForAddress(tx, address, asset);
          running += net;
          if (net > 0) dayIn += net;
          else if (net < 0) dayOut += Math.abs(net);
        }
      }
      points.push({
        t: dayStart,
        v: Math.max(0, running),
        incoming: dayIn,
        outgoing: dayOut,
        label: formatChartDayLabel(dayStart, locale)
      });
    }
    if (points.length) points[points.length - 1].v = current;
    if (!points.length) {
      points.push({
        t: endDay,
        v: current,
        incoming: 0,
        outgoing: 0,
        label: formatChartDayLabel(endDay, locale)
      });
    }
    return points;
  }
  function buildTooltipHtml(point, asset, amountMode) {
    const inAmt = formatChartAmount(point.incoming, amountMode);
    const outAmt = formatChartAmount(point.outgoing, amountMode);
    return `
    <span class="asset-chart-tooltip-day">${point.label}</span>
    <span class="asset-chart-tooltip-row asset-chart-tooltip-row--in">+${inAmt} ${asset}</span>
    <span class="asset-chart-tooltip-row asset-chart-tooltip-row--out">\u2212${outAmt} ${asset}</span>
  `;
  }
  function hideChartTooltip(tooltipEl) {
    if (!tooltipEl) return;
    tooltipEl.classList.add("hidden");
    tooltipEl.setAttribute("aria-hidden", "true");
    tooltipEl.style.left = "";
    tooltipEl.style.transform = "";
    tooltipEl.style.visibility = "";
  }
  function positionChartTooltip(tooltipEl, zone, container) {
    if (!tooltipEl || !zone || !container) return;
    const pad = 10;
    const zoneRect = zone.getBoundingClientRect();
    const boxRect = container.getBoundingClientRect();
    let centerX = zoneRect.left - boxRect.left + zoneRect.width / 2;
    tooltipEl.style.visibility = "hidden";
    const tipWidth = tooltipEl.offsetWidth;
    const half = tipWidth / 2;
    centerX = Math.max(pad + half, Math.min(centerX, boxRect.width - pad - half));
    tooltipEl.style.left = `${Math.round(centerX)}px`;
    tooltipEl.style.transform = "translateX(-50%)";
    tooltipEl.style.visibility = "";
  }
  function syncTooltipMinWidth(tooltipEl, points, asset, amountMode) {
    if (!tooltipEl || !points.length) return;
    let maxW = 0;
    const wasHidden = tooltipEl.classList.contains("hidden");
    tooltipEl.classList.remove("hidden");
    tooltipEl.setAttribute("aria-hidden", "false");
    tooltipEl.style.visibility = "hidden";
    tooltipEl.style.left = "0";
    tooltipEl.style.transform = "none";
    for (const point of points) {
      tooltipEl.innerHTML = buildTooltipHtml(point, asset, amountMode);
      maxW = Math.max(maxW, tooltipEl.offsetWidth);
    }
    tooltipEl.style.minWidth = `${maxW}px`;
    tooltipEl.style.visibility = "";
    tooltipEl.innerHTML = "";
    if (wasHidden) {
      tooltipEl.classList.add("hidden");
      tooltipEl.setAttribute("aria-hidden", "true");
    }
  }
  function showChartTooltip(tooltipEl, point, asset, zone, container, amountMode) {
    if (!tooltipEl || !point) return;
    tooltipEl.innerHTML = buildTooltipHtml(point, asset, amountMode);
    tooltipEl.classList.remove("hidden");
    tooltipEl.setAttribute("aria-hidden", "false");
    positionChartTooltip(tooltipEl, zone, container);
  }
  function renderBalanceChart(svg, points, opts = {}) {
    if (!svg) return;
    const { asset = "PLP", tooltipEl, hitsEl, amountMode = "uplp" } = opts;
    const width = 320;
    const height = 120;
    const padX = 4;
    const padY = 8;
    const innerW = width - padX * 2;
    const innerH = height - padY * 2;
    const values = points.map((p) => p.v);
    const minV = Math.min(...values, 0);
    const maxV = Math.max(...values, minV + 1e-9);
    const span = maxV - minV || 1;
    const coords = points.map((p, i) => {
      const x = padX + (points.length <= 1 ? innerW / 2 : i / (points.length - 1) * innerW);
      const y = padY + innerH - (p.v - minV) / span * innerH;
      return { x, y };
    });
    const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const area = `${line} L${coords[coords.length - 1].x.toFixed(1)},${(padY + innerH).toFixed(1)} L${coords[0].x.toFixed(1)},${(padY + innerH).toFixed(1)} Z`;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = `
    <defs>
      <linearGradient id="asset-chart-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(255, 255, 255, 0.16)" />
        <stop offset="100%" stop-color="rgba(255, 255, 255, 0)" />
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#asset-chart-fill)" />
    <path d="${line}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    ${coords.map((c, i) => `<circle class="asset-chart-dot" data-idx="${i}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#ffffff" opacity="0" />`).join("")}
  `;
    if (!hitsEl) return;
    hitsEl.innerHTML = "";
    const container = hitsEl.parentElement;
    if (tooltipEl) syncTooltipMinWidth(tooltipEl, points, asset, amountMode);
    points.forEach((point, i) => {
      const zone = document.createElement("button");
      zone.type = "button";
      zone.className = "asset-chart-hit";
      zone.dataset.idx = String(i);
      zone.setAttribute(
        "aria-label",
        `${point.label}: +${formatChartAmount(point.incoming, amountMode)} ${asset}, \u2212${formatChartAmount(point.outgoing, amountMode)} ${asset}`
      );
      const show = () => {
        hitsEl.querySelectorAll(".asset-chart-hit").forEach((z) => z.classList.remove("asset-chart-hit--active"));
        zone.classList.add("asset-chart-hit--active");
        svg.querySelectorAll(".asset-chart-dot").forEach((dot) => {
          dot.setAttribute("opacity", dot.dataset.idx === String(i) ? "1" : "0");
        });
        showChartTooltip(tooltipEl, point, asset, zone, container, amountMode);
      };
      zone.addEventListener("mouseenter", show);
      zone.addEventListener("focus", show);
      zone.addEventListener("mouseleave", () => {
        zone.classList.remove("asset-chart-hit--active");
        const dot = svg.querySelector(`.asset-chart-dot[data-idx="${i}"]`);
        if (dot) dot.setAttribute("opacity", "0");
        hideChartTooltip(tooltipEl);
      });
      zone.addEventListener("blur", () => {
        zone.classList.remove("asset-chart-hit--active");
        hideChartTooltip(tooltipEl);
      });
      hitsEl.appendChild(zone);
    });
    hitsEl.addEventListener("mouseleave", () => {
      hitsEl.querySelectorAll(".asset-chart-hit").forEach((z) => z.classList.remove("asset-chart-hit--active"));
      svg.querySelectorAll(".asset-chart-dot").forEach((dot) => dot.setAttribute("opacity", "0"));
      hideChartTooltip(tooltipEl);
    });
  }
  function filterAssetTransactions(txs, asset) {
    return txs.filter((tx) => txAssetSymbol(tx) === asset).sort((a, b) => tsMs(b) - tsMs(a));
  }
  function parseBalanceValue(raw) {
    if (raw == null || raw === "") return ZERO_BALANCE;
    const s = String(raw);
    const n = parseFloat(s.replace(/,/g, ""));
    if (Number.isFinite(n)) return s;
    return ZERO_BALANCE;
  }
  function renderReceiveQr(canvas, address) {
    if (!canvas || !address) return;
    drawQrToCanvas(canvas, address, { margin: 10, dark: "#09090b", light: "#fafafa" });
  }

  // src/popup/deals.js
  var TERMS_PREFIX = "terms:";
  var BRACKETS = [
    { width: 100 * MICRO_PLP_PER_PLP, peacefulBps: 50, disputeBps: 100 },
    { width: 900 * MICRO_PLP_PER_PLP, peacefulBps: 100, disputeBps: 200 },
    { width: 9e3 * MICRO_PLP_PER_PLP, peacefulBps: 150, disputeBps: 300 },
    { width: Number.POSITIVE_INFINITY, peacefulBps: 200, disputeBps: 400 }
  ];
  function dealFeeUplp(amountUplp, disputed = false) {
    const amount = Math.floor(Number(amountUplp));
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    let left = amount;
    let fee = 0;
    for (const bracket of BRACKETS) {
      if (left <= 0) break;
      const slice = Math.min(left, bracket.width);
      const bps = disputed ? bracket.disputeBps : bracket.peacefulBps;
      fee += Math.floor(slice * bps / 1e4);
      left -= slice;
    }
    if (fee < 1) fee = 1;
    return fee;
  }
  function termsWrite(text) {
    return `${TERMS_PREFIX}${String(text || "").trim()}`;
  }
  function termsFromWrites(writes) {
    const list = Array.isArray(writes) ? writes : [];
    for (const entry of list) {
      const s = String(entry);
      if (s.startsWith(TERMS_PREFIX)) return s.slice(TERMS_PREFIX.length);
    }
    return "";
  }
  function esc(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function dealAmount(deal) {
    return Number(deal?.amount ?? deal?.amountUplp ?? deal?.amount_uplp ?? 0);
  }
  function sameAddr(a, b) {
    return String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
  }
  var VOTE_QUORUM = 3;
  function tallyCasts(casts) {
    const list = Array.isArray(casts) ? casts : [];
    const fulfilled = list.filter((c) => c.verdict === "fulfilled").length;
    const notFulfilled = list.filter((c) => c.verdict === "not-fulfilled").length;
    let winner = "";
    if (fulfilled >= VOTE_QUORUM) winner = "fulfilled";
    else if (notFulfilled >= VOTE_QUORUM) winner = "not-fulfilled";
    return { fulfilled, notFulfilled, winner };
  }
  function disputeActions(panel, address) {
    if (!panel || !panel.signedVerdicts || panel.status !== "Locked") return [];
    if (!sameAddr(address, panel.creator) && !sameAddr(address, panel.beneficiary)) return [];
    const now = Number(panel.serverTime) || Math.floor(Date.now() / 1e3);
    if (panel.appealed) {
      if (!panel.active) return [];
      const { winner: winner2 } = tallyCasts(panel.casts);
      if (!winner2) return [];
      return [{
        key: "appealVerdict",
        outcome: winner2 === "fulfilled" ? "appeal-fulfilled" : "appeal-not-fulfilled"
      }];
    }
    if (panel.pendingOutcome) {
      return now <= Number(panel.pendingDeadline) ? [{ key: "appeal", outcome: "appeal", terms: true, premium: true }] : [];
    }
    if (!panel.complained) return [{ key: "complaint", outcome: "complaint", terms: true }];
    if (panel.panelNoResult) {
      return panel.secondSeated ? [{ key: "unresolved", outcome: "dispute-unresolved" }] : [{ key: "seatSecond", outcome: "seat-second-panel" }];
    }
    if (!panel.active) return [];
    const { winner } = tallyCasts(panel.casts);
    if (winner) {
      return [{
        key: "verdict",
        outcome: winner === "fulfilled" ? "dispute-fulfilled" : "dispute-not-fulfilled"
      }];
    }
    if (now > Number(panel.deadline)) return [{ key: "silent", outcome: "panel-no-result" }];
    return [];
  }
  function bondStatus(roster, address) {
    const bonds = Array.isArray(roster?.bonds) ? roster.bonds : [];
    const mine = bonds.find((b) => sameAddr(b.address, address));
    const terms = roster?.terms || {};
    if (!mine) return { state: "none", bond: null, terms };
    if (mine.seats) return { state: "active", bond: mine, terms };
    if (mine.seatsAt) return { state: "maturing", bond: mine, terms };
    return { state: "cut", bond: mine, terms };
  }
  function dealTxKind(tx) {
    return String(tx?.type || tx?.tx_kind || "").toLowerCase();
  }
  function isDealLock(tx) {
    const kind = dealTxKind(tx);
    if (kind === "escrow_settle" || kind === "escrow_cancel" || kind === "escrow_refund") return false;
    const purpose = String(tx?.purpose || "").toLowerCase();
    const writes = Array.isArray(tx?.writes) ? tx.writes : [];
    const terms = writes.some((entry) => String(entry).startsWith(TERMS_PREFIX));
    return kind === "escrow_lock" || purpose === "deal" || terms;
  }
  function dealRole(address, tx) {
    if (sameAddr(address, tx?.from)) return "creator";
    if (sameAddr(address, tx?.settle_payee) || sameAddr(address, tx?.to)) return "beneficiary";
    return "";
  }
  function settledIds(txs) {
    const ids = /* @__PURE__ */ new Set();
    for (const tx of txs || []) {
      const kind = dealTxKind(tx);
      if (kind === "escrow_settle" || kind === "escrow_cancel" || kind === "escrow_refund") {
        const id = tx.escrow_id || tx.escrowId || "";
        if (id) ids.add(id);
      }
    }
    return ids;
  }
  function holdsFromTransactions(address, txs) {
    const closed = settledIds(txs);
    let locked = 0;
    let receivable = 0;
    for (const tx of txs || []) {
      if (!isDealLock(tx)) continue;
      const id = tx.escrow_id || tx.escrowId || "";
      if (id && closed.has(id)) continue;
      const amount = Number(tx.amount ?? tx.amount_uplp ?? tx.value ?? 0);
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const role = dealRole(address, tx);
      if (role === "creator") locked += amount;
      else if (role === "beneficiary") receivable += amount;
    }
    return { locked, receivable };
  }
  function dealsFromTransactions(address, txs) {
    const closed = settledIds(txs);
    const out = [];
    for (const tx of txs || []) {
      if (!isDealLock(tx)) continue;
      const id = tx.escrow_id || tx.escrowId || tx.hash || "";
      if (id && closed.has(id)) continue;
      const role = dealRole(address, tx);
      if (!role) continue;
      out.push({
        escrow_id: id,
        status: "Locked",
        amount: Number(tx.amount ?? tx.amount_uplp ?? tx.value ?? 0),
        creator: tx.from || "",
        beneficiary: tx.settle_payee || tx.to || "",
        node: tx.settle_node || tx.node || "",
        terms: termsFromWrites(tx.writes)
      });
    }
    return out;
  }
  function pendingAcceptDeals(address, txs) {
    return dealsFromTransactions(address, txs).filter((deal) => sameAddr(address, deal.beneficiary));
  }
  function mergePendingAcceptDeals(address, apiDeals, txDeals) {
    const locked = [];
    for (const deal of apiDeals || []) {
      const status = String(deal.status || "").toLowerCase();
      const isLocked = status === "locked" || deal.status === 1 || deal.status === "1";
      if (!isLocked) continue;
      const beneficiary = deal.beneficiary || deal.settle_payee || "";
      if (!sameAddr(address, beneficiary)) continue;
      locked.push({
        escrow_id: deal.escrow_id || deal.escrowId || deal.id || "",
        status: deal.status || "Locked",
        amount: dealAmount(deal),
        creator: deal.creator || "",
        beneficiary,
        node: deal.node || deal.settle_node || "",
        terms: deal.terms || termsFromWrites(deal.writes) || ""
      });
    }
    const seen = new Set(locked.map((deal) => deal.escrow_id).filter(Boolean));
    for (const deal of txDeals || []) {
      if (!deal.escrow_id || seen.has(deal.escrow_id)) continue;
      locked.push(deal);
    }
    return locked;
  }
  function createDealsController({ api: api3, t: t3, ensureUnlocked: ensureUnlocked3, nextSigningNonce: nextSigningNonce2, releaseSigningNonce: releaseSigningNonce2 }) {
    let address = "";
    let walletId = "";
    let mode = "mine";
    let guarantor = "";
    function $3(id) {
      return document.getElementById(id);
    }
    function setErr(msg) {
      const el = $3("deals-err");
      if (!el) return;
      el.textContent = msg || "";
      el.classList.toggle("hidden", !msg);
    }
    function setFeePreview() {
      const el = $3("deal-fee-preview");
      if (!el) return;
      const raw = $3("deal-amount")?.value?.trim();
      if (!raw) {
        el.textContent = "";
        return;
      }
      try {
        const uplp = plpToUplp(raw);
        const peaceful = dealFeeUplp(uplp, false);
        const dispute = dealFeeUplp(uplp, true);
        el.textContent = t3("deals.feePreview", {
          peaceful: formatUplpAsPlp(peaceful),
          dispute: formatUplpAsPlp(dispute)
        });
      } catch {
        el.textContent = "";
      }
    }
    async function postSigned(tx) {
      if (ensureUnlocked3) await ensureUnlocked3();
      const signed = await api3({
        method: "signGatewayTx",
        params: { walletId, tx }
      });
      const body = { ...signed };
      delete body._dual;
      try {
        return await api3({
          method: "rpc",
          params: { path: "/pg-sendtx", method: "POST", body }
        });
      } catch (e) {
        if (releaseSigningNonce2) await releaseSigningNonce2(tx.from, tx.nonce);
        throw e;
      }
    }
    async function accountNonce(addr) {
      if (nextSigningNonce2) return nextSigningNonce2(addr);
      const bal = await api3({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(addr)}` }
      });
      const n = Number(bal?.nonce);
      return Number.isFinite(n) && n >= 0 ? n : 0;
    }
    async function loadGuarantor() {
      const el = $3("deal-node");
      guarantor = "";
      try {
        const stats = await api3({
          method: "rpc",
          params: { path: "/api/stats" }
        });
        guarantor = String(stats?.operatorWallet || "").trim();
      } catch {
        guarantor = "";
      }
      if (el) el.textContent = guarantor || t3("deals.noGuarantor");
    }
    async function loadMine() {
      const list = $3("deals-list");
      if (!list || !address) return;
      list.innerHTML = `<p class="home-watch-empty">${esc(t3("deals.loading"))}</p>`;
      let apiDeals = [];
      let txDeals = [];
      try {
        const data = await api3({
          method: "rpc",
          params: { path: `/api/deals?address=${encodeURIComponent(address)}` }
        });
        apiDeals = Array.isArray(data) ? data : data?.deals || data?.escrows || [];
      } catch {
        apiDeals = [];
      }
      try {
        const txRes = await api3({
          method: "rpc",
          params: { path: `/pg-alltx/${encodeURIComponent(address)}` }
        });
        const txs = Array.isArray(txRes) ? txRes : txRes?.transactions || [];
        txDeals = dealsFromTransactions(address, txs);
      } catch {
        txDeals = [];
      }
      const seen = new Set(apiDeals.map((deal) => deal.escrow_id || deal.escrowId || deal.id || ""));
      const deals = apiDeals.concat(txDeals.filter((deal) => deal.escrow_id && !seen.has(deal.escrow_id)));
      renderMine(list, deals);
    }
    function renderMine(list, deals) {
      if (!deals.length) {
        list.innerHTML = `<p class="home-watch-empty">${esc(t3("deals.empty"))}</p>`;
        return;
      }
      list.innerHTML = "";
      for (const deal of deals) {
        const id = deal.escrow_id || deal.escrowId || deal.id || "";
        const status = deal.status || "";
        const amount = dealAmount(deal);
        const creator = deal.creator || "";
        const beneficiary = deal.beneficiary || deal.settle_payee || "";
        const node = deal.node || deal.settle_node || "";
        const terms = deal.terms || termsFromWrites(deal.writes) || "";
        const locked = String(status).toLowerCase() === "locked" || status === 1 || status === "1";
        const row = document.createElement("article");
        row.className = "card-solid deal-card";
        const actions = [];
        const party = sameAddr(address, beneficiary) || sameAddr(address, creator);
        if (locked && sameAddr(address, beneficiary)) {
          actions.push(`<button type="button" class="btn btn-primary" data-deal-act="accept" data-deal-id="${esc(id)}">${esc(t3("deals.accept"))}</button>`);
        }
        row.innerHTML = `
        <p class="deal-card-status">${esc(status || t3("deals.unknownStatus"))}</p>
        <p class="deal-card-amount mono">${esc(formatUplpAsPlp(amount))} PLP</p>
        <p class="deal-card-terms">${esc(terms || t3("deals.noTerms"))}</p>
        ${locked ? `<p class="deal-card-note">${esc(t3("deals.lockedHint"))}</p>` : ""}
        <p class="deal-card-meta mono">${esc(id)}</p>
        <div class="btn-row">${actions.join("")}</div>
        ${locked && party ? "<div data-dispute></div>" : ""}
      `;
        row.dataset.payload = JSON.stringify({
          id,
          amount,
          creator,
          beneficiary,
          node,
          terms
        });
        list.appendChild(row);
        if (locked && party && id) void hydrateDispute(row, id);
      }
    }
    function fmtTime(unix) {
      const n = Number(unix);
      if (!Number.isFinite(n) || n <= 0) return "";
      return new Date(n * 1e3).toLocaleString();
    }
    async function getJson(path) {
      return api3({ method: "rpc", params: { path } });
    }
    async function loadVolunteer() {
      const status = $3("vol-status");
      const list = $3("deals-volunteer-list");
      if (!list || !status || !address) return;
      list.innerHTML = `<p class="home-watch-empty">${esc(t3("deals.loading"))}</p>`;
      let roster = null;
      try {
        roster = await getJson("/api/volunteers/roster");
      } catch (e) {
        status.innerHTML = `<p class="home-watch-empty">${esc(e.message || t3("deals.unavailable"))}</p>`;
        list.innerHTML = "";
        return;
      }
      renderBond(status, bondStatus(roster, address));
      try {
        const data = await getJson(`/api/deals/assigned?address=${encodeURIComponent(address)}`);
        renderAssigned(list, Array.isArray(data?.deals) ? data.deals : [], data?.serverTime);
      } catch (e) {
        list.innerHTML = `<p class="home-watch-empty">${esc(e.message || t3("deals.unavailable"))}</p>`;
      }
    }
    function renderBond(el, st) {
      const bondPlp = formatUplpAsPlp(st.terms.bondUplp || 0);
      const slashPlp = formatUplpAsPlp(st.terms.slashUplp || 0);
      const days = Math.round((st.terms.voteWindow || 0) / 86400);
      const rules = `<p class="deal-card-note">${esc(t3("deals.bondRules", { slash: slashPlp, days: String(days) }))}</p>`;
      let body = "";
      if (st.state === "none") {
        body = `
        <p class="deal-card-status">${esc(t3("deals.bondNone"))}</p>
        ${rules}
        <div class="btn-row"><button type="button" class="btn btn-primary" data-vol-act="bond">${esc(t3("deals.bondLock", { amount: bondPlp }))}</button></div>`;
      } else {
        const left = formatUplpAsPlp(st.bond.amount);
        const stateLine = st.state === "active" ? t3("deals.bondActive", { amount: left }) : st.state === "maturing" ? t3("deals.bondMaturing", { amount: left, when: fmtTime(st.bond.seatsAt) }) : t3("deals.bondCut", { amount: left });
        body = `
        <p class="deal-card-status">${esc(stateLine)}</p>
        ${rules}
        <div class="btn-row"><button type="button" class="btn btn-secondary" data-vol-act="unbond" data-bond-id="${esc(st.bond.escrowId)}" data-bond-amount="${esc(String(st.bond.amount))}">${esc(t3("deals.bondWithdraw"))}</button></div>`;
      }
      el.innerHTML = body;
    }
    function renderAssigned(list, items, serverTime) {
      if (!items.length) {
        list.innerHTML = `<p class="home-watch-empty">${esc(t3("deals.noCases"))}</p>`;
        return;
      }
      list.innerHTML = "";
      for (const item of items) {
        const card = document.createElement("article");
        card.className = "card-solid deal-card";
        const closed = Number(serverTime) > Number(item.deadline);
        const voted = item.voted ? `<p class="deal-card-note">${esc(t3("deals.youVoted", { verdict: verdictLabel(item.voted) }))}</p>` : closed ? `<p class="deal-card-note">${esc(t3("deals.votingClosed"))}</p>` : `<div class="btn-row">
              <button type="button" class="btn btn-primary" data-vol="fulfilled">${esc(t3("deals.fulfilled"))}</button>
              <button type="button" class="btn btn-secondary" data-vol="not-fulfilled">${esc(t3("deals.notFulfilled"))}</button>
            </div>`;
        card.innerHTML = `
        <p class="deal-card-meta mono">${esc(item.escrowId)}</p>
        <p class="deal-card-terms">${esc(item.terms || t3("deals.noTerms"))}</p>
        <p class="deal-card-note">${esc(t3("deals.voteUntil", { when: fmtTime(item.deadline) }))}</p>
        ${voted}
      `;
        card.dataset.payload = JSON.stringify({
          escrowId: item.escrowId,
          stage: item.stage,
          termsHash: item.termsHash
        });
        list.appendChild(card);
      }
    }
    function verdictLabel(v) {
      return v === "fulfilled" ? t3("deals.fulfilled") : t3("deals.notFulfilled");
    }
    async function castVote(payload, verdict) {
      setErr("");
      if (ensureUnlocked3) await ensureUnlocked3();
      const signed = await api3({
        method: "signDealVote",
        params: {
          walletId,
          vote: {
            escrowId: payload.escrowId,
            stage: payload.stage,
            termsHash: payload.termsHash,
            verdict
          }
        }
      });
      const nonce = await accountNonce(address);
      await postSigned({
        from: address,
        to: address,
        asset: "PLP",
        amount: 1,
        amountIsPlp: false,
        fee_uplp: 1,
        nonce,
        reads: [],
        writes: [signed.write],
        escrow: {
          tx_kind: "escrow_settle",
          escrow_id: payload.escrowId,
          purpose: "deal",
          settle_outcome_key: "cast"
        }
      });
    }
    async function postVolunteerTx(path, tx) {
      if (ensureUnlocked3) await ensureUnlocked3();
      const signed = await api3({ method: "signGatewayTx", params: { walletId, tx } });
      const body = { transaction: { ...signed } };
      delete body.transaction._dual;
      try {
        return await api3({ method: "rpc", params: { path, method: "POST", body } });
      } catch (e) {
        if (releaseSigningNonce2) await releaseSigningNonce2(tx.from, tx.nonce);
        throw e;
      }
    }
    async function bondVolunteer() {
      setErr("");
      const roster = await getJson("/api/volunteers/roster");
      const bondUplp = Number(roster?.terms?.bondUplp);
      if (!Number.isFinite(bondUplp) || bondUplp <= 0) throw new Error(t3("deals.unavailable"));
      const nonce = await accountNonce(address);
      const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 12);
      await postVolunteerTx("/api/volunteers/lock", {
        from: address,
        to: address,
        asset: "PLP",
        amount: bondUplp,
        amountIsPlp: false,
        fee_uplp: 1,
        nonce,
        reads: [],
        writes: [],
        escrow: {
          tx_kind: "escrow_lock",
          escrow_id: `volunteer-bond:${address}:${suffix}`,
          purpose: "volunteer",
          settle_payee: address
        }
      });
    }
    async function unbondVolunteer(bondId, amountUplp) {
      setErr("");
      const nonce = await accountNonce(address);
      await postVolunteerTx("/api/volunteers/unbond", {
        from: address,
        to: address,
        asset: "PLP",
        amount: Number(amountUplp),
        amountIsPlp: false,
        fee_uplp: 1,
        nonce,
        reads: [],
        writes: [],
        escrow: {
          tx_kind: "escrow_settle",
          escrow_id: bondId,
          purpose: "volunteer",
          settle_payee: address,
          settle_outcome_key: "unbond"
        }
      });
    }
    async function hydrateDispute(row, id) {
      const box = row.querySelector("[data-dispute]");
      if (!box) return;
      let panel;
      try {
        panel = await getJson(`/api/deals/${encodeURIComponent(id)}/panel`);
      } catch {
        return;
      }
      if (!panel?.signedVerdicts) return;
      const actions = disputeActions(panel, address);
      const tally = tallyCasts(panel.casts);
      const lines = [];
      if (panel.appealed) lines.push(t3("deals.stateAppeal"));
      else if (panel.pendingOutcome) {
        lines.push(t3("deals.statePending", {
          verdict: panel.pendingOutcome === "dispute-fulfilled" ? t3("deals.fulfilled") : t3("deals.notFulfilled"),
          when: fmtTime(panel.pendingDeadline)
        }));
      } else if (panel.panelNoResult) lines.push(t3("deals.stateSilent"));
      else if (panel.complained) lines.push(t3("deals.stateVoting", {
        voted: String(tally.fulfilled + tally.notFulfilled),
        when: fmtTime(panel.deadline)
      }));
      const buttons = actions.map(
        (a) => `<button type="button" class="btn btn-secondary" data-dispute-act="${esc(a.outcome)}" data-dispute-terms="${a.terms ? "1" : ""}" data-dispute-premium="${a.premium ? "1" : ""}">${esc(t3(`deals.act.${a.key}`))}</button>`
      );
      box.innerHTML = `${lines.map((l) => `<p class="deal-card-note">${esc(l)}</p>`).join("")}<div class="btn-row">${buttons.join("")}</div>`;
      box.dataset.panel = JSON.stringify({
        id,
        amount: panel.amount,
        creator: panel.creator,
        beneficiary: panel.beneficiary,
        node: panel.node,
        terms: panel.terms
      });
    }
    async function submitDisputeAction(outcome, withTerms, payload) {
      setErr("");
      const nonce = await accountNonce(address);
      await postSigned({
        from: address,
        to: sameAddr(address, payload.creator) ? payload.beneficiary : payload.creator,
        asset: "PLP",
        amount: Number(payload.amount),
        amountIsPlp: false,
        fee_uplp: 1,
        nonce,
        reads: [],
        writes: withTerms ? [termsWrite(payload.terms)] : [],
        escrow: {
          tx_kind: "escrow_settle",
          escrow_id: payload.id,
          purpose: "deal",
          settle_payee: payload.beneficiary,
          settle_node: payload.node,
          settle_outcome_key: outcome
        }
      });
    }
    async function submitDealAction(act, payload) {
      if (act === "cancel") throw new Error(t3("deals.lockedHint"));
      const nonce = await accountNonce(address);
      const common = {
        from: address,
        asset: "PLP",
        amount: payload.amount,
        amountIsPlp: false,
        fee_uplp: 1,
        nonce,
        reads: [],
        writes: [],
        escrow: {
          tx_kind: act === "lock" ? "escrow_lock" : "escrow_settle",
          escrow_id: payload.id,
          purpose: "deal",
          settle_payee: payload.beneficiary,
          settle_node: payload.node
        }
      };
      if (act === "accept") common.escrow.settle_outcome_key = "accept";
      common.to = act === "accept" ? payload.creator || payload.beneficiary : payload.beneficiary || payload.creator;
      await postSigned(common);
    }
    async function createDeal() {
      setErr("");
      const beneficiary = $3("deal-beneficiary")?.value?.trim();
      const node = guarantor;
      const terms = $3("deal-terms")?.value?.trim();
      const days = Number($3("deal-days")?.value || 7);
      let amountUplp;
      try {
        amountUplp = plpToUplp($3("deal-amount")?.value?.trim());
      } catch (e) {
        setErr(e.message);
        return;
      }
      if (!node) {
        setErr(t3("deals.noGuarantor"));
        return;
      }
      if (!beneficiary || !terms) {
        setErr(t3("deals.required"));
        return;
      }
      if (!Number.isFinite(days) || days < 1) {
        setErr(t3("deals.badDays"));
        return;
      }
      const id = crypto.randomUUID().replace(/-/g, "");
      const expiresAt = Math.floor(Date.now() / 1e3) + Math.floor(days * 86400);
      const nonce = await accountNonce(address);
      await postSigned({
        from: address,
        to: beneficiary,
        asset: "PLP",
        amount: amountUplp,
        amountIsPlp: false,
        fee_uplp: 1,
        nonce,
        reads: [],
        writes: [termsWrite(terms)],
        escrow: {
          tx_kind: "escrow_lock",
          escrow_id: id,
          purpose: "deal",
          expires_at: expiresAt,
          settle_payee: beneficiary,
          settle_node: node
        }
      });
      $3("deal-terms").value = "";
      $3("deal-amount").value = "";
      setFeePreview();
      await loadMine();
    }
    function showMode(next) {
      mode = next;
      $3("deals-pane-mine")?.classList.toggle("hidden", mode !== "mine");
      $3("deals-pane-volunteer")?.classList.toggle("hidden", mode !== "volunteer");
      document.querySelectorAll("[data-deals-mode]").forEach((btn) => {
        const on = btn.dataset.dealsMode === mode;
        btn.classList.toggle("home-asset-tab", true);
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
    function bind() {
      $3("deal-amount")?.addEventListener("input", setFeePreview);
      $3("btn-deal-create")?.addEventListener("click", () => {
        void createDeal().catch((e) => setErr(e.message || String(e)));
      });
      document.querySelectorAll("[data-deals-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          showMode(btn.dataset.dealsMode);
          if (btn.dataset.dealsMode === "volunteer") void loadVolunteer();
          else void loadMine();
        });
      });
      $3("deals-list")?.addEventListener("click", (e) => {
        const dispute = e.target.closest("[data-dispute-act]");
        if (dispute) {
          const box = dispute.closest("[data-dispute]");
          const payload2 = JSON.parse(box?.dataset.panel || "{}");
          const premium = dispute.dataset.disputePremium ? ` ${t3("deals.appealCost", {
            amount: formatUplpAsPlp(dealFeeUplp(payload2.amount, true) - dealFeeUplp(payload2.amount, false))
          })}` : "";
          if (!window.confirm(`${dispute.textContent.trim()}?${premium}`)) return;
          void submitDisputeAction(dispute.dataset.disputeAct, Boolean(dispute.dataset.disputeTerms), payload2).then(() => loadMine()).catch((err) => setErr(err.message || String(err)));
          return;
        }
        const btn = e.target.closest("[data-deal-act]");
        if (!btn) return;
        const card = btn.closest("[data-payload]");
        const payload = JSON.parse(card?.dataset.payload || "{}");
        void submitDealAction(btn.dataset.dealAct, payload).then(() => loadMine()).catch((err) => setErr(err.message || String(err)));
      });
      $3("deals-pane-volunteer")?.addEventListener("click", (e) => {
        const vote = e.target.closest("[data-vol]");
        if (vote) {
          const payload = JSON.parse(vote.closest("[data-payload]")?.dataset.payload || "{}");
          void castVote(payload, vote.dataset.vol).then(() => loadVolunteer()).catch((err) => setErr(err.message || String(err)));
          return;
        }
        const act = e.target.closest("[data-vol-act]");
        if (!act) return;
        const run = act.dataset.volAct === "bond" ? bondVolunteer() : unbondVolunteer(act.dataset.bondId, act.dataset.bondAmount);
        void run.then(() => loadVolunteer()).catch((err) => setErr(err.message || String(err)));
      });
    }
    return {
      bind,
      setAccount(nextAddress, nextWalletId) {
        address = nextAddress || "";
        walletId = nextWalletId || "";
      },
      refresh() {
        const nodeReady = loadGuarantor();
        if (mode === "volunteer") return nodeReady.then(() => loadVolunteer());
        return nodeReady.then(() => loadMine());
      },
      async acceptPending(payload) {
        setErr("");
        await submitDealAction("accept", payload);
        await loadMine();
      },
      async listPendingAccept() {
        if (!address) return [];
        let apiDeals = [];
        try {
          const data = await api3({
            method: "rpc",
            params: { path: `/api/deals?address=${encodeURIComponent(address)}` }
          });
          apiDeals = Array.isArray(data) ? data : data?.deals || data?.escrows || [];
        } catch {
          apiDeals = [];
        }
        let txDeals = [];
        try {
          const txRes = await api3({
            method: "rpc",
            params: { path: `/pg-alltx/${encodeURIComponent(address)}` }
          });
          const txs = Array.isArray(txRes) ? txRes : txRes?.transactions || [];
          txDeals = pendingAcceptDeals(address, txs);
        } catch {
          txDeals = pendingAcceptDeals(address, []);
        }
        return mergePendingAcceptDeals(address, apiDeals, txDeals);
      }
    };
  }

  // src/popup/wallet-home.js
  function tsMs2(tx) {
    const t3 = tx?.timestamp ?? 0;
    if (!t3) return 0;
    return t3 > 1e12 ? t3 : t3 * 1e3;
  }
  function txNetForAddress2(tx, address, asset) {
    if (txAssetSymbol(tx) !== asset) return 0;
    const amt = parseFloat(String(tx.value ?? 0).replace(/,/g, "")) || 0;
    const norm = address.trim();
    if (tx.to?.trim() === norm) return amt;
    if (tx.from?.trim() === norm) return -amt;
    return 0;
  }
  function shortAddress(value, head = 6, tail = 4) {
    const v = String(value || "").trim();
    if (!v) return "";
    if (v.length <= head + tail + 3) return v;
    return `${v.slice(0, head)}..${v.slice(-tail)}`;
  }
  function initialsFromName(name) {
    const parts = String(name || "A").trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    const one = parts[0] || "A";
    return one.slice(0, 2).toUpperCase();
  }
  function compute24hChange(balance, txs, address, asset) {
    const now = Date.now();
    const dayAgo = now - 864e5;
    let net24h = 0;
    for (const tx of txs) {
      if (txAssetSymbol(tx) !== asset) continue;
      const t3 = tsMs2(tx);
      if (t3 >= dayAgo) net24h += txNetForAddress2(tx, address, asset);
    }
    const bal = parseFloat(String(balance).replace(/,/g, "")) || 0;
    const prev = bal - net24h;
    if (Math.abs(prev) < 1e-12 && Math.abs(net24h) < 1e-12) {
      return { pct: 0, positive: true, label: "0.00" };
    }
    const pct = prev > 0 ? net24h / prev * 100 : net24h > 0 ? 100 : -100;
    return {
      pct,
      positive: net24h >= 0,
      label: Math.abs(pct).toFixed(2)
    };
  }
  function renderSparkline(svg, points) {
    if (!svg) return;
    const width = 120;
    const height = 40;
    const pad = 2;
    const values = points.length ? points.map((p) => p.v) : [0];
    const minV = Math.min(...values);
    const maxV = Math.max(...values, minV + 1e-9);
    const span = maxV - minV || 1;
    const coords = values.map((v, i) => {
      const x = pad + (values.length <= 1 ? (width - pad * 2) / 2 : i / (values.length - 1) * (width - pad * 2));
      const y = pad + (height - pad * 2) - (v - minV) / span * (height - pad * 2);
      return { x, y };
    });
    const line = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const trendUp = values.length < 2 || values[values.length - 1] >= values[0];
    const stroke = trendUp ? "#34d399" : "#f87171";
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = `<path d="${line}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
  }
  function getSparklinePoints(balance, txs, address, asset) {
    return buildChartPoints(balance, txs, address, asset, "7d");
  }
  var PLP_LOGO_URL = "https://prevedere.platarium.com/logo/PlatariumWalletCLI.png";
  var ASSET_ICONS = {
    ETH: `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" fill-rule="evenodd"><circle cx="16" cy="16" r="16" fill="#627EEA"/><g fill="#FFF" fill-rule="nonzero"><path fill-opacity=".602" d="M16.498 4v8.87l7.497 3.35z"/><path d="M16.498 4L9 16.22l7.498-3.35z"/><path fill-opacity=".602" d="M16.498 21.968v6.027L24 17.616z"/><path d="M16.498 27.995v-6.028L9 17.616z"/><path fill-opacity=".2" d="M16.498 20.573l7.497-4.353-7.497-3.348z"/><path fill-opacity=".602" d="M9 16.22l7.498 4.353v-7.701z"/></g></g></svg>`,
    GRAM: `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="50" fill="#30A1F5"/><path d="M60.41 26.75H39.59c-2.772 0-4.159 0-5.413.388a8.691 8.691 0 0 0-3.028 1.653c-1.005.846-1.754 2.012-3.254 4.344L21.277 43.43c-.99 1.54-1.486 2.311-1.62 3.122-.119.715-.04 1.45.228 2.123.304.764.951 1.411 2.247 2.707l24.59 24.59c1.148 1.148 1.721 1.722 2.383 1.936.582.19 1.208.19 1.79 0 .661-.214 1.235-.788 2.382-1.935l24.591-24.591c1.296-1.296 1.943-1.943 2.247-2.707a3.982 3.982 0 0 0 .228-2.123c-.134-.81-.63-1.581-1.62-3.122l-6.618-10.295c-1.5-2.332-2.25-3.498-3.254-4.344a8.692 8.692 0 0 0-3.028-1.653c-1.255-.388-2.64-.388-5.414-.388z" fill="#fff"/><path d="M56.469 34.871c.338-.914 1.631-.914 1.97 0l2.337 6.317c.14.38.44.679.819.82l6.317 2.337c.914.338.914 1.63 0 1.97l-6.317 2.337c-.38.14-.679.44-.82.818l-2.337 6.317c-.338.915-1.631.915-1.97 0l-2.337-6.317c-.14-.379-.44-.678-.819-.818l-6.316-2.338c-.915-.338-.915-1.631 0-1.97l6.316-2.337c.38-.14.679-.44.82-.819l2.337-6.317z" fill="#30A1F5"/></svg>`,
    USDT: `<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" fill-rule="evenodd"><circle cx="16" cy="16" r="16" fill="#26A17B"/><path fill="#FFF" d="M17.922 17.383v-.002c-.11.008-.677.042-1.942.042-1.01 0-1.721-.03-1.971-.042v.003c-3.888-.171-6.79-.848-6.79-1.658 0-.809 2.902-1.486 6.79-1.66v2.644c.254.018.982.061 1.988.061 1.207 0 1.812-.05 1.925-.06v-2.643c3.88.173 6.775.85 6.775 1.658 0 .81-2.895 1.485-6.775 1.657m0-3.59v-2.366h5.414V7.819H8.595v3.608h5.414v2.365c-4.4.202-7.709 1.074-7.709 2.118 0 1.044 3.309 1.915 7.709 2.118v7.582h3.913v-7.584c4.393-.202 7.694-1.073 7.694-2.116 0-1.043-3.301-1.914-7.694-2.117"/></g></svg>`
  };
  function assetFullName(symbol) {
    const s = String(symbol || "PLP").trim();
    if (s === "PLP") return "Platarium";
    if (s.startsWith("Token:")) return s.slice(6);
    return s;
  }
  function assetIconMarkup(symbol, { logo, imgSize = 22 } = {}) {
    const key = String(symbol || "PLP").trim();
    const upper = key.toUpperCase();
    if (logo) {
      return `<img src="${escapeHtml2(logo)}" alt="" width="${imgSize}" height="${imgSize}" />`;
    }
    if (upper === "PLP" || key.startsWith("Token:")) {
      return `<img src="${PLP_LOGO_URL}" alt="" width="${imgSize}" height="${imgSize}" />`;
    }
    const known = ASSET_ICONS[upper];
    if (known) return known;
    const label = upper.slice(0, 4) || "?";
    return `<span class="send-hero-mark">${escapeHtml2(label)}</span>`;
  }
  function collectWalletAssets(address, balance, txs) {
    const norm = address.trim();
    const bySymbol = /* @__PURE__ */ new Map();
    const plpBal = parseFloat(String(balance).replace(/,/g, "")) || 0;
    bySymbol.set("PLP", {
      symbol: "PLP",
      name: assetFullName("PLP"),
      balance: plpBal,
      logo: PLP_LOGO_URL
    });
    for (const tx of txs) {
      const sym = txAssetSymbol(tx);
      if (!bySymbol.has(sym)) {
        bySymbol.set(sym, {
          symbol: sym,
          name: assetFullName(sym),
          balance: 0,
          logo: PLP_LOGO_URL
        });
      }
      if (sym !== "PLP") {
        bySymbol.get(sym).balance += txNetForAddress2(tx, norm, sym);
      }
    }
    const list = Array.from(bySymbol.values()).filter(
      (a) => a.symbol === "PLP" || Math.abs(a.balance) > 1e-12
    );
    list.sort((a, b) => {
      if (a.symbol === "PLP") return -1;
      if (b.symbol === "PLP") return 1;
      return Math.abs(b.balance) - Math.abs(a.balance) || a.name.localeCompare(b.name);
    });
    return list;
  }
  function escapeHtml2(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function amountUnitHtml(amount, unit) {
    const ticker = unit ? `<span class="amt-unit">${escapeHtml2(unit)}</span>` : "";
    return `<span class="amt"><span class="mono">${escapeHtml2(amount)}</span>${ticker}</span>`;
  }
  var ACTION_ICONS = {
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
    out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
    other: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v5l3 2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function actionKind(direction) {
    if (direction === "in") return "in";
    if (direction === "out") return "out";
    return "other";
  }
  function currencyMark(symbol) {
    const key = String(symbol || "").toUpperCase();
    if (key === "PLP") return `<img src="${PLP_LOGO_URL}" alt="" width="28" height="28" />`;
    return ASSET_ICONS[key] || `<span class="activity-tx-letter">${escapeHtml2((key || "?").slice(0, 1))}</span>`;
  }
  function activityRowHtml({ direction, label, symbol, amount, unit, fiat, timeLabel, datetime }) {
    const kind = actionKind(direction);
    const time = datetime ? `<time class="activity-tx-time" datetime="${escapeHtml2(datetime)}">${escapeHtml2(timeLabel || "")}</time>` : `<time class="activity-tx-time">${escapeHtml2(timeLabel || "")}</time>`;
    const dollars = fiat ? `<span class="activity-tx-fiat">${escapeHtml2(fiat)}</span>` : "";
    return `
    <span class="activity-tx-action activity-tx-action--${kind}" aria-hidden="true">${ACTION_ICONS[kind]}</span>
    <span class="activity-tx-asset" aria-hidden="true">${currencyMark(symbol)}</span>
    <span class="activity-tx-copy">
      <span class="activity-tx-dir activity-tx-dir--${kind}">${escapeHtml2(label)}</span>
      ${time}
    </span>
    <span class="activity-tx-value">
      <span class="activity-tx-amount activity-tx-amount--${kind}">${amountUnitHtml(amount, unit)}</span>
      ${dollars}
    </span>
  `;
  }
  function formatAssetBalance(value) {
    return formatUplpAsPlp(value, 8);
  }
  function renderNetworkList(listEl, rows) {
    if (!listEl) return;
    listEl.innerHTML = "";
    for (const row of rows) {
      if (!row?.address) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "home-network-row";
      btn.dataset.network = row.id;
      btn.dataset.address = row.address;
      btn.innerHTML = `
      <span class="home-network-name">${escapeHtml2(row.name)}</span>
      <span class="home-network-addr mono">${escapeHtml2(shortAddress(row.address))}</span>
    `;
      listEl.appendChild(btn);
    }
  }
  function marketLine(asset) {
    const parts = [];
    if (asset.network) parts.push(`<span class="assets-list-network">${escapeHtml2(asset.network)}</span>`);
    if (asset.spot) parts.push(`<span class="assets-list-spot">${escapeHtml2(asset.spot)}</span>`);
    if (asset.changeText) {
      const dir = asset.changeFlat ? "flat" : asset.changeUp ? "up" : "down";
      parts.push(`<span class="assets-list-change assets-list-change--${dir}">${escapeHtml2(asset.changeText)}</span>`);
    }
    return parts.length ? `<span class="assets-list-market">${parts.join("")}</span>` : "";
  }
  function renderAssetsList(listEl, assets, t3, { allowHide = false, homeDashboard = false, address = "", transactions = [] } = {}) {
    if (!listEl) return;
    if (!assets.length) {
      listEl.innerHTML = `<p class="home-watch-empty">${t3("assets.empty")}</p>`;
      return;
    }
    listEl.innerHTML = "";
    for (const asset of assets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "assets-list-row";
      if (homeDashboard) btn.classList.add("assets-list-row--dashboard");
      btn.dataset.asset = asset.assetId || asset.symbol;
      if (asset.contract) btn.dataset.contract = asset.contract;
      const unit = asset.unit || (asset.symbol === "PLP" ? "PLP" : asset.symbol.replace(/^Token:/i, ""));
      const amount = asset.display != null ? asset.display : formatAssetBalance(asset.balance);
      const known = ASSET_ICONS[String(asset.symbol || "").toUpperCase()];
      const mark = asset.logo ? `<img src="${escapeHtml2(asset.logo)}" alt="" width="32" height="32" />` : known || `<span class="home-asset-mark">${escapeHtml2(asset.mark || unit)}</span>`;
      const sparkCol = homeDashboard ? `<span class="assets-list-spark-wrap" aria-hidden="true"><svg class="assets-list-spark" viewBox="0 0 120 40"></svg></span>` : "";
      btn.innerHTML = `
      <span class="assets-list-icon" aria-hidden="true">
        ${mark}
      </span>
      <span class="assets-list-main">
        <span class="assets-list-title">
          <span class="assets-list-name">${escapeHtml2(asset.name)}</span>
          <span class="assets-list-apy">APY 5.12%</span>
        </span>
        ${marketLine(asset)}
        ${asset.contract ? `<span class="assets-list-contract mono" data-contract="${escapeHtml2(asset.contract)}">${escapeHtml2(asset.contract)}</span>` : ""}
      </span>
      ${sparkCol}
      <span class="assets-list-balance">
        ${asset.fiat ? `<span class="assets-list-amount">${escapeHtml2(asset.fiat)}</span><span class="assets-list-fiat">${amountUnitHtml(amount, unit)}</span>` : `<span class="assets-list-amount">${amountUnitHtml(amount, unit)}</span>`}
        ${allowHide && (asset.contract || asset.master) ? `<span class="assets-list-hide" data-hide-token="${escapeHtml2(asset.contract || asset.master)}" data-hide-mode="${asset.hidden ? "unhide" : "hide"}">${escapeHtml2(t3(asset.hidden ? "tokens.unhide" : "tokens.hide"))}</span>` : ""}
      </span>
    `;
      listEl.appendChild(btn);
      if (homeDashboard) {
        const sym = asset.symbol === "PLP" ? "PLP" : asset.symbol?.startsWith("Token:") ? asset.symbol : asset.symbol;
        const bal = asset.symbol === "PLP" ? parseFloat(String(asset.balance ?? amount).replace(/,/g, "")) || 0 : parseFloat(String(amount).replace(/,/g, "")) || 0;
        const spark = btn.querySelector(".assets-list-spark");
        renderSparkline(spark, getSparklinePoints(bal, transactions, address, sym));
      }
    }
  }
  function renderActivityPreview(listEl, items, emptyText) {
    if (!listEl) return;
    if (!items.length) {
      listEl.innerHTML = `<p class="home-watch-empty">${emptyText}</p>`;
      return;
    }
    listEl.innerHTML = "";
    for (const item of items) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "activity-tx-row";
      if (item.receiptId) row.dataset.receipt = item.receiptId;
      row.innerHTML = activityRowHtml({
        direction: item.direction,
        label: item.label,
        symbol: item.symbol,
        amount: item.amount,
        unit: item.unit,
        fiat: item.fiat,
        timeLabel: item.timeLabel
      });
      listEl.appendChild(row);
    }
  }

  // src/popup/account-picker.js
  var $2 = () => null;
  var t2 = (k) => k;
  var api2 = async () => {
  };
  var setSelectedId = async () => {
  };
  var refreshWallets = async () => {
  };
  var refreshHomePage = async () => {
  };
  var onAccountChanged = async () => {
  };
  var getSelectedId = async () => null;
  var saveCreateBackup = async () => {
  };
  var ensureUnlocked = async () => {
  };
  var updateHomeProfile = () => {
  };
  var pickerMnemonicMounted = false;
  var pickerWallets = [];
  var pickerSwitching = false;
  var VIEWS = ["list", "create", "import"];
  var SWITCH_SUCCESS_MS = 360;
  function initAccountPicker(deps) {
    $2 = deps.$;
    t2 = deps.t;
    api2 = deps.api;
    setSelectedId = deps.setSelectedId;
    refreshWallets = deps.refreshWallets;
    refreshHomePage = deps.refreshHomePage;
    onAccountChanged = deps.onAccountChanged ?? (async () => {
    });
    getSelectedId = deps.getSelectedId;
    saveCreateBackup = deps.saveCreateBackup ?? (async () => {
    });
    ensureUnlocked = deps.ensureUnlocked ?? (async () => {
    });
    updateHomeProfile = deps.updateHomeProfile ?? (() => {
    });
    $2("account-picker-backdrop")?.addEventListener("click", closeAccountPicker);
    $2("btn-picker-create")?.addEventListener("click", () => {
      void preparePickerCreateForm();
      showAccountPickerView("create");
    });
    $2("btn-picker-import")?.addEventListener("click", () => {
      ensurePickerMnemonicInputs();
      showAccountPickerView("import");
    });
    document.querySelectorAll("[data-picker-back]").forEach((btn) => {
      btn.addEventListener("click", () => showAccountPickerView("list"));
    });
    $2("btn-picker-submit-create")?.addEventListener("click", () => void submitPickerCreate());
    $2("btn-picker-submit-import")?.addEventListener("click", () => void submitPickerImport());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$2("account-picker-overlay")?.classList.contains("hidden")) {
        if (pickerSwitching) return;
        closeAccountPicker();
      }
    });
  }
  function ensurePickerMnemonicInputs() {
    if (pickerMnemonicMounted) return;
    mountMnemonicWordInputs("picker-rest-mnemonic-a", "picker-rest-mnemonic-b");
    pickerMnemonicMounted = true;
  }
  function showAccountPickerView(view) {
    if (!VIEWS.includes(view)) view = "list";
    $2("account-picker-list-view")?.classList.toggle("hidden", view !== "list");
    $2("account-picker-create-view")?.classList.toggle("hidden", view !== "create");
    $2("account-picker-import-view")?.classList.toggle("hidden", view !== "import");
    if (view === "create") {
      const err = $2("picker-create-err");
      if (err) err.textContent = "";
    }
    if (view === "import") {
      const err = $2("picker-restore-err");
      if (err) err.textContent = "";
    }
  }
  function clearPickerSwitchUi() {
    pickerSwitching = false;
    setPickerSwitchStatus("");
    setPickerBusy(false);
    const list = $2("account-picker-list");
    if (!list) return;
    for (const btn of list.querySelectorAll(".account-picker-item")) {
      btn.disabled = false;
      btn.classList.remove("account-picker-item--switching", "account-picker-item--success");
    }
  }
  function setPickerSwitchStatus(text, { success = false } = {}) {
    const el = $2("account-picker-switch-status");
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("account-picker-switch-status--success", Boolean(text) && success);
  }
  function setPickerBusy(busy) {
    $2("btn-picker-create")?.toggleAttribute("disabled", busy);
    $2("btn-picker-import")?.toggleAttribute("disabled", busy);
    const backdrop = $2("account-picker-backdrop");
    if (backdrop) backdrop.disabled = busy;
  }
  function markPickerSelection(id, { switching = false, success = false } = {}) {
    const list = $2("account-picker-list");
    if (!list) return;
    for (const btn of list.querySelectorAll(".account-picker-item")) {
      const active = btn.dataset.walletId === id;
      btn.classList.toggle("account-picker-item--active", active);
      btn.classList.toggle("account-picker-item--switching", active && switching);
      btn.classList.toggle("account-picker-item--success", active && success);
      btn.setAttribute("aria-selected", active ? "true" : "false");
      btn.disabled = switching;
      const check = btn.querySelector(".account-picker-item-check");
      if (!check) continue;
      if (active && switching) {
        check.innerHTML = '<span class="account-picker-spinner" aria-hidden="true"></span>';
      } else if (active && success) {
        check.textContent = "\u2713";
      } else if (active) {
        check.textContent = "\u2713";
      } else {
        check.textContent = "";
      }
    }
  }
  async function preparePickerCreateForm() {
    const nameInput = $2("picker-new-name");
    if (nameInput) nameInput.value = await suggestNextAccountName();
    const seedInput = $2("picker-new-seed");
    if (!seedInput) return;
    try {
      await ensureUnlocked();
      const wallets = await api2({ method: "listWallets" });
      if (!wallets.length) {
        seedInput.value = "0";
        return;
      }
      const sourceWalletId = await getSelectedId() || wallets[0].id;
      const r = await api2({ method: "getNextSeedIndex", params: { sourceWalletId } });
      seedInput.value = String(r.seedIndex);
    } catch {
      const wallets = await api2({ method: "listWallets" }).catch(() => []);
      seedInput.value = String(wallets.length);
    }
  }
  async function openAccountPicker() {
    const overlay = $2("account-picker-overlay");
    if (!overlay) return;
    clearPickerSwitchUi();
    showAccountPickerView("list");
    await renderAccountPickerList();
    overlay.classList.remove("hidden");
    document.body.classList.add("account-picker-open");
  }
  function closeAccountPicker() {
    $2("account-picker-overlay")?.classList.add("hidden");
    document.body.classList.remove("account-picker-open");
    clearPickerSwitchUi();
    showAccountPickerView("list");
  }
  async function renderAccountPickerList() {
    const list = $2("account-picker-list");
    if (!list) return;
    pickerWallets = await api2({ method: "listWallets" });
    const selectedId = await getSelectedId() || $2("wallet-select")?.value;
    list.innerHTML = "";
    if (!pickerWallets.length) {
      const empty = document.createElement("li");
      empty.className = "account-picker-empty";
      empty.textContent = t2("accounts.empty");
      list.appendChild(empty);
      return;
    }
    for (const w of pickerWallets) {
      const isActive = w.id === selectedId;
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `account-picker-item${isActive ? " account-picker-item--active" : ""}`;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
      btn.dataset.walletId = w.id;
      btn.innerHTML = `
      <span class="account-picker-item-avatar" aria-hidden="true">${initialsFromName(w.name)}</span>
      <span class="account-picker-item-body">
        <span class="account-picker-item-name">${escapeHtml3(w.name)}</span>
        <span class="account-picker-item-addr mono">${escapeHtml3(shortAddress(w.address))}</span>
      </span>
      <span class="account-picker-item-check" aria-hidden="true">${isActive ? "\u2713" : ""}</span>
    `;
      btn.addEventListener("click", () => void selectPickerAccount(w.id));
      li.appendChild(btn);
      list.appendChild(li);
    }
  }
  function escapeHtml3(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function selectPickerAccount(id) {
    if (pickerSwitching) return;
    const currentId = $2("wallet-select")?.value || await getSelectedId();
    if (id === currentId) {
      closeAccountPicker();
      return;
    }
    const wallet = pickerWallets.find((w) => w.id === id);
    if (!wallet) return;
    pickerSwitching = true;
    setPickerBusy(true);
    markPickerSelection(id, { switching: true });
    setPickerSwitchStatus(t2("accounts.switching", { name: wallet.name }));
    const sel = $2("wallet-select");
    if (sel) sel.value = id;
    try {
      await setSelectedId(id);
      updateHomeProfile(wallet);
      markPickerSelection(id, { success: true });
      setPickerSwitchStatus(t2("accounts.switched", { name: wallet.name }), { success: true });
      await wait(SWITCH_SUCCESS_MS);
      closeAccountPicker();
      void (async () => {
        await refreshWallets();
        await refreshHomePage();
        await onAccountChanged();
      })();
    } catch (e) {
      clearPickerSwitchUi();
      await renderAccountPickerList();
      setPickerSwitchStatus(e.message || String(e));
    }
  }
  async function submitPickerCreate() {
    const errEl = $2("picker-create-err");
    if (errEl) errEl.textContent = "";
    try {
      await ensureUnlocked();
      const name = $2("picker-new-name")?.value?.trim() || t2("accounts.defaultName");
      const wallets = await api2({ method: "listWallets" });
      const sourceWalletId = await getSelectedId() || wallets[0]?.id;
      const seedIndex = Number($2("picker-new-seed")?.value);
      const params = {
        name,
        seedIndex: Number.isFinite(seedIndex) ? seedIndex : void 0,
        sourceWalletId
      };
      const r = wallets.length > 0 ? await api2({ method: "addAccount", params }) : await api2({
        method: "createWallet",
        params: { name, seedIndex: params.seedIndex ?? 0 }
      });
      if (wallets.length === 0) {
        await saveCreateBackup(r.wallet);
      }
      await setSelectedId(r.wallet.id);
      const sel = $2("wallet-select");
      if (sel) sel.value = r.wallet.id;
      $2("picker-new-name").value = "";
      await refreshWallets();
      await refreshHomePage();
      await onAccountChanged();
      closeAccountPicker();
    } catch (e) {
      if (errEl) errEl.textContent = e.message || String(e);
    }
  }
  async function submitPickerImport() {
    const errEl = $2("picker-restore-err");
    if (errEl) errEl.textContent = "";
    try {
      await ensureUnlocked();
      const r = await api2({
        method: "restoreWallet",
        params: {
          name: $2("picker-rest-name")?.value?.trim() || t2("accounts.importedName"),
          mnemonic: readMnemonicFromWordInputs("picker-rest-mnemonic-a", "picker-rest-mnemonic-b"),
          alphanumeric: $2("picker-rest-alpha")?.value?.trim() || "",
          seedIndex: Number($2("picker-rest-seed")?.value) || 0
        }
      });
      await setSelectedId(r.wallet.id);
      const sel = $2("wallet-select");
      if (sel) sel.value = r.wallet.id;
      clearMnemonicWordInputs("picker-rest-mnemonic-a", "picker-rest-mnemonic-b");
      $2("picker-rest-alpha").value = "";
      $2("picker-rest-name").value = "";
      await refreshWallets();
      await refreshHomePage();
      await onAccountChanged();
      closeAccountPicker();
    } catch (e) {
      if (errEl) errEl.textContent = e.message || String(e);
    }
  }
  async function suggestNextAccountName() {
    const wallets = await api2({ method: "listWallets" });
    const used = new Set(wallets.map((w) => w.name));
    let i = wallets.length + 1;
    let candidate = `Account ${i}`;
    while (used.has(candidate)) {
      i += 1;
      candidate = `Account ${i}`;
    }
    return candidate;
  }

  // src/popup/daily.js
  function historyKey(row) {
    return `${row?.hash || ""}:${row?.contract || ""}:${row?.unit || ""}:${row?.direction || ""}`;
  }
  function mergeHistory(existing, incoming) {
    const map = /* @__PURE__ */ new Map();
    for (const row of [...incoming || [], ...existing || []]) {
      const key = historyKey(row);
      if (!key || map.has(key)) continue;
      map.set(key, row);
    }
    return [...map.values()].sort((a, b) => (Number(b?.timestamp) || 0) - (Number(a?.timestamp) || 0));
  }
  function activitySymbols(items) {
    const out = [];
    for (const item of items || []) {
      const symbol = String(item?.unit || item?.symbol || "").trim().toUpperCase();
      if (!symbol || out.includes(symbol)) continue;
      out.push(symbol);
    }
    return out;
  }
  function filterActivity(items, symbol) {
    if (!symbol || symbol === "all") return items || [];
    const wanted = String(symbol).toUpperCase();
    return (items || []).filter((item) => String(item?.unit || item?.symbol || "").toUpperCase() === wanted);
  }
  function incomingId(row) {
    return `${row?.hash || ""}:${row?.unit || ""}`;
  }
  function freshIncoming(rows, seen) {
    const incoming = (rows || []).filter((row) => row?.direction === "in" && row?.hash && row?.status !== "failed");
    const ids = [...new Set(incoming.map(incomingId))];
    if (seen == null) return { fresh: [], seen: ids.slice(-200) };
    const known = new Set((seen || []).map(String));
    const fresh = [];
    const freshIds = /* @__PURE__ */ new Set();
    for (const row of incoming) {
      const id = incomingId(row);
      if (known.has(id) || freshIds.has(id)) continue;
      freshIds.add(id);
      fresh.push(row);
    }
    const next = (seen || []).map(String);
    for (const id of ids) if (!known.has(id)) next.push(id);
    return { fresh, seen: next.slice(-200) };
  }
  function isHiddenToken(hidden, token) {
    const ids = [token?.contract, token?.master, token?.assetId].map((value) => String(value || "").trim().toLowerCase()).filter(Boolean);
    return ids.some((id) => hidden?.has?.(id));
  }
  function mergeTracked(discovered, custom) {
    const map = /* @__PURE__ */ new Map();
    for (const token of custom || []) {
      const key = String(token?.contract || token?.master || "").toLowerCase();
      if (key) map.set(key, token);
    }
    for (const token of discovered || []) {
      const key = String(token?.contract || token?.master || "").toLowerCase();
      if (!key) continue;
      map.set(key, { ...map.get(key) || {}, ...token });
    }
    return [...map.values()];
  }
  function plpIncomingRows(address, transactions) {
    const own = String(address || "");
    if (!own) return [];
    return (transactions || []).flatMap((tx) => {
      const hash = String(tx?.hash || tx?.tx_hash || tx?.id || "");
      const to = String(tx?.to || "");
      const from = String(tx?.from || "");
      if (!hash || to !== own || from === own) return [];
      return [{
        hash,
        direction: "in",
        display: formatUplpAsPlp(tx?.value ?? "0", 8),
        unit: "PLP",
        status: "success"
      }];
    });
  }
  function sameCursor(left, right) {
    return JSON.stringify(left ?? null) === JSON.stringify(right ?? null);
  }
  function activityReceiptKind(row) {
    if (row?.kind === "jetton") return "jetton";
    if (row?.kind === "token") return "token";
    if (row?.kind === "eth" || String(row?.unit || "").toUpperCase() === "ETH") return "eth";
    if (row?.kind === "gram" || String(row?.unit || "").toUpperCase() === "GRAM" || String(row?.unit || "").toUpperCase() === "TON") {
      return "gram";
    }
    return "plp";
  }
  function activityStatusKey(row) {
    const value = String(row?.status || "").toLowerCase();
    if (value === "success" || value === "confirmed" || value === "ok") return "send.statusConfirmed";
    if (value === "failed" || value === "error" || value === "aborted") return "send.statusFailed";
    if (value === "pending" || value === "submitted") return "send.statusSubmitted";
    if (Number(row?.blockNumber) > 0) return "send.statusConfirmed";
    if (!value) return "send.statusSubmitted";
    return "";
  }

  // src/popup/privacy.js
  function rowAmountText(row) {
    if (row?.display != null && row.display !== "") return String(row.display);
    if (typeof row?.balance === "number") return String(row.balance);
    return "";
  }
  function isZeroAmount(value) {
    const text = String(value ?? "").replace(/,/g, "").trim();
    if (!/^-?\d+(\.\d+)?$/.test(text)) return false;
    return Number(text) === 0;
  }
  function maskAssetBalances(rows) {
    if (!session.balancesHidden) return rows;
    return rows.map((row) => ({
      ...row,
      display: "****",
      fiat: row.fiat ? "****" : void 0
    }));
  }
  function syncBalancePrivacy() {
    const btn = $("btn-hide-balances");
    if (btn) {
      const key = session.balancesHidden ? "home.showBalances" : "home.hideBalances";
      btn.setAttribute("aria-pressed", session.balancesHidden ? "true" : "false");
      btn.setAttribute("data-i18n-aria", key);
      btn.setAttribute("aria-label", t(key));
      btn.title = t(key);
    }
    const zero = $("toggle-zero-assets");
    if (zero) {
      zero.checked = session.showZeroAssets;
      const key = session.showZeroAssets ? "home.hideZero" : "home.showZero";
      zero.setAttribute("aria-label", t(key));
      zero.title = t(key);
    }
  }
  Object.assign(session, {
    rowAmountText,
    isZeroAmount,
    maskAssetBalances,
    syncBalancePrivacy
  });

  // src/networks/testnet-balances.js
  var DEFAULT_TON_API = "https://testnet.toncenter.com";
  var TON_TESTNET_BALANCE_URL = `${DEFAULT_TON_API}/api/v2/getAddressBalance`;
  var MAINNET_DEFAULT_HOSTS = /* @__PURE__ */ new Set(["toncenter.com", "www.toncenter.com"]);
  function resolveTonBase(endpoint) {
    if (endpoint == null) return DEFAULT_TON_API;
    const trimmed = String(endpoint).trim();
    if (!trimmed) return DEFAULT_TON_API;
    let url;
    try {
      url = new URL(trimmed);
    } catch {
      throw new Error("GRAM endpoint is invalid");
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("GRAM endpoint is invalid");
    if (MAINNET_DEFAULT_HOSTS.has(url.hostname.toLowerCase())) return DEFAULT_TON_API;
    return url.origin;
  }
  function tonCall(arg) {
    if (typeof arg === "function") return { endpoint: null, fetchImpl: arg, onBalances: null };
    return {
      endpoint: arg?.endpoint,
      fetchImpl: arg?.fetchImpl || fetch,
      onBalances: typeof arg?.onBalances === "function" ? arg.onBalances : null
    };
  }
  function formatChainUnits(value, decimals, maxFrac = 6) {
    if (typeof value !== "bigint") throw new Error("amount must be an integer");
    if (!Number.isInteger(decimals) || decimals < 0) throw new Error("invalid decimals");
    const neg = value < 0n;
    const raw = (neg ? -value : value).toString().padStart(decimals + 1, "0");
    const whole = decimals === 0 ? raw : raw.slice(0, -decimals);
    let frac = decimals === 0 ? "" : raw.slice(-decimals).replace(/0+$/, "");
    if (frac.length > maxFrac) frac = frac.slice(0, maxFrac).replace(/0+$/, "");
    const text = frac ? `${whole}.${frac}` : whole;
    return neg ? `-${text}` : text;
  }
  var TON_TESTNET_HISTORY_URL = `${DEFAULT_TON_API}/api/v3/transactions`;
  function parseTonHistory(body) {
    const rows = [];
    for (const tx of body?.transactions || []) {
      const hash = String(tx.hash || "");
      const timestamp = Number(tx.now) ? Number(tx.now) * 1e3 : 0;
      const incoming = BigInt(tx.in_msg?.value || "0");
      if (incoming > 0n && tx.in_msg?.source) {
        rows.push({
          hash,
          direction: "in",
          value: incoming.toString(),
          display: formatChainUnits(incoming, 9),
          unit: "GRAM",
          timestamp,
          status: "success"
        });
      }
      for (const msg of tx.out_msgs || []) {
        const value = BigInt(msg.value || "0");
        if (value <= 0n || !msg.destination) continue;
        rows.push({
          hash,
          direction: "out",
          value: value.toString(),
          display: formatChainUnits(value, 9),
          unit: "GRAM",
          to: msg.destination,
          timestamp,
          status: "success"
        });
      }
    }
    return rows;
  }
  function sameTonAccount(left, right, book = {}) {
    const a = String(left || "");
    const b = String(right || "");
    if (!a || !b) return false;
    if (a.toLowerCase() === b.toLowerCase()) return true;
    const friendly = (value) => book[value]?.user_friendly || "";
    return friendly(a) === b || friendly(b) === a || friendly(a) && friendly(a) === friendly(b);
  }
  function readJettonMeta(entry) {
    const info = (entry?.token_info || []).find((item) => item.type === "jetton_masters");
    if (!info?.symbol) return null;
    const decimals = Number(info.extra?.decimals);
    return {
      symbol: String(info.symbol).trim(),
      name: info.name || info.symbol,
      decimals: Number.isInteger(decimals) && decimals >= 0 && decimals <= 24 ? decimals : 9
    };
  }
  function metaFor(meta, address) {
    if (!address || !meta) return null;
    return meta[address] || meta[String(address).toLowerCase()] || null;
  }
  function jettonRowsFromTransfers(body, owner, meta = {}) {
    const book = body?.address_book || {};
    const rows = [];
    for (const tx of body?.jetton_transfers || []) {
      if (tx.transaction_aborted) continue;
      const amount = BigInt(tx.amount || "0");
      if (amount <= 0n) continue;
      const incoming = sameTonAccount(tx.destination, owner, book);
      const outgoing = sameTonAccount(tx.source, owner, book);
      if (!incoming && !outgoing) continue;
      const info = readJettonMeta(metaFor(meta, tx.jetton_master) || metaFor(body?.metadata, tx.jetton_master));
      const decimals = info?.decimals ?? 9;
      const symbol = info?.symbol || "JETTON";
      rows.push({
        hash: String(tx.transaction_hash || ""),
        direction: incoming ? "in" : "out",
        value: amount.toString(),
        display: formatChainUnits(amount, decimals),
        unit: symbol,
        contract: book[tx.jetton_master]?.user_friendly || tx.jetton_master,
        master: tx.jetton_master,
        to: book[tx.destination]?.user_friendly || tx.destination,
        timestamp: Number(tx.transaction_now) ? Number(tx.transaction_now) * 1e3 : 0,
        status: "success",
        kind: "jetton"
      });
    }
    return rows;
  }
  function jettonsFromWallets(body, meta = {}) {
    const book = body?.address_book || {};
    const jettons = [];
    for (const wallet of body?.jetton_wallets || []) {
      const amount = BigInt(wallet.balance || "0");
      if (amount <= 0n || !wallet.jetton) continue;
      const info = readJettonMeta(metaFor(meta, wallet.jetton));
      const decimals = info?.decimals ?? 9;
      const symbol = info?.symbol || "JETTON";
      jettons.push({
        symbol,
        name: info?.name || symbol,
        decimals,
        display: formatChainUnits(amount, decimals),
        contract: book[wallet.jetton]?.user_friendly || wallet.jetton,
        master: wallet.jetton,
        wallet: book[wallet.address]?.user_friendly || wallet.address || "",
        chain: "ton"
      });
    }
    return jettons;
  }
  function mergeTonActivity(nativeRows, jettonRows) {
    const native = (nativeRows || []).filter((row) => row.display !== "0");
    return [...jettonRows || [], ...native].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  }
  var TON_GAP_MS = 5e3;
  var TON_ATTEMPTS = 3;
  var tonReadyAt = 0;
  var tonQueue = Promise.resolve();
  function wait2(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function withTonSlot(live, fn) {
    const run = tonQueue.then(async () => {
      if (live) {
        const pause = tonReadyAt - Date.now();
        if (pause > 0) await wait2(pause);
      }
      try {
        return await fn();
      } finally {
        if (live) tonReadyAt = Date.now() + TON_GAP_MS;
      }
    });
    tonQueue = run.then(
      () => {
      },
      () => {
      }
    );
    return run;
  }
  function rateLimitedBody(body) {
    if (!body || typeof body !== "object") return false;
    if (body.code === 429 || body.code === "429") return true;
    return /rate.?limit|\b429\b/i.test(String(body.error || body.message || ""));
  }
  async function tonRead(url, fetchImpl) {
    const live = fetchImpl === fetch;
    let lastStatus = 429;
    for (let attempt = 0; attempt < TON_ATTEMPTS; attempt += 1) {
      let res;
      try {
        res = await withTonSlot(live, () => fetchImpl(url));
      } catch {
        lastStatus = 0;
        continue;
      }
      if (res?.status == null) lastStatus = res?.ok ? 200 : 0;
      else lastStatus = Number(res.status) || 0;
      if (lastStatus === 429 || lastStatus === 502 || lastStatus === 503 || lastStatus === 504 || lastStatus === 0) continue;
      if (!res?.ok) throw new Error(String(lastStatus));
      let body;
      try {
        body = await res.json();
      } catch {
        lastStatus = 0;
        continue;
      }
      if (rateLimitedBody(body)) {
        lastStatus = 429;
        continue;
      }
      return body;
    }
    throw new Error(String(lastStatus || 429));
  }
  async function tonGet(base, path, params, fetchImpl) {
    const url = new URL(path, base);
    for (const [key, value] of Object.entries(params)) {
      const values = Array.isArray(value) ? value : [value];
      for (const item of values) url.searchParams.append(key, item);
    }
    try {
      return await tonRead(url, fetchImpl);
    } catch (err) {
      throw new Error(`GRAM assets failed (${err.message})`);
    }
  }
  function indexMeta(meta) {
    const indexed = {};
    for (const [key, value] of Object.entries(meta || {})) {
      indexed[key] = value;
      indexed[key.toLowerCase()] = value;
    }
    return indexed;
  }
  async function fetchTonJettons(address, options = fetch) {
    const { endpoint, fetchImpl, onBalances } = tonCall(options);
    const base = resolveTonBase(endpoint);
    if (!address || typeof address !== "string") throw new Error("Invalid GRAM address");
    const transferOffset = options && typeof options === "object" ? Number(options.transferOffset) || 0 : 0;
    if (transferOffset > 0) {
      const transfersBody2 = await tonGet(
        base,
        "/api/v3/jetton/transfers",
        { owner_address: address, limit: "20", offset: String(transferOffset), sort: "desc" },
        fetchImpl
      );
      const count = Array.isArray(transfersBody2?.jetton_transfers) ? transfersBody2.jetton_transfers.length : 0;
      return {
        jettons: [],
        rows: jettonRowsFromTransfers(transfersBody2, address, indexMeta(transfersBody2?.metadata)),
        transfersNext: count >= 20 ? transferOffset + count : null
      };
    }
    const walletsBody = await tonGet(base, "/api/v3/jetton/wallets", { owner_address: address, limit: "50" }, fetchImpl);
    if (!Array.isArray(walletsBody?.jetton_wallets)) throw new Error("GRAM assets failed (429)");
    let meta = indexMeta(walletsBody.metadata);
    const early = jettonsFromWallets(walletsBody, meta);
    if (onBalances) onBalances(early);
    let transfersBody = { jetton_transfers: [] };
    try {
      transfersBody = await tonGet(
        base,
        "/api/v3/jetton/transfers",
        { owner_address: address, limit: "20", sort: "desc" },
        fetchImpl
      );
    } catch {
      transfersBody = { jetton_transfers: [] };
    }
    const masters = [
      ...new Set(
        [
          ...(walletsBody.jetton_wallets || []).map((wallet) => wallet.jetton),
          ...(transfersBody.jetton_transfers || []).map((tx) => tx.jetton_master)
        ].filter(Boolean)
      )
    ];
    meta = { ...walletsBody.metadata || {}, ...transfersBody.metadata || {} };
    if (masters.length) {
      try {
        meta = { ...meta, ...await tonGet(base, "/api/v3/metadata", { address: masters }, fetchImpl) };
      } catch {
      }
    }
    meta = indexMeta(meta);
    const transferCount = Array.isArray(transfersBody?.jetton_transfers) ? transfersBody.jetton_transfers.length : 0;
    return {
      jettons: jettonsFromWallets(walletsBody, meta),
      rows: jettonRowsFromTransfers(transfersBody, address, meta),
      transfersNext: transferCount >= 20 ? transferCount : null
    };
  }
  async function fetchJettonByMaster(owner, master, options = fetch) {
    const { endpoint, fetchImpl } = tonCall(options);
    const base = resolveTonBase(endpoint);
    if (!owner || !master) throw new Error("Invalid GRAM address");
    const walletsBody = await tonGet(
      base,
      "/api/v3/jetton/wallets",
      { owner_address: owner, jetton_address: master, limit: "5" },
      fetchImpl
    );
    let meta = indexMeta(walletsBody?.metadata);
    try {
      meta = indexMeta({ ...meta, ...await tonGet(base, "/api/v3/metadata", { address: [master] }, fetchImpl) });
    } catch {
    }
    const found = jettonsFromWallets(walletsBody, meta);
    if (found[0]) return found[0];
    const info = readJettonMeta(metaFor(meta, master));
    if (!info?.symbol) throw new Error("GRAM jetton was not found");
    return {
      symbol: info.symbol,
      name: info.name || info.symbol,
      decimals: info.decimals,
      display: "0",
      contract: master,
      master,
      wallet: "",
      chain: "ton"
    };
  }
  async function fetchTonTestnetHistory(address, options = fetch) {
    const { endpoint, fetchImpl } = tonCall(options);
    const url = new URL("/api/v3/transactions", resolveTonBase(endpoint));
    if (!address || typeof address !== "string") throw new Error("Invalid GRAM address");
    const offset = options && typeof options === "object" ? Number(options.offset) || 0 : 0;
    url.searchParams.set("account", address);
    url.searchParams.set("limit", "20");
    if (offset) url.searchParams.set("offset", String(offset));
    let body;
    try {
      body = await tonRead(url, fetchImpl);
    } catch (err) {
      throw new Error(`GRAM history failed (${err.message})`);
    }
    const count = Array.isArray(body?.transactions) ? body.transactions.length : 0;
    const page = { rows: parseTonHistory(body), next: count >= 20 ? offset + count : null };
    if (options && typeof options === "object" && options.paged) return page;
    return page.rows;
  }
  async function fetchTonTestnetBalance(address, options = fetch) {
    const { endpoint, fetchImpl } = tonCall(options);
    const url = new URL("/api/v2/getAddressBalance", resolveTonBase(endpoint));
    if (!address || typeof address !== "string") throw new Error("Invalid GRAM address");
    url.searchParams.set("address", address);
    let body;
    try {
      body = await tonRead(url, fetchImpl);
    } catch (err) {
      throw new Error(`GRAM endpoint failed (${err.message})`);
    }
    if (!body || body.ok === false) throw new Error(body?.error || "GRAM balance failed");
    const nano = BigInt(body.result);
    return { nano, display: formatChainUnits(nano, 9) };
  }
  function gramQueryHash(hash) {
    const text = String(hash || "").trim();
    if (/^[0-9a-fA-F]{64}$/.test(text)) return text.toLowerCase();
    try {
      const normalized = text.replace(/-/g, "+").replace(/_/g, "/");
      const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
      const raw = atob(padded);
      if (raw.length !== 32) return text;
      return [...raw].map((char) => char.charCodeAt(0).toString(16).padStart(2, "0")).join("");
    } catch {
      return text;
    }
  }
  async function readGramReceipt(hash, endpoint, fetchImpl = fetch) {
    const url = new URL("/api/v3/transactions", resolveTonBase(endpoint));
    url.searchParams.set("hash", gramQueryHash(hash));
    url.searchParams.set("limit", "1");
    const res = await fetchImpl(url);
    if (!res?.ok) throw new Error(`GRAM receipt failed (${res?.status || 0})`);
    const body = await res.json();
    const tx = (body?.transactions || [])[0];
    if (!tx) return null;
    const fee = BigInt(tx.total_fees || "0");
    const aborted = tx.description?.aborted === true || tx.description?.compute_ph?.success === false;
    return {
      status: aborted ? "failed" : "confirmed",
      feeNano: fee,
      display: `${formatChainUnits(fee, 9)} GRAM`
    };
  }

  // src/networks/sepolia.js
  var SEPOLIA_RPCS = [
    "https://ethereum-sepolia-rpc.publicnode.com",
    "https://1rpc.io/sepolia",
    "https://eth-sepolia.blockscout.com/api/eth-rpc"
  ];
  var DEFAULT_SEPOLIA_RPC = SEPOLIA_RPCS[0];
  var SEPOLIA_CHAIN_ID = 11155111;
  var TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
  var HISTORY_BLOCKS = 8000n;
  var ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";
  function resolveSepoliaEndpoint(saved) {
    if (saved == null) return DEFAULT_SEPOLIA_RPC;
    const url = String(saved).trim();
    if (!url) throw new Error("Sepolia endpoint is empty");
    return url;
  }
  function balanceLabel(state) {
    if (state?.status === "error") return { display: "\u2014", error: state.error || "Balance unavailable" };
    if (state?.status === "ok") return { display: state.display, error: "" };
    return { display: "\u2026", error: "" };
  }
  function optionsOf(options) {
    if (typeof options === "function") return { endpoint: void 0, fetchImpl: options };
    return { endpoint: options?.endpoint, fetchImpl: options?.fetchImpl || fetch };
  }
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  function isRateLimited(err) {
    return String(err?.message || "").includes("429");
  }
  function isTransportError(err) {
    const message = String(err?.message || "");
    return isRateLimited(err) || /failed \(5\d\d\)/.test(message) || message.includes("timed out") || message.includes("Failed to fetch");
  }
  function candidateEndpoints(endpoint) {
    const primary = endpoint == null ? DEFAULT_SEPOLIA_RPC : resolveSepoliaEndpoint(endpoint);
    return [primary, ...SEPOLIA_RPCS.filter((url) => url !== primary)];
  }
  async function rpc(url, method, params, fetchImpl) {
    const body = JSON.stringify({ jsonrpc: "2.0", id: 1, method, params });
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetchImpl(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body
      });
      if (res.status === 429 && attempt < 2) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      break;
    }
    if (!res.ok) throw new Error(`Ethereum endpoint failed (${res.status})`);
    const payload = await res.json();
    if (payload.error) throw new Error(payload.error.message || "Ethereum endpoint failed");
    return payload.result;
  }
  function sepoliaRpc(url, method, params, fetchImpl = fetch) {
    return rpc(url, method, params, fetchImpl);
  }
  async function firstSepoliaEndpoint(endpoint, fetchImpl) {
    let last;
    for (const url of candidateEndpoints(endpoint)) {
      try {
        await assertSepoliaChain(url, fetchImpl);
        return url;
      } catch (err) {
        last = err;
        if (!isTransportError(err)) throw err;
      }
    }
    throw last || new Error("Sepolia endpoint failed");
  }
  async function quoteSepoliaMaxFee({ token = false, from = "", to = "", endpoint, fetchImpl = fetch } = {}) {
    const url = await firstSepoliaEndpoint(endpoint, fetchImpl);
    const gasPrice = BigInt(await sepoliaRpc(url, "eth_gasPrice", [], fetchImpl));
    let priority = 1500000000n;
    try {
      priority = BigInt(await sepoliaRpc(url, "eth_maxPriorityFeePerGas", [], fetchImpl));
    } catch (err) {
      if (!isTransportError(err) && !/method/i.test(String(err?.message || ""))) throw err;
    }
    const maxFee = gasPrice * 2n > priority + gasPrice ? gasPrice * 2n : priority + gasPrice;
    let gas = token ? 100000n : 21000n;
    if (!token && /^0x[0-9a-fA-F]{40}$/.test(from) && /^0x[0-9a-fA-F]{40}$/.test(to)) {
      try {
        const estimate = BigInt(await sepoliaRpc(url, "eth_estimateGas", [{ from, to, value: "0x0", data: "0x" }], fetchImpl));
        const padded = estimate * 12n / 10n;
        if (padded > gas) gas = padded;
      } catch (err) {
        if (isTransportError(err)) throw err;
      }
    }
    const maxWei = maxFee * gas;
    return { maxWei, display: `${formatChainUnits(maxWei, 18, 8)} ETH`, endpoint: url };
  }
  async function readSepoliaReceipt(hash, endpoint, fetchImpl = fetch) {
    const url = await firstSepoliaEndpoint(endpoint, fetchImpl);
    const receipt = await sepoliaRpc(url, "eth_getTransactionReceipt", [hash], fetchImpl);
    if (!receipt) return null;
    const status = receiptStatus(receipt);
    if (status === "pending") return null;
    const gasUsed = BigInt(receipt.gasUsed || "0x0");
    const price = BigInt(receipt.effectiveGasPrice || "0x0");
    const fee = gasUsed * price;
    return {
      status: status === "failed" ? "failed" : "confirmed",
      feeWei: fee,
      display: `${formatChainUnits(fee, 18, 8)} ETH`
    };
  }
  async function assertSepoliaChain(endpoint, fetchImpl = fetch) {
    let chainHex;
    try {
      chainHex = await rpc(endpoint, "eth_chainId", [], fetchImpl);
    } catch (err) {
      throw new Error(err?.message || "Chain id request failed");
    }
    const chainId = Number.parseInt(String(chainHex), 16);
    if (chainId !== SEPOLIA_CHAIN_ID) {
      throw new Error("Refusing Ethereum endpoint: chain id is not Sepolia");
    }
    return chainId;
  }
  function transferDirection(wallet, from, to) {
    const own = String(wallet || "").toLowerCase();
    const src = String(from || "").toLowerCase();
    const dst = String(to || "").toLowerCase();
    if (src === own && dst === own) return "self";
    if (dst === own) return "in";
    if (src === own) return "out";
    return "out";
  }
  function receiptStatus(receipt) {
    if (!receipt) return "pending";
    const status = receipt.status;
    if (status === "0x1" || status === 1 || status === true || status === "ok" || status === "success") {
      return "success";
    }
    if (status === "0x0" || status === 0 || status === false || status === "error" || status === "failed") {
      return "failed";
    }
    return "pending";
  }
  function topicAddress(topic) {
    const hex = String(topic || "").toLowerCase().replace(/^0x/, "");
    return `0x${hex.slice(-40)}`;
  }
  function collectTokenContracts(logs) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const log of logs || []) {
      const contract = String(log?.address || "").toLowerCase();
      if (!/^0x[0-9a-f]{40}$/.test(contract)) continue;
      if (contract === ZERO_ADDRESS) continue;
      if (seen.has(contract)) continue;
      seen.add(contract);
      out.push(contract);
    }
    return out;
  }
  function parseTransferLog(log, wallet) {
    const topics = log?.topics || [];
    if (topics.length < 3) return null;
    if (String(topics[0]).toLowerCase() !== TRANSFER_TOPIC) return null;
    const contract = String(log.address || "").toLowerCase();
    if (!/^0x[0-9a-f]{40}$/.test(contract) || contract === ZERO_ADDRESS) return null;
    if (!log.transactionHash) return null;
    const from = topicAddress(topics[1]);
    const to = topicAddress(topics[2]);
    return {
      hash: log.transactionHash,
      from,
      to,
      contract,
      value: BigInt(log.data && log.data !== "0x" ? log.data : "0x0"),
      direction: transferDirection(wallet, from, to),
      status: "pending",
      kind: "token"
    };
  }
  function nativeHistoryUrl(address) {
    return `https://eth-sepolia.blockscout.com/api/v2/addresses/${address}/transactions`;
  }
  function withExplorerPage(url, page) {
    if (!page || typeof page !== "object") return url;
    const next = new URL(url);
    for (const [key, value] of Object.entries(page)) {
      if (value != null && value !== "") next.searchParams.set(key, String(value));
    }
    return next.toString();
  }
  function explorerNextPage(body) {
    const page = body?.next_page_params;
    if (!page || typeof page !== "object") return null;
    const entries = Object.entries(page).filter(([, value]) => value != null && value !== "");
    return entries.length ? Object.fromEntries(entries) : null;
  }
  async function readNativeRows(address, fetchImpl, page) {
    const url = withExplorerPage(nativeHistoryUrl(address), page);
    try {
      let res;
      for (let attempt = 0; attempt < 3; attempt++) {
        res = await fetchImpl(url);
        if (res?.status === 429 && attempt < 2) {
          await sleep(400 * 2 ** attempt);
          continue;
        }
        break;
      }
      if (!res?.ok) return { rows: [], next: null };
      const body = await res.json();
      const rows = [];
      for (const tx of body.items || []) {
        const value = BigInt(tx.value || "0");
        if (value === 0n) continue;
        const from = tx.from?.hash || "";
        const to = tx.to?.hash || "";
        if (!tx.hash) continue;
        rows.push({
          hash: tx.hash,
          from,
          to,
          contract: "",
          value,
          direction: transferDirection(address, from, to),
          status: receiptStatus({ status: tx.status }),
          kind: "eth",
          timestamp: Date.parse(tx.timestamp) || 0
        });
      }
      return { rows, next: explorerNextPage(body) };
    } catch {
      return { rows: [], next: null };
    }
  }
  async function withReceipts(endpoint, rows, fetchImpl = fetch, known = /* @__PURE__ */ new Map()) {
    const out = [];
    for (const row of rows) {
      const stored = known.get(row.hash);
      if (stored === "success" || stored === "failed" || row.status === "success" || row.status === "failed") {
        out.push({ ...row, status: stored || row.status });
        continue;
      }
      let receipt = null;
      try {
        receipt = await rpc(endpoint, "eth_getTransactionReceipt", [row.hash], fetchImpl);
      } catch {
        out.push({ ...row, status: "pending" });
        continue;
      }
      out.push({ ...row, status: receiptStatus(receipt) });
    }
    return out;
  }
  async function readHistoryFrom(url, address, fetchImpl, known, nativePage) {
    await assertSepoliaChain(url, fetchImpl);
    const native = await readNativeRows(address, fetchImpl, nativePage);
    const nativeRows = native.rows;
    const padded = `0x${address.slice(2).toLowerCase().padStart(64, "0")}`;
    let logs = [];
    let logsError = null;
    try {
      const latestHex = await rpc(url, "eth_blockNumber", [], fetchImpl);
      const latest = BigInt(latestHex);
      const fromBlock = latest > HISTORY_BLOCKS ? latest - HISTORY_BLOCKS : 0n;
      const filter = { fromBlock: `0x${fromBlock.toString(16)}`, toBlock: "latest" };
      const incoming = await rpc(url, "eth_getLogs", [{ ...filter, topics: [TRANSFER_TOPIC, null, padded] }], fetchImpl);
      const outgoing = await rpc(url, "eth_getLogs", [{ ...filter, topics: [TRANSFER_TOPIC, padded] }], fetchImpl);
      logs = [...incoming || [], ...outgoing || []];
    } catch (err) {
      logsError = err;
    }
    const seen = /* @__PURE__ */ new Set();
    const tokenRows = [];
    for (const log of logs) {
      const row = parseTransferLog(log, address);
      if (!row) continue;
      const key = `${row.hash}:${log.logIndex ?? tokenRows.length}`;
      if (seen.has(key)) continue;
      seen.add(key);
      tokenRows.push(row);
    }
    if (logsError && !nativeRows.length && !tokenRows.length) {
      throw new Error(logsError?.message || "Ethereum history failed");
    }
    const rows = await withReceipts(url, [...nativeRows, ...tokenRows], fetchImpl, known);
    return {
      rows: rows.map(presentHistoryRow),
      contracts: collectTokenContracts(logs),
      endpoint: url,
      nativeNext: native.next
    };
  }
  async function readSepoliaHistory(address, options = {}) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error("Invalid Ethereum address");
    const { endpoint, fetchImpl } = optionsOf(options);
    let lastError;
    for (const url of candidateEndpoints(endpoint)) {
      try {
        return await readHistoryFrom(url, address, fetchImpl, options.known, options.nativePage);
      } catch (err) {
        lastError = err;
        const message = String(err?.message || "");
        if (message.includes("not Sepolia") || message.includes("Invalid Ethereum")) throw err;
      }
    }
    throw lastError;
  }
  function presentHistoryRow(row) {
    const base = {
      hash: row.hash,
      from: row.from,
      to: row.to,
      direction: row.direction,
      status: row.status,
      contract: row.contract || "",
      kind: row.kind,
      value: row.value.toString(),
      timestamp: Number(row.timestamp) || 0
    };
    if (row.kind === "eth") {
      return { ...base, display: formatChainUnits(row.value, 18), unit: "ETH" };
    }
    return { ...base, display: base.value, unit: "token" };
  }
  function decodeWord(hex, index) {
    const h = String(hex || "").replace(/^0x/, "");
    return BigInt(`0x${h.slice(index * 64, index * 64 + 64) || "0"}`);
  }
  function decodeAbiString(hex) {
    const h = String(hex || "").replace(/^0x/, "");
    if (!h) throw new Error("empty symbol");
    if (h.length === 64) {
      const bytes2 = [];
      for (let i = 0; i < h.length; i += 2) {
        const byte = Number.parseInt(h.slice(i, i + 2), 16);
        if (byte === 0) break;
        bytes2.push(byte);
      }
      const text2 = new TextDecoder().decode(Uint8Array.from(bytes2)).trim();
      if (!text2) throw new Error("empty symbol");
      return text2;
    }
    const length = Number(decodeWord(h, 1));
    const data = h.slice(128, 128 + length * 2);
    const bytes = [];
    for (let i = 0; i < data.length; i += 2) bytes.push(Number.parseInt(data.slice(i, i + 2), 16));
    const text = new TextDecoder().decode(Uint8Array.from(bytes)).trim();
    if (!text) throw new Error("empty symbol");
    return text;
  }
  async function ethCall(endpoint, to, data, fetchImpl) {
    const result = await rpc(endpoint, "eth_call", [{ to, data }, "latest"], fetchImpl);
    if (!result || result === "0x") throw new Error("Token call failed");
    return result;
  }
  var NATIVE_TOKEN_PLACEHOLDER = "0xfffffffffffffffffffffffffffffffffffffffe";
  function isListedToken(token) {
    const contract = String(token?.address_hash || token?.address || "").toLowerCase();
    const symbol = String(token?.symbol || "").trim();
    const decimals = Number(token?.decimals);
    if (token?.type && token.type !== "ERC-20") return null;
    if (!/^0x[0-9a-f]{40}$/.test(contract) || contract === NATIVE_TOKEN_PLACEHOLDER || contract === ZERO_ADDRESS) return null;
    if (!symbol || symbol.toUpperCase() === "ETH") return null;
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) return null;
    return { contract, symbol, decimals };
  }
  function parseExplorerTokens(body) {
    const rows = Array.isArray(body) ? body : body?.items || [];
    const tokens = [];
    for (const row of rows) {
      const info = isListedToken(row.token || row);
      if (!info) continue;
      const balance = BigInt(row.value || "0");
      if (balance <= 0n) continue;
      tokens.push({
        ...info,
        balance,
        display: formatChainUnits(balance, info.decimals)
      });
    }
    return tokens;
  }
  function parseExplorerTokenTransfers(body, wallet) {
    const rows = [];
    for (const tx of body?.items || []) {
      const info = isListedToken(tx.token);
      if (!info) continue;
      const value = BigInt(tx.total?.value || "0");
      if (value <= 0n || !(tx.tx_hash || tx.transaction_hash)) continue;
      const from = tx.from?.hash || "";
      const to = tx.to?.hash || "";
      rows.push({
        hash: tx.tx_hash || tx.transaction_hash,
        from,
        to,
        contract: info.contract,
        value,
        direction: transferDirection(wallet, from, to),
        status: "success",
        kind: "token",
        timestamp: Date.parse(tx.timestamp) || 0,
        display: formatChainUnits(value, info.decimals),
        unit: info.symbol
      });
    }
    return rows;
  }
  async function fetchSepoliaAssets(address, options = fetch) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) throw new Error("Invalid Ethereum address");
    const fetchImpl = typeof options === "function" ? options : options.fetchImpl || fetch;
    const page = typeof options === "function" ? null : options.page || null;
    const root = `https://eth-sepolia.blockscout.com/api/v2/addresses/${address}`;
    const transfersUrl = withExplorerPage(`${root}/token-transfers`, page);
    const [balances, transfers] = await Promise.allSettled([
      page ? Promise.resolve([]) : explorerGet(`${root}/token-balances`, fetchImpl),
      explorerGet(transfersUrl, fetchImpl)
    ]);
    return {
      tokens: balances.status === "fulfilled" ? parseExplorerTokens(balances.value) : [],
      rows: transfers.status === "fulfilled" ? parseExplorerTokenTransfers(transfers.value, address) : [],
      transfersNext: transfers.status === "fulfilled" ? explorerNextPage(transfers.value) : null
    };
  }
  async function explorerGet(url, fetchImpl) {
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetchImpl(url);
      if (res?.status === 429 && attempt < 2) {
        await sleep(400 * 2 ** attempt);
        continue;
      }
      break;
    }
    if (!res?.ok) throw new Error(`Ethereum assets failed (${res.status})`);
    return res.json();
  }
  async function readSepoliaToken(contract, wallet, options = {}) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(contract)) throw new Error("Invalid token contract");
    const { endpoint, fetchImpl } = optionsOf(options);
    const url = resolveSepoliaEndpoint(endpoint);
    await assertSepoliaChain(url, fetchImpl);
    const padded = wallet.slice(2).toLowerCase().padStart(64, "0");
    const [balanceHex, symbolHex, decimalsHex] = await Promise.all([
      ethCall(url, contract, `0x70a08231${padded}`, fetchImpl),
      ethCall(url, contract, "0x95d89b41", fetchImpl),
      ethCall(url, contract, "0x313ce567", fetchImpl)
    ]);
    const balance = decodeWord(balanceHex, 0);
    const decimals = Number(decodeWord(decimalsHex, 0));
    if (!Number.isInteger(decimals) || decimals < 0 || decimals > 36) throw new Error("Token decimals failed");
    const symbol = decodeAbiString(symbolHex);
    return {
      contract: contract.toLowerCase(),
      symbol,
      decimals,
      balance,
      display: formatChainUnits(balance, decimals)
    };
  }

  // src/networks/catalog.js
  var WALLET_NETWORKS = [
    { id: "platarium", name: "Platarium", asset: "PLP", account: "platarium" },
    { id: "ethereum", name: "Ethereum", asset: "ETH", account: "ethereum" },
    { id: "ton", name: "GRAM", asset: "GRAM", account: "ton" }
  ];
  function rowsFromAccounts(accounts) {
    return WALLET_NETWORKS.map((net) => ({
      id: net.id,
      name: net.name,
      asset: net.asset,
      address: String(accounts?.[net.account] || "")
    })).filter((row) => row.address);
  }

  // src/popup/account-data.js
  async function fetchAddressProfile(address) {
    const [balRes, txRes] = await Promise.all([
      api({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(address)}` }
      }).catch(() => null),
      api({
        method: "rpc",
        params: { path: `/pg-alltx/${encodeURIComponent(address)}` }
      }).catch(() => null)
    ]);
    const balanceRaw = balRes && typeof balRes === "object" && balRes !== null && "balance" in balRes ? balRes.balance : balRes;
    const balance = parseBalanceValue(balanceRaw);
    const txArr = Array.isArray(txRes) ? txRes : txRes?.transactions;
    const transactions = Array.isArray(txArr) ? txArr : [];
    const lockedUplp = Number(balRes?.locked_uplp ?? balRes?.lockedUplp ?? 0);
    const receivableUplp = Number(balRes?.receivable_uplp ?? balRes?.receivableUplp ?? 0);
    return {
      address,
      balance,
      transactions,
      lockedUplp: Number.isFinite(lockedUplp) ? lockedUplp : 0,
      receivableUplp: Number.isFinite(receivableUplp) ? receivableUplp : 0
    };
  }
  async function fetchAccountQuery(address) {
    const balRes = await api({
      method: "rpc",
      params: { path: `/pg-bal/${encodeURIComponent(address)}` }
    }).catch(() => null);
    let nonce = 0;
    let feeSpendable = 0;
    if (balRes && typeof balRes === "object" && balRes !== null) {
      const n = Number(balRes.nonce);
      if (Number.isFinite(n) && n >= 0) nonce = n;
      const feeField = Number(balRes.fee_spendable_uplp);
      if (Number.isFinite(feeField) && feeField >= 0) {
        feeSpendable = feeField;
      } else {
        const plp = Number(balRes.balance);
        const uplp = Number(balRes.uplp_balance);
        const b = Number.isFinite(plp) && plp >= 0 ? plp : 0;
        const u = Number.isFinite(uplp) && uplp >= 0 ? uplp : 0;
        feeSpendable = b + u;
      }
    }
    return { nonce, feeSpendable };
  }
  async function nextSigningNonce(address) {
    try {
      const data = await api({
        method: "rpc",
        params: {
          path: "/api/nonce/allocate",
          method: "POST",
          body: { address }
        }
      });
      const n = Number(data?.nonce);
      if (Number.isFinite(n) && n >= 0) return n;
    } catch {
    }
    const bal = await api({
      method: "rpc",
      params: { path: `/pg-bal/${encodeURIComponent(address)}` }
    }).catch(() => null);
    let next = Number(bal?.nonce);
    if (!Number.isFinite(next) || next < 0) next = 0;
    const txRes = await api({
      method: "rpc",
      params: { path: `/pg-alltx/${encodeURIComponent(address)}` }
    }).catch(() => null);
    const txs = Array.isArray(txRes) ? txRes : txRes?.transactions || [];
    for (const tx of txs) {
      const block = Number(tx?.blockNumber);
      if (Number.isFinite(block) && block > 0) continue;
      const n = Number(tx?.nonce);
      if (Number.isFinite(n) && n >= next) next = n + 1;
    }
    return next;
  }
  async function releaseSigningNonce(address, nonce) {
    if (!address || !Number.isFinite(Number(nonce))) return;
    await api({
      method: "rpc",
      params: {
        path: "/api/nonce/release",
        method: "POST",
        body: { address, nonce: Number(nonce) }
      }
    }).catch(() => {
    });
  }
  async function syncSendAccountState(address) {
    const nonceEl = $("tx-nonce");
    const feeEl = $("send-fee-available");
    if (!address) return { nonce: 0, feeSpendable: 0 };
    try {
      const { nonce, feeSpendable } = await session.fetchAccountQuery(address);
      if (nonceEl) nonceEl.value = String(nonce);
      if (feeEl) {
        feeEl.textContent = t("send.feeAvailable", { amount: String(feeSpendable) });
      }
      return { nonce, feeSpendable };
    } catch {
      if (nonceEl) nonceEl.value = "0";
      if (feeEl) feeEl.textContent = t("send.feeAvailable", { amount: "0" });
      return { nonce: 0, feeSpendable: 0 };
    }
  }
  async function getSelectedId2() {
    const { [session.SELECT_KEY]: id } = await chrome.storage.local.get(session.SELECT_KEY);
    return id || null;
  }
  async function setSelectedId2(id) {
    await chrome.storage.local.set({ [session.SELECT_KEY]: id });
  }
  function showMain(on) {
    session.showPanel(on ? "panel-main" : "panel-unlock");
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
    const rpc2 = $("rpc-url").value.trim();
    $("network-label").textContent = rpc2 ? session.shortHost(rpc2) : t("wallet.network");
  }
  async function refreshHeroBalance(hook = "visible") {
    await session.refreshHomePage(hook);
  }
  async function readBalanceCache(walletId) {
    if (!walletId) return null;
    const stored = await chrome.storage.local.get(session.BALANCE_CACHE_KEY);
    const book = stored[session.BALANCE_CACHE_KEY];
    const entry = book && typeof book === "object" ? book[walletId] : null;
    if (!entry || typeof entry !== "object") return null;
    return entry;
  }
  function applyBalanceCache(entry) {
    if (!entry) return;
    if (entry.ethereum?.status === "ok") session.networkAssets.ethereum = { ...session.networkAssets.ethereum, ...entry.ethereum };
    if (entry.ton?.status === "ok") session.networkAssets.ton = { ...session.networkAssets.ton, ...entry.ton };
    if (Array.isArray(entry.tokens)) session.networkAssets.tokens = entry.tokens;
    if (Array.isArray(entry.jettons)) session.networkAssets.jettons = entry.jettons;
    if (entry.ethereumHistory?.status === "ok") session.ethereumHistory = entry.ethereumHistory;
    if (entry.tonHistory?.status === "ok") session.tonHistory = entry.tonHistory;
    if (entry.usdPrices) session.usdPrices = { ...session.usdPrices, ...entry.usdPrices };
    if (entry.usdChanges) session.usdChanges = { ...session.usdChanges, ...entry.usdChanges };
  }
  async function writeBalanceCache(walletId) {
    if (!walletId || !session.homePageData?.address) return;
    const stored = await chrome.storage.local.get(session.BALANCE_CACHE_KEY);
    const book = stored[session.BALANCE_CACHE_KEY] && typeof stored[session.BALANCE_CACHE_KEY] === "object" ? stored[session.BALANCE_CACHE_KEY] : {};
    const prev = book[walletId] && typeof book[walletId] === "object" ? book[walletId] : {};
    book[walletId] = {
      savedAt: Date.now(),
      profile: {
        address: session.homePageData.address,
        balance: session.homePageData.balance,
        transactions: session.homePageData.transactions || [],
        lockedUplp: session.homePageData.lockedUplp || 0,
        receivableUplp: session.homePageData.receivableUplp || 0
      },
      ethereum: session.networkAssets.ethereum.status === "ok" ? session.networkAssets.ethereum : prev.ethereum,
      ton: session.networkAssets.ton.status === "ok" ? session.networkAssets.ton : prev.ton,
      tokens: session.networkAssets.tokens || [],
      jettons: session.networkAssets.jettons || [],
      ethereumHistory: session.ethereumHistory.status === "ok" ? session.ethereumHistory : prev.ethereumHistory,
      tonHistory: session.tonHistory.status === "ok" ? session.tonHistory : prev.tonHistory,
      usdPrices: session.usdPrices,
      usdChanges: session.usdChanges
    };
    session.balanceFetchedAt.set(walletId, book[walletId].savedAt);
    await chrome.storage.local.set({ [session.BALANCE_CACHE_KEY]: book });
  }
  function resetChainBalances() {
    session.networkAssets.ethereum = {
      ...session.networkAssets.ethereum,
      status: "loading",
      display: "\u2026",
      address: "",
      error: ""
    };
    session.networkAssets.ton = {
      ...session.networkAssets.ton,
      status: "loading",
      display: "\u2026",
      address: "",
      error: ""
    };
    session.networkAssets.tokens = [];
    session.networkAssets.jettons = [];
    session.ethereumHistory = { status: "idle", rows: [], error: "", address: "" };
    session.tonHistory = { status: "idle", rows: [], error: "", address: "" };
  }
  function formatBalanceDisplay(raw) {
    const plp = formatUplpAsPlp(parseBalanceValue(raw), 8);
    return plp === "0" || plp ? plp : session.ZERO_BALANCE;
  }
  function showSetupRequired() {
    session.showPanel("panel-setup-required");
    const hint = $("onboarding-url-hint");
    if (hint) {
      hint.textContent = `${chrome.runtime.getURL("home.html")}#/onboarding`;
    }
  }
  async function refreshUnlockState(hook = "visible") {
    try {
      const r = await api({ method: "isUnlocked" });
      const list = await api({ method: "listWallets" });
      const hasWallets = list.length > 0;
      if (!hasWallets) {
        session.showSetupRequired();
        await session.maybeShowSiteAuthOverlay();
        return;
      }
      if (r.unlocked) {
        session.showPanel("panel-main");
        session.watchAutoLock();
        if (hook === "unlock") session.markWalletActive();
        await session.maybeShowSiteAuthOverlay();
        await session.loadRpcField();
        session.updateNetworkPill();
        await session.refreshWallets();
        void session.refreshHeroBalance(hook).catch((err) => {
          console.error("Platarium: balance refresh failed", err);
        });
      } else {
        session.hideSeedReveal();
        session.showPanel("panel-unlock");
        session.initPinGate();
      }
      await session.maybeShowSiteAuthOverlay();
    } catch (e) {
      console.error("Platarium: refreshUnlockState failed", e);
      session.hideSeedReveal();
      session.showPanel("panel-unlock");
      session.initPinGate();
    }
  }
  async function loadRpcField() {
    const s = await api({ method: "getSettings" });
    $("rpc-url").value = s.rpcBaseUrl || "";
    const sepolia = $("sepolia-rpc-url");
    if (sepolia) sepolia.value = s.sepoliaRpcUrl == null ? DEFAULT_SEPOLIA_RPC : s.sepoliaRpcUrl;
    const ton = $("ton-rpc-url");
    const savedTon = typeof s.tonRpcUrl === "string" ? s.tonRpcUrl.trim() : "";
    let savedHost = "";
    try {
      savedHost = savedTon ? new URL(savedTon).hostname.toLowerCase() : "";
    } catch {
      savedHost = "";
    }
    const legacyTon = !savedTon || savedHost === "toncenter.com" || savedHost === "www.toncenter.com";
    if (ton) ton.value = legacyTon ? DEFAULT_TON_API : savedTon;
  }
  async function refreshWallets2() {
    const list = await api({ method: "listWallets" });
    const sel = $("wallet-select");
    sel.innerHTML = "";
    let cur = await session.getSelectedId();
    if (cur && !list.some((w2) => w2.id === cur)) cur = null;
    for (const w2 of list) {
      const o = document.createElement("option");
      o.value = w2.id;
      o.textContent = `${w2.name}`;
      if (w2.id === cur) o.selected = true;
      sel.appendChild(o);
    }
    if (list.length && !sel.value) {
      await session.setSelectedId(list[0].id);
      sel.value = list[0].id;
    }
    const wid = sel.value;
    const w = list.find((x) => x.id === wid);
    session.updateHomeProfile(w);
  }
  function updateHomeProfile2(wallet) {
    const avatar = $("home-avatar");
    const nameEl = $("home-account-name");
    const addrShort = $("home-addr-short");
    if (avatar) avatar.textContent = initialsFromName(wallet?.name);
    if (nameEl) nameEl.textContent = wallet?.name || t("wallet.noAccountSelected");
    if (addrShort) {
      addrShort.textContent = wallet?.address ? shortAddress(wallet.address) : "-";
    }
    void session.loadHomeNetworks(wallet);
  }
  async function loadHomeNetworks(wallet) {
    const list = $("home-networks");
    if (!list) return;
    if (!wallet?.id) {
      list.innerHTML = "";
      return;
    }
    try {
      const nets = await api({ method: "networkAccounts", params: { walletId: wallet.id } });
      renderNetworkList(list, rowsFromAccounts(nets));
    } catch {
      list.innerHTML = "";
    }
  }
  Object.assign(session, {
    fetchAddressProfile,
    fetchAccountQuery,
    nextSigningNonce,
    releaseSigningNonce,
    syncSendAccountState,
    getSelectedId: getSelectedId2,
    setSelectedId: setSelectedId2,
    showMain,
    shortHost,
    updateNetworkPill,
    refreshHeroBalance,
    readBalanceCache,
    applyBalanceCache,
    writeBalanceCache,
    resetChainBalances,
    formatBalanceDisplay,
    showSetupRequired,
    refreshUnlockState,
    loadRpcField,
    refreshWallets: refreshWallets2,
    updateHomeProfile: updateHomeProfile2,
    loadHomeNetworks
  });

  // node_modules/@noble/hashes/esm/utils.js
  function isBytes(a) {
    return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
  }
  function anumber(n) {
    if (!Number.isSafeInteger(n) || n < 0)
      throw new Error("positive integer expected, got " + n);
  }
  function abytes(b, ...lengths) {
    if (!isBytes(b))
      throw new Error("Uint8Array expected");
    if (lengths.length > 0 && !lengths.includes(b.length))
      throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
  }
  function ahash(h) {
    if (typeof h !== "function" || typeof h.create !== "function")
      throw new Error("Hash should be wrapped by utils.createHasher");
    anumber(h.outputLen);
    anumber(h.blockLen);
  }
  function aexists(instance, checkFinished = true) {
    if (instance.destroyed)
      throw new Error("Hash instance has been destroyed");
    if (checkFinished && instance.finished)
      throw new Error("Hash#digest() has already been called");
  }
  function aoutput(out, instance) {
    abytes(out);
    const min = instance.outputLen;
    if (out.length < min) {
      throw new Error("digestInto() expects output buffer of length at least " + min);
    }
  }
  function u32(arr) {
    return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
  }
  function clean(...arrays) {
    for (let i = 0; i < arrays.length; i++) {
      arrays[i].fill(0);
    }
  }
  function createView(arr) {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  function rotr(word, shift) {
    return word << 32 - shift | word >>> shift;
  }
  var isLE = /* @__PURE__ */ (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
  function byteSwap(word) {
    return word << 24 & 4278190080 | word << 8 & 16711680 | word >>> 8 & 65280 | word >>> 24 & 255;
  }
  function byteSwap32(arr) {
    for (let i = 0; i < arr.length; i++) {
      arr[i] = byteSwap(arr[i]);
    }
    return arr;
  }
  var swap32IfBE = isLE ? (u) => u : byteSwap32;
  function utf8ToBytes(str) {
    if (typeof str !== "string")
      throw new Error("string expected");
    return new Uint8Array(new TextEncoder().encode(str));
  }
  function toBytes(data) {
    if (typeof data === "string")
      data = utf8ToBytes(data);
    abytes(data);
    return data;
  }
  function kdfInputToBytes(data) {
    if (typeof data === "string")
      data = utf8ToBytes(data);
    abytes(data);
    return data;
  }
  function checkOpts(defaults, opts) {
    if (opts !== void 0 && {}.toString.call(opts) !== "[object Object]")
      throw new Error("options should be object or undefined");
    const merged = Object.assign(defaults, opts);
    return merged;
  }
  var Hash = class {
  };
  function createHasher(hashCons) {
    const hashC = (msg) => hashCons().update(toBytes(msg)).digest();
    const tmp = hashCons();
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.create = () => hashCons();
    return hashC;
  }

  // node_modules/@noble/hashes/esm/hmac.js
  var HMAC = class extends Hash {
    constructor(hash, _key) {
      super();
      this.finished = false;
      this.destroyed = false;
      ahash(hash);
      const key = toBytes(_key);
      this.iHash = hash.create();
      if (typeof this.iHash.update !== "function")
        throw new Error("Expected instance of class which extends utils.Hash");
      this.blockLen = this.iHash.blockLen;
      this.outputLen = this.iHash.outputLen;
      const blockLen = this.blockLen;
      const pad = new Uint8Array(blockLen);
      pad.set(key.length > blockLen ? hash.create().update(key).digest() : key);
      for (let i = 0; i < pad.length; i++)
        pad[i] ^= 54;
      this.iHash.update(pad);
      this.oHash = hash.create();
      for (let i = 0; i < pad.length; i++)
        pad[i] ^= 54 ^ 92;
      this.oHash.update(pad);
      clean(pad);
    }
    update(buf) {
      aexists(this);
      this.iHash.update(buf);
      return this;
    }
    digestInto(out) {
      aexists(this);
      abytes(out, this.outputLen);
      this.finished = true;
      this.iHash.digestInto(out);
      this.oHash.update(out);
      this.oHash.digestInto(out);
      this.destroy();
    }
    digest() {
      const out = new Uint8Array(this.oHash.outputLen);
      this.digestInto(out);
      return out;
    }
    _cloneInto(to) {
      to || (to = Object.create(Object.getPrototypeOf(this), {}));
      const { oHash, iHash, finished, destroyed, blockLen, outputLen } = this;
      to = to;
      to.finished = finished;
      to.destroyed = destroyed;
      to.blockLen = blockLen;
      to.outputLen = outputLen;
      to.oHash = oHash._cloneInto(to.oHash);
      to.iHash = iHash._cloneInto(to.iHash);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
    destroy() {
      this.destroyed = true;
      this.oHash.destroy();
      this.iHash.destroy();
    }
  };
  var hmac = (hash, key, message) => new HMAC(hash, key).update(message).digest();
  hmac.create = (hash, key) => new HMAC(hash, key);

  // node_modules/@noble/hashes/esm/pbkdf2.js
  function pbkdf2Init(hash, _password, _salt, _opts) {
    ahash(hash);
    const opts = checkOpts({ dkLen: 32, asyncTick: 10 }, _opts);
    const { c, dkLen, asyncTick } = opts;
    anumber(c);
    anumber(dkLen);
    anumber(asyncTick);
    if (c < 1)
      throw new Error("iterations (c) should be >= 1");
    const password = kdfInputToBytes(_password);
    const salt = kdfInputToBytes(_salt);
    const DK = new Uint8Array(dkLen);
    const PRF = hmac.create(hash, password);
    const PRFSalt = PRF._cloneInto().update(salt);
    return { c, dkLen, asyncTick, DK, PRF, PRFSalt };
  }
  function pbkdf2Output(PRF, PRFSalt, DK, prfW, u) {
    PRF.destroy();
    PRFSalt.destroy();
    if (prfW)
      prfW.destroy();
    clean(u);
    return DK;
  }
  function pbkdf2(hash, password, salt, opts) {
    const { c, dkLen, DK, PRF, PRFSalt } = pbkdf2Init(hash, password, salt, opts);
    let prfW;
    const arr = new Uint8Array(4);
    const view = createView(arr);
    const u = new Uint8Array(PRF.outputLen);
    for (let ti = 1, pos = 0; pos < dkLen; ti++, pos += PRF.outputLen) {
      const Ti = DK.subarray(pos, pos + PRF.outputLen);
      view.setInt32(0, ti, false);
      (prfW = PRFSalt._cloneInto(prfW)).update(arr).digestInto(u);
      Ti.set(u.subarray(0, Ti.length));
      for (let ui = 1; ui < c; ui++) {
        PRF._cloneInto(prfW).update(u).digestInto(u);
        for (let i = 0; i < Ti.length; i++)
          Ti[i] ^= u[i];
      }
    }
    return pbkdf2Output(PRF, PRFSalt, DK, prfW, u);
  }

  // node_modules/@noble/hashes/esm/_md.js
  function setBigUint64(view, byteOffset, value, isLE2) {
    if (typeof view.setBigUint64 === "function")
      return view.setBigUint64(byteOffset, value, isLE2);
    const _32n2 = BigInt(32);
    const _u32_max = BigInt(4294967295);
    const wh = Number(value >> _32n2 & _u32_max);
    const wl = Number(value & _u32_max);
    const h = isLE2 ? 4 : 0;
    const l = isLE2 ? 0 : 4;
    view.setUint32(byteOffset + h, wh, isLE2);
    view.setUint32(byteOffset + l, wl, isLE2);
  }
  function Chi(a, b, c) {
    return a & b ^ ~a & c;
  }
  function Maj(a, b, c) {
    return a & b ^ a & c ^ b & c;
  }
  var HashMD = class extends Hash {
    constructor(blockLen, outputLen, padOffset, isLE2) {
      super();
      this.finished = false;
      this.length = 0;
      this.pos = 0;
      this.destroyed = false;
      this.blockLen = blockLen;
      this.outputLen = outputLen;
      this.padOffset = padOffset;
      this.isLE = isLE2;
      this.buffer = new Uint8Array(blockLen);
      this.view = createView(this.buffer);
    }
    update(data) {
      aexists(this);
      data = toBytes(data);
      abytes(data);
      const { view, buffer, blockLen } = this;
      const len = data.length;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        if (take === blockLen) {
          const dataView = createView(data);
          for (; blockLen <= len - pos; pos += blockLen)
            this.process(dataView, pos);
          continue;
        }
        buffer.set(data.subarray(pos, pos + take), this.pos);
        this.pos += take;
        pos += take;
        if (this.pos === blockLen) {
          this.process(view, 0);
          this.pos = 0;
        }
      }
      this.length += data.length;
      this.roundClean();
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const { buffer, view, blockLen, isLE: isLE2 } = this;
      let { pos } = this;
      buffer[pos++] = 128;
      clean(this.buffer.subarray(pos));
      if (this.padOffset > blockLen - pos) {
        this.process(view, 0);
        pos = 0;
      }
      for (let i = pos; i < blockLen; i++)
        buffer[i] = 0;
      setBigUint64(view, blockLen - 8, BigInt(this.length * 8), isLE2);
      this.process(view, 0);
      const oview = createView(out);
      const len = this.outputLen;
      if (len % 4)
        throw new Error("_sha2: outputLen should be aligned to 32bit");
      const outLen = len / 4;
      const state = this.get();
      if (outLen > state.length)
        throw new Error("_sha2: outputLen bigger than state");
      for (let i = 0; i < outLen; i++)
        oview.setUint32(4 * i, state[i], isLE2);
    }
    digest() {
      const { buffer, outputLen } = this;
      this.digestInto(buffer);
      const res = buffer.slice(0, outputLen);
      this.destroy();
      return res;
    }
    _cloneInto(to) {
      to || (to = new this.constructor());
      to.set(...this.get());
      const { blockLen, buffer, length, finished, destroyed, pos } = this;
      to.destroyed = destroyed;
      to.finished = finished;
      to.length = length;
      to.pos = pos;
      if (length % blockLen)
        to.buffer.set(buffer);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
  };
  var SHA256_IV = /* @__PURE__ */ Uint32Array.from([
    1779033703,
    3144134277,
    1013904242,
    2773480762,
    1359893119,
    2600822924,
    528734635,
    1541459225
  ]);
  var SHA512_IV = /* @__PURE__ */ Uint32Array.from([
    1779033703,
    4089235720,
    3144134277,
    2227873595,
    1013904242,
    4271175723,
    2773480762,
    1595750129,
    1359893119,
    2917565137,
    2600822924,
    725511199,
    528734635,
    4215389547,
    1541459225,
    327033209
  ]);

  // node_modules/@noble/hashes/esm/_u64.js
  var U32_MASK64 = /* @__PURE__ */ BigInt(2 ** 32 - 1);
  var _32n = /* @__PURE__ */ BigInt(32);
  function fromBig(n, le = false) {
    if (le)
      return { h: Number(n & U32_MASK64), l: Number(n >> _32n & U32_MASK64) };
    return { h: Number(n >> _32n & U32_MASK64) | 0, l: Number(n & U32_MASK64) | 0 };
  }
  function split(lst, le = false) {
    const len = lst.length;
    let Ah = new Uint32Array(len);
    let Al = new Uint32Array(len);
    for (let i = 0; i < len; i++) {
      const { h, l } = fromBig(lst[i], le);
      [Ah[i], Al[i]] = [h, l];
    }
    return [Ah, Al];
  }
  var shrSH = (h, _l, s) => h >>> s;
  var shrSL = (h, l, s) => h << 32 - s | l >>> s;
  var rotrSH = (h, l, s) => h >>> s | l << 32 - s;
  var rotrSL = (h, l, s) => h << 32 - s | l >>> s;
  var rotrBH = (h, l, s) => h << 64 - s | l >>> s - 32;
  var rotrBL = (h, l, s) => h >>> s - 32 | l << 64 - s;
  var rotlSH = (h, l, s) => h << s | l >>> 32 - s;
  var rotlSL = (h, l, s) => l << s | h >>> 32 - s;
  var rotlBH = (h, l, s) => l << s - 32 | h >>> 64 - s;
  var rotlBL = (h, l, s) => h << s - 32 | l >>> 64 - s;
  function add(Ah, Al, Bh, Bl) {
    const l = (Al >>> 0) + (Bl >>> 0);
    return { h: Ah + Bh + (l / 2 ** 32 | 0) | 0, l: l | 0 };
  }
  var add3L = (Al, Bl, Cl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0);
  var add3H = (low, Ah, Bh, Ch) => Ah + Bh + Ch + (low / 2 ** 32 | 0) | 0;
  var add4L = (Al, Bl, Cl, Dl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0);
  var add4H = (low, Ah, Bh, Ch, Dh) => Ah + Bh + Ch + Dh + (low / 2 ** 32 | 0) | 0;
  var add5L = (Al, Bl, Cl, Dl, El) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0) + (El >>> 0);
  var add5H = (low, Ah, Bh, Ch, Dh, Eh) => Ah + Bh + Ch + Dh + Eh + (low / 2 ** 32 | 0) | 0;

  // node_modules/@noble/hashes/esm/sha2.js
  var SHA256_K = /* @__PURE__ */ Uint32Array.from([
    1116352408,
    1899447441,
    3049323471,
    3921009573,
    961987163,
    1508970993,
    2453635748,
    2870763221,
    3624381080,
    310598401,
    607225278,
    1426881987,
    1925078388,
    2162078206,
    2614888103,
    3248222580,
    3835390401,
    4022224774,
    264347078,
    604807628,
    770255983,
    1249150122,
    1555081692,
    1996064986,
    2554220882,
    2821834349,
    2952996808,
    3210313671,
    3336571891,
    3584528711,
    113926993,
    338241895,
    666307205,
    773529912,
    1294757372,
    1396182291,
    1695183700,
    1986661051,
    2177026350,
    2456956037,
    2730485921,
    2820302411,
    3259730800,
    3345764771,
    3516065817,
    3600352804,
    4094571909,
    275423344,
    430227734,
    506948616,
    659060556,
    883997877,
    958139571,
    1322822218,
    1537002063,
    1747873779,
    1955562222,
    2024104815,
    2227730452,
    2361852424,
    2428436474,
    2756734187,
    3204031479,
    3329325298
  ]);
  var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
  var SHA256 = class extends HashMD {
    constructor(outputLen = 32) {
      super(64, outputLen, 8, false);
      this.A = SHA256_IV[0] | 0;
      this.B = SHA256_IV[1] | 0;
      this.C = SHA256_IV[2] | 0;
      this.D = SHA256_IV[3] | 0;
      this.E = SHA256_IV[4] | 0;
      this.F = SHA256_IV[5] | 0;
      this.G = SHA256_IV[6] | 0;
      this.H = SHA256_IV[7] | 0;
    }
    get() {
      const { A, B, C, D, E, F, G, H } = this;
      return [A, B, C, D, E, F, G, H];
    }
    // prettier-ignore
    set(A, B, C, D, E, F, G, H) {
      this.A = A | 0;
      this.B = B | 0;
      this.C = C | 0;
      this.D = D | 0;
      this.E = E | 0;
      this.F = F | 0;
      this.G = G | 0;
      this.H = H | 0;
    }
    process(view, offset) {
      for (let i = 0; i < 16; i++, offset += 4)
        SHA256_W[i] = view.getUint32(offset, false);
      for (let i = 16; i < 64; i++) {
        const W15 = SHA256_W[i - 15];
        const W2 = SHA256_W[i - 2];
        const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
        const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
        SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
      }
      let { A, B, C, D, E, F, G, H } = this;
      for (let i = 0; i < 64; i++) {
        const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
        const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0;
        const sigma0 = rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22);
        const T2 = sigma0 + Maj(A, B, C) | 0;
        H = G;
        G = F;
        F = E;
        E = D + T1 | 0;
        D = C;
        C = B;
        B = A;
        A = T1 + T2 | 0;
      }
      A = A + this.A | 0;
      B = B + this.B | 0;
      C = C + this.C | 0;
      D = D + this.D | 0;
      E = E + this.E | 0;
      F = F + this.F | 0;
      G = G + this.G | 0;
      H = H + this.H | 0;
      this.set(A, B, C, D, E, F, G, H);
    }
    roundClean() {
      clean(SHA256_W);
    }
    destroy() {
      this.set(0, 0, 0, 0, 0, 0, 0, 0);
      clean(this.buffer);
    }
  };
  var K512 = /* @__PURE__ */ (() => split([
    "0x428a2f98d728ae22",
    "0x7137449123ef65cd",
    "0xb5c0fbcfec4d3b2f",
    "0xe9b5dba58189dbbc",
    "0x3956c25bf348b538",
    "0x59f111f1b605d019",
    "0x923f82a4af194f9b",
    "0xab1c5ed5da6d8118",
    "0xd807aa98a3030242",
    "0x12835b0145706fbe",
    "0x243185be4ee4b28c",
    "0x550c7dc3d5ffb4e2",
    "0x72be5d74f27b896f",
    "0x80deb1fe3b1696b1",
    "0x9bdc06a725c71235",
    "0xc19bf174cf692694",
    "0xe49b69c19ef14ad2",
    "0xefbe4786384f25e3",
    "0x0fc19dc68b8cd5b5",
    "0x240ca1cc77ac9c65",
    "0x2de92c6f592b0275",
    "0x4a7484aa6ea6e483",
    "0x5cb0a9dcbd41fbd4",
    "0x76f988da831153b5",
    "0x983e5152ee66dfab",
    "0xa831c66d2db43210",
    "0xb00327c898fb213f",
    "0xbf597fc7beef0ee4",
    "0xc6e00bf33da88fc2",
    "0xd5a79147930aa725",
    "0x06ca6351e003826f",
    "0x142929670a0e6e70",
    "0x27b70a8546d22ffc",
    "0x2e1b21385c26c926",
    "0x4d2c6dfc5ac42aed",
    "0x53380d139d95b3df",
    "0x650a73548baf63de",
    "0x766a0abb3c77b2a8",
    "0x81c2c92e47edaee6",
    "0x92722c851482353b",
    "0xa2bfe8a14cf10364",
    "0xa81a664bbc423001",
    "0xc24b8b70d0f89791",
    "0xc76c51a30654be30",
    "0xd192e819d6ef5218",
    "0xd69906245565a910",
    "0xf40e35855771202a",
    "0x106aa07032bbd1b8",
    "0x19a4c116b8d2d0c8",
    "0x1e376c085141ab53",
    "0x2748774cdf8eeb99",
    "0x34b0bcb5e19b48a8",
    "0x391c0cb3c5c95a63",
    "0x4ed8aa4ae3418acb",
    "0x5b9cca4f7763e373",
    "0x682e6ff3d6b2b8a3",
    "0x748f82ee5defb2fc",
    "0x78a5636f43172f60",
    "0x84c87814a1f0ab72",
    "0x8cc702081a6439ec",
    "0x90befffa23631e28",
    "0xa4506cebde82bde9",
    "0xbef9a3f7b2c67915",
    "0xc67178f2e372532b",
    "0xca273eceea26619c",
    "0xd186b8c721c0c207",
    "0xeada7dd6cde0eb1e",
    "0xf57d4f7fee6ed178",
    "0x06f067aa72176fba",
    "0x0a637dc5a2c898a6",
    "0x113f9804bef90dae",
    "0x1b710b35131c471b",
    "0x28db77f523047d84",
    "0x32caab7b40c72493",
    "0x3c9ebe0a15c9bebc",
    "0x431d67c49c100d4c",
    "0x4cc5d4becb3e42b6",
    "0x597f299cfc657e2a",
    "0x5fcb6fab3ad6faec",
    "0x6c44198c4a475817"
  ].map((n) => BigInt(n))))();
  var SHA512_Kh = /* @__PURE__ */ (() => K512[0])();
  var SHA512_Kl = /* @__PURE__ */ (() => K512[1])();
  var SHA512_W_H = /* @__PURE__ */ new Uint32Array(80);
  var SHA512_W_L = /* @__PURE__ */ new Uint32Array(80);
  var SHA512 = class extends HashMD {
    constructor(outputLen = 64) {
      super(128, outputLen, 16, false);
      this.Ah = SHA512_IV[0] | 0;
      this.Al = SHA512_IV[1] | 0;
      this.Bh = SHA512_IV[2] | 0;
      this.Bl = SHA512_IV[3] | 0;
      this.Ch = SHA512_IV[4] | 0;
      this.Cl = SHA512_IV[5] | 0;
      this.Dh = SHA512_IV[6] | 0;
      this.Dl = SHA512_IV[7] | 0;
      this.Eh = SHA512_IV[8] | 0;
      this.El = SHA512_IV[9] | 0;
      this.Fh = SHA512_IV[10] | 0;
      this.Fl = SHA512_IV[11] | 0;
      this.Gh = SHA512_IV[12] | 0;
      this.Gl = SHA512_IV[13] | 0;
      this.Hh = SHA512_IV[14] | 0;
      this.Hl = SHA512_IV[15] | 0;
    }
    // prettier-ignore
    get() {
      const { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
      return [Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl];
    }
    // prettier-ignore
    set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl) {
      this.Ah = Ah | 0;
      this.Al = Al | 0;
      this.Bh = Bh | 0;
      this.Bl = Bl | 0;
      this.Ch = Ch | 0;
      this.Cl = Cl | 0;
      this.Dh = Dh | 0;
      this.Dl = Dl | 0;
      this.Eh = Eh | 0;
      this.El = El | 0;
      this.Fh = Fh | 0;
      this.Fl = Fl | 0;
      this.Gh = Gh | 0;
      this.Gl = Gl | 0;
      this.Hh = Hh | 0;
      this.Hl = Hl | 0;
    }
    process(view, offset) {
      for (let i = 0; i < 16; i++, offset += 4) {
        SHA512_W_H[i] = view.getUint32(offset);
        SHA512_W_L[i] = view.getUint32(offset += 4);
      }
      for (let i = 16; i < 80; i++) {
        const W15h = SHA512_W_H[i - 15] | 0;
        const W15l = SHA512_W_L[i - 15] | 0;
        const s0h = rotrSH(W15h, W15l, 1) ^ rotrSH(W15h, W15l, 8) ^ shrSH(W15h, W15l, 7);
        const s0l = rotrSL(W15h, W15l, 1) ^ rotrSL(W15h, W15l, 8) ^ shrSL(W15h, W15l, 7);
        const W2h = SHA512_W_H[i - 2] | 0;
        const W2l = SHA512_W_L[i - 2] | 0;
        const s1h = rotrSH(W2h, W2l, 19) ^ rotrBH(W2h, W2l, 61) ^ shrSH(W2h, W2l, 6);
        const s1l = rotrSL(W2h, W2l, 19) ^ rotrBL(W2h, W2l, 61) ^ shrSL(W2h, W2l, 6);
        const SUMl = add4L(s0l, s1l, SHA512_W_L[i - 7], SHA512_W_L[i - 16]);
        const SUMh = add4H(SUMl, s0h, s1h, SHA512_W_H[i - 7], SHA512_W_H[i - 16]);
        SHA512_W_H[i] = SUMh | 0;
        SHA512_W_L[i] = SUMl | 0;
      }
      let { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
      for (let i = 0; i < 80; i++) {
        const sigma1h = rotrSH(Eh, El, 14) ^ rotrSH(Eh, El, 18) ^ rotrBH(Eh, El, 41);
        const sigma1l = rotrSL(Eh, El, 14) ^ rotrSL(Eh, El, 18) ^ rotrBL(Eh, El, 41);
        const CHIh = Eh & Fh ^ ~Eh & Gh;
        const CHIl = El & Fl ^ ~El & Gl;
        const T1ll = add5L(Hl, sigma1l, CHIl, SHA512_Kl[i], SHA512_W_L[i]);
        const T1h = add5H(T1ll, Hh, sigma1h, CHIh, SHA512_Kh[i], SHA512_W_H[i]);
        const T1l = T1ll | 0;
        const sigma0h = rotrSH(Ah, Al, 28) ^ rotrBH(Ah, Al, 34) ^ rotrBH(Ah, Al, 39);
        const sigma0l = rotrSL(Ah, Al, 28) ^ rotrBL(Ah, Al, 34) ^ rotrBL(Ah, Al, 39);
        const MAJh = Ah & Bh ^ Ah & Ch ^ Bh & Ch;
        const MAJl = Al & Bl ^ Al & Cl ^ Bl & Cl;
        Hh = Gh | 0;
        Hl = Gl | 0;
        Gh = Fh | 0;
        Gl = Fl | 0;
        Fh = Eh | 0;
        Fl = El | 0;
        ({ h: Eh, l: El } = add(Dh | 0, Dl | 0, T1h | 0, T1l | 0));
        Dh = Ch | 0;
        Dl = Cl | 0;
        Ch = Bh | 0;
        Cl = Bl | 0;
        Bh = Ah | 0;
        Bl = Al | 0;
        const All = add3L(T1l, sigma0l, MAJl);
        Ah = add3H(All, T1h, sigma0h, MAJh);
        Al = All | 0;
      }
      ({ h: Ah, l: Al } = add(this.Ah | 0, this.Al | 0, Ah | 0, Al | 0));
      ({ h: Bh, l: Bl } = add(this.Bh | 0, this.Bl | 0, Bh | 0, Bl | 0));
      ({ h: Ch, l: Cl } = add(this.Ch | 0, this.Cl | 0, Ch | 0, Cl | 0));
      ({ h: Dh, l: Dl } = add(this.Dh | 0, this.Dl | 0, Dh | 0, Dl | 0));
      ({ h: Eh, l: El } = add(this.Eh | 0, this.El | 0, Eh | 0, El | 0));
      ({ h: Fh, l: Fl } = add(this.Fh | 0, this.Fl | 0, Fh | 0, Fl | 0));
      ({ h: Gh, l: Gl } = add(this.Gh | 0, this.Gl | 0, Gh | 0, Gl | 0));
      ({ h: Hh, l: Hl } = add(this.Hh | 0, this.Hl | 0, Hh | 0, Hl | 0));
      this.set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl);
    }
    roundClean() {
      clean(SHA512_W_H, SHA512_W_L);
    }
    destroy() {
      clean(this.buffer);
      this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    }
  };
  var sha256 = /* @__PURE__ */ createHasher(() => new SHA256());
  var sha512 = /* @__PURE__ */ createHasher(() => new SHA512());

  // node_modules/@scure/base/lib/esm/index.js
  function isBytes2(a) {
    return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
  }
  function isArrayOf(isString, arr) {
    if (!Array.isArray(arr))
      return false;
    if (arr.length === 0)
      return true;
    if (isString) {
      return arr.every((item) => typeof item === "string");
    } else {
      return arr.every((item) => Number.isSafeInteger(item));
    }
  }
  function afn(input) {
    if (typeof input !== "function")
      throw new Error("function expected");
    return true;
  }
  function astr(label, input) {
    if (typeof input !== "string")
      throw new Error(`${label}: string expected`);
    return true;
  }
  function anumber2(n) {
    if (!Number.isSafeInteger(n))
      throw new Error(`invalid integer: ${n}`);
  }
  function aArr(input) {
    if (!Array.isArray(input))
      throw new Error("array expected");
  }
  function astrArr(label, input) {
    if (!isArrayOf(true, input))
      throw new Error(`${label}: array of strings expected`);
  }
  function anumArr(label, input) {
    if (!isArrayOf(false, input))
      throw new Error(`${label}: array of numbers expected`);
  }
  // @__NO_SIDE_EFFECTS__
  function chain(...args) {
    const id = (a) => a;
    const wrap = (a, b) => (c) => a(b(c));
    const encode = args.map((x) => x.encode).reduceRight(wrap, id);
    const decode = args.map((x) => x.decode).reduce(wrap, id);
    return { encode, decode };
  }
  // @__NO_SIDE_EFFECTS__
  function alphabet(letters) {
    const lettersA = typeof letters === "string" ? letters.split("") : letters;
    const len = lettersA.length;
    astrArr("alphabet", lettersA);
    const indexes = new Map(lettersA.map((l, i) => [l, i]));
    return {
      encode: (digits) => {
        aArr(digits);
        return digits.map((i) => {
          if (!Number.isSafeInteger(i) || i < 0 || i >= len)
            throw new Error(`alphabet.encode: digit index outside alphabet "${i}". Allowed: ${letters}`);
          return lettersA[i];
        });
      },
      decode: (input) => {
        aArr(input);
        return input.map((letter) => {
          astr("alphabet.decode", letter);
          const i = indexes.get(letter);
          if (i === void 0)
            throw new Error(`Unknown letter: "${letter}". Allowed: ${letters}`);
          return i;
        });
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function join(separator = "") {
    astr("join", separator);
    return {
      encode: (from) => {
        astrArr("join.decode", from);
        return from.join(separator);
      },
      decode: (to) => {
        astr("join.decode", to);
        return to.split(separator);
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function padding(bits, chr = "=") {
    anumber2(bits);
    astr("padding", chr);
    return {
      encode(data) {
        astrArr("padding.encode", data);
        while (data.length * bits % 8)
          data.push(chr);
        return data;
      },
      decode(input) {
        astrArr("padding.decode", input);
        let end = input.length;
        if (end * bits % 8)
          throw new Error("padding: invalid, string should have whole number of bytes");
        for (; end > 0 && input[end - 1] === chr; end--) {
          const last = end - 1;
          const byte = last * bits;
          if (byte % 8 === 0)
            throw new Error("padding: invalid, string has too much padding");
        }
        return input.slice(0, end);
      }
    };
  }
  function convertRadix(data, from, to) {
    if (from < 2)
      throw new Error(`convertRadix: invalid from=${from}, base cannot be less than 2`);
    if (to < 2)
      throw new Error(`convertRadix: invalid to=${to}, base cannot be less than 2`);
    aArr(data);
    if (!data.length)
      return [];
    let pos = 0;
    const res = [];
    const digits = Array.from(data, (d) => {
      anumber2(d);
      if (d < 0 || d >= from)
        throw new Error(`invalid integer: ${d}`);
      return d;
    });
    const dlen = digits.length;
    while (true) {
      let carry = 0;
      let done = true;
      for (let i = pos; i < dlen; i++) {
        const digit = digits[i];
        const fromCarry = from * carry;
        const digitBase = fromCarry + digit;
        if (!Number.isSafeInteger(digitBase) || fromCarry / from !== carry || digitBase - digit !== fromCarry) {
          throw new Error("convertRadix: carry overflow");
        }
        const div = digitBase / to;
        carry = digitBase % to;
        const rounded = Math.floor(div);
        digits[i] = rounded;
        if (!Number.isSafeInteger(rounded) || rounded * to + carry !== digitBase)
          throw new Error("convertRadix: carry overflow");
        if (!done)
          continue;
        else if (!rounded)
          pos = i;
        else
          done = false;
      }
      res.push(carry);
      if (done)
        break;
    }
    for (let i = 0; i < data.length - 1 && data[i] === 0; i++)
      res.push(0);
    return res.reverse();
  }
  var gcd = (a, b) => b === 0 ? a : gcd(b, a % b);
  var radix2carry = /* @__NO_SIDE_EFFECTS__ */ (from, to) => from + (to - gcd(from, to));
  var powers = /* @__PURE__ */ (() => {
    let res = [];
    for (let i = 0; i < 40; i++)
      res.push(2 ** i);
    return res;
  })();
  function convertRadix2(data, from, to, padding2) {
    aArr(data);
    if (from <= 0 || from > 32)
      throw new Error(`convertRadix2: wrong from=${from}`);
    if (to <= 0 || to > 32)
      throw new Error(`convertRadix2: wrong to=${to}`);
    if (/* @__PURE__ */ radix2carry(from, to) > 32) {
      throw new Error(`convertRadix2: carry overflow from=${from} to=${to} carryBits=${/* @__PURE__ */ radix2carry(from, to)}`);
    }
    let carry = 0;
    let pos = 0;
    const max = powers[from];
    const mask = powers[to] - 1;
    const res = [];
    for (const n of data) {
      anumber2(n);
      if (n >= max)
        throw new Error(`convertRadix2: invalid data word=${n} from=${from}`);
      carry = carry << from | n;
      if (pos + from > 32)
        throw new Error(`convertRadix2: carry overflow pos=${pos} from=${from}`);
      pos += from;
      for (; pos >= to; pos -= to)
        res.push((carry >> pos - to & mask) >>> 0);
      const pow = powers[pos];
      if (pow === void 0)
        throw new Error("invalid carry");
      carry &= pow - 1;
    }
    carry = carry << to - pos & mask;
    if (!padding2 && pos >= from)
      throw new Error("Excess padding");
    if (!padding2 && carry > 0)
      throw new Error(`Non-zero padding: ${carry}`);
    if (padding2 && pos > 0)
      res.push(carry >>> 0);
    return res;
  }
  // @__NO_SIDE_EFFECTS__
  function radix(num) {
    anumber2(num);
    const _256 = 2 ** 8;
    return {
      encode: (bytes) => {
        if (!isBytes2(bytes))
          throw new Error("radix.encode input should be Uint8Array");
        return convertRadix(Array.from(bytes), _256, num);
      },
      decode: (digits) => {
        anumArr("radix.decode", digits);
        return Uint8Array.from(convertRadix(digits, num, _256));
      }
    };
  }
  // @__NO_SIDE_EFFECTS__
  function radix2(bits, revPadding = false) {
    anumber2(bits);
    if (bits <= 0 || bits > 32)
      throw new Error("radix2: bits should be in (0..32]");
    if (/* @__PURE__ */ radix2carry(8, bits) > 32 || /* @__PURE__ */ radix2carry(bits, 8) > 32)
      throw new Error("radix2: carry overflow");
    return {
      encode: (bytes) => {
        if (!isBytes2(bytes))
          throw new Error("radix2.encode input should be Uint8Array");
        return convertRadix2(Array.from(bytes), 8, bits, !revPadding);
      },
      decode: (digits) => {
        anumArr("radix2.decode", digits);
        return Uint8Array.from(convertRadix2(digits, bits, 8, revPadding));
      }
    };
  }
  function checksum(len, fn) {
    anumber2(len);
    afn(fn);
    return {
      encode(data) {
        if (!isBytes2(data))
          throw new Error("checksum.encode: input should be Uint8Array");
        const sum = fn(data).slice(0, len);
        const res = new Uint8Array(data.length + len);
        res.set(data);
        res.set(sum, data.length);
        return res;
      },
      decode(data) {
        if (!isBytes2(data))
          throw new Error("checksum.decode: input should be Uint8Array");
        const payload = data.slice(0, -len);
        const oldChecksum = data.slice(-len);
        const newChecksum = fn(payload).slice(0, len);
        for (let i = 0; i < len; i++)
          if (newChecksum[i] !== oldChecksum[i])
            throw new Error("Invalid checksum");
        return payload;
      }
    };
  }
  var utils = {
    alphabet,
    chain,
    checksum,
    convertRadix,
    convertRadix2,
    radix,
    radix2,
    join,
    padding
  };

  // node_modules/@scure/bip39/esm/index.js
  function nfkd(str) {
    if (typeof str !== "string")
      throw new TypeError("invalid mnemonic type: " + typeof str);
    return str.normalize("NFKD");
  }
  function normalize(str) {
    const norm = nfkd(str);
    const words = norm.split(" ");
    if (![12, 15, 18, 21, 24].includes(words.length))
      throw new Error("Invalid mnemonic");
    return { nfkd: norm, words };
  }
  function aentropy(ent) {
    abytes(ent, 16, 20, 24, 28, 32);
  }
  var calcChecksum = (entropy) => {
    const bitsLeft = 8 - entropy.length / 4;
    return new Uint8Array([sha256(entropy)[0] >> bitsLeft << bitsLeft]);
  };
  function getCoder(wordlist2) {
    if (!Array.isArray(wordlist2) || wordlist2.length !== 2048 || typeof wordlist2[0] !== "string")
      throw new Error("Wordlist: expected array of 2048 strings");
    wordlist2.forEach((i) => {
      if (typeof i !== "string")
        throw new Error("wordlist: non-string element: " + i);
    });
    return utils.chain(utils.checksum(1, calcChecksum), utils.radix2(11, true), utils.alphabet(wordlist2));
  }
  function mnemonicToEntropy(mnemonic, wordlist2) {
    const { words } = normalize(mnemonic);
    const entropy = getCoder(wordlist2).decode(words);
    aentropy(entropy);
    return entropy;
  }

  // node_modules/@scure/bip39/esm/wordlists/english.js
  var wordlist = `abandon
ability
able
about
above
absent
absorb
abstract
absurd
abuse
access
accident
account
accuse
achieve
acid
acoustic
acquire
across
act
action
actor
actress
actual
adapt
add
addict
address
adjust
admit
adult
advance
advice
aerobic
affair
afford
afraid
again
age
agent
agree
ahead
aim
air
airport
aisle
alarm
album
alcohol
alert
alien
all
alley
allow
almost
alone
alpha
already
also
alter
always
amateur
amazing
among
amount
amused
analyst
anchor
ancient
anger
angle
angry
animal
ankle
announce
annual
another
answer
antenna
antique
anxiety
any
apart
apology
appear
apple
approve
april
arch
arctic
area
arena
argue
arm
armed
armor
army
around
arrange
arrest
arrive
arrow
art
artefact
artist
artwork
ask
aspect
assault
asset
assist
assume
asthma
athlete
atom
attack
attend
attitude
attract
auction
audit
august
aunt
author
auto
autumn
average
avocado
avoid
awake
aware
away
awesome
awful
awkward
axis
baby
bachelor
bacon
badge
bag
balance
balcony
ball
bamboo
banana
banner
bar
barely
bargain
barrel
base
basic
basket
battle
beach
bean
beauty
because
become
beef
before
begin
behave
behind
believe
below
belt
bench
benefit
best
betray
better
between
beyond
bicycle
bid
bike
bind
biology
bird
birth
bitter
black
blade
blame
blanket
blast
bleak
bless
blind
blood
blossom
blouse
blue
blur
blush
board
boat
body
boil
bomb
bone
bonus
book
boost
border
boring
borrow
boss
bottom
bounce
box
boy
bracket
brain
brand
brass
brave
bread
breeze
brick
bridge
brief
bright
bring
brisk
broccoli
broken
bronze
broom
brother
brown
brush
bubble
buddy
budget
buffalo
build
bulb
bulk
bullet
bundle
bunker
burden
burger
burst
bus
business
busy
butter
buyer
buzz
cabbage
cabin
cable
cactus
cage
cake
call
calm
camera
camp
can
canal
cancel
candy
cannon
canoe
canvas
canyon
capable
capital
captain
car
carbon
card
cargo
carpet
carry
cart
case
cash
casino
castle
casual
cat
catalog
catch
category
cattle
caught
cause
caution
cave
ceiling
celery
cement
census
century
cereal
certain
chair
chalk
champion
change
chaos
chapter
charge
chase
chat
cheap
check
cheese
chef
cherry
chest
chicken
chief
child
chimney
choice
choose
chronic
chuckle
chunk
churn
cigar
cinnamon
circle
citizen
city
civil
claim
clap
clarify
claw
clay
clean
clerk
clever
click
client
cliff
climb
clinic
clip
clock
clog
close
cloth
cloud
clown
club
clump
cluster
clutch
coach
coast
coconut
code
coffee
coil
coin
collect
color
column
combine
come
comfort
comic
common
company
concert
conduct
confirm
congress
connect
consider
control
convince
cook
cool
copper
copy
coral
core
corn
correct
cost
cotton
couch
country
couple
course
cousin
cover
coyote
crack
cradle
craft
cram
crane
crash
crater
crawl
crazy
cream
credit
creek
crew
cricket
crime
crisp
critic
crop
cross
crouch
crowd
crucial
cruel
cruise
crumble
crunch
crush
cry
crystal
cube
culture
cup
cupboard
curious
current
curtain
curve
cushion
custom
cute
cycle
dad
damage
damp
dance
danger
daring
dash
daughter
dawn
day
deal
debate
debris
decade
december
decide
decline
decorate
decrease
deer
defense
define
defy
degree
delay
deliver
demand
demise
denial
dentist
deny
depart
depend
deposit
depth
deputy
derive
describe
desert
design
desk
despair
destroy
detail
detect
develop
device
devote
diagram
dial
diamond
diary
dice
diesel
diet
differ
digital
dignity
dilemma
dinner
dinosaur
direct
dirt
disagree
discover
disease
dish
dismiss
disorder
display
distance
divert
divide
divorce
dizzy
doctor
document
dog
doll
dolphin
domain
donate
donkey
donor
door
dose
double
dove
draft
dragon
drama
drastic
draw
dream
dress
drift
drill
drink
drip
drive
drop
drum
dry
duck
dumb
dune
during
dust
dutch
duty
dwarf
dynamic
eager
eagle
early
earn
earth
easily
east
easy
echo
ecology
economy
edge
edit
educate
effort
egg
eight
either
elbow
elder
electric
elegant
element
elephant
elevator
elite
else
embark
embody
embrace
emerge
emotion
employ
empower
empty
enable
enact
end
endless
endorse
enemy
energy
enforce
engage
engine
enhance
enjoy
enlist
enough
enrich
enroll
ensure
enter
entire
entry
envelope
episode
equal
equip
era
erase
erode
erosion
error
erupt
escape
essay
essence
estate
eternal
ethics
evidence
evil
evoke
evolve
exact
example
excess
exchange
excite
exclude
excuse
execute
exercise
exhaust
exhibit
exile
exist
exit
exotic
expand
expect
expire
explain
expose
express
extend
extra
eye
eyebrow
fabric
face
faculty
fade
faint
faith
fall
false
fame
family
famous
fan
fancy
fantasy
farm
fashion
fat
fatal
father
fatigue
fault
favorite
feature
february
federal
fee
feed
feel
female
fence
festival
fetch
fever
few
fiber
fiction
field
figure
file
film
filter
final
find
fine
finger
finish
fire
firm
first
fiscal
fish
fit
fitness
fix
flag
flame
flash
flat
flavor
flee
flight
flip
float
flock
floor
flower
fluid
flush
fly
foam
focus
fog
foil
fold
follow
food
foot
force
forest
forget
fork
fortune
forum
forward
fossil
foster
found
fox
fragile
frame
frequent
fresh
friend
fringe
frog
front
frost
frown
frozen
fruit
fuel
fun
funny
furnace
fury
future
gadget
gain
galaxy
gallery
game
gap
garage
garbage
garden
garlic
garment
gas
gasp
gate
gather
gauge
gaze
general
genius
genre
gentle
genuine
gesture
ghost
giant
gift
giggle
ginger
giraffe
girl
give
glad
glance
glare
glass
glide
glimpse
globe
gloom
glory
glove
glow
glue
goat
goddess
gold
good
goose
gorilla
gospel
gossip
govern
gown
grab
grace
grain
grant
grape
grass
gravity
great
green
grid
grief
grit
grocery
group
grow
grunt
guard
guess
guide
guilt
guitar
gun
gym
habit
hair
half
hammer
hamster
hand
happy
harbor
hard
harsh
harvest
hat
have
hawk
hazard
head
health
heart
heavy
hedgehog
height
hello
helmet
help
hen
hero
hidden
high
hill
hint
hip
hire
history
hobby
hockey
hold
hole
holiday
hollow
home
honey
hood
hope
horn
horror
horse
hospital
host
hotel
hour
hover
hub
huge
human
humble
humor
hundred
hungry
hunt
hurdle
hurry
hurt
husband
hybrid
ice
icon
idea
identify
idle
ignore
ill
illegal
illness
image
imitate
immense
immune
impact
impose
improve
impulse
inch
include
income
increase
index
indicate
indoor
industry
infant
inflict
inform
inhale
inherit
initial
inject
injury
inmate
inner
innocent
input
inquiry
insane
insect
inside
inspire
install
intact
interest
into
invest
invite
involve
iron
island
isolate
issue
item
ivory
jacket
jaguar
jar
jazz
jealous
jeans
jelly
jewel
job
join
joke
journey
joy
judge
juice
jump
jungle
junior
junk
just
kangaroo
keen
keep
ketchup
key
kick
kid
kidney
kind
kingdom
kiss
kit
kitchen
kite
kitten
kiwi
knee
knife
knock
know
lab
label
labor
ladder
lady
lake
lamp
language
laptop
large
later
latin
laugh
laundry
lava
law
lawn
lawsuit
layer
lazy
leader
leaf
learn
leave
lecture
left
leg
legal
legend
leisure
lemon
lend
length
lens
leopard
lesson
letter
level
liar
liberty
library
license
life
lift
light
like
limb
limit
link
lion
liquid
list
little
live
lizard
load
loan
lobster
local
lock
logic
lonely
long
loop
lottery
loud
lounge
love
loyal
lucky
luggage
lumber
lunar
lunch
luxury
lyrics
machine
mad
magic
magnet
maid
mail
main
major
make
mammal
man
manage
mandate
mango
mansion
manual
maple
marble
march
margin
marine
market
marriage
mask
mass
master
match
material
math
matrix
matter
maximum
maze
meadow
mean
measure
meat
mechanic
medal
media
melody
melt
member
memory
mention
menu
mercy
merge
merit
merry
mesh
message
metal
method
middle
midnight
milk
million
mimic
mind
minimum
minor
minute
miracle
mirror
misery
miss
mistake
mix
mixed
mixture
mobile
model
modify
mom
moment
monitor
monkey
monster
month
moon
moral
more
morning
mosquito
mother
motion
motor
mountain
mouse
move
movie
much
muffin
mule
multiply
muscle
museum
mushroom
music
must
mutual
myself
mystery
myth
naive
name
napkin
narrow
nasty
nation
nature
near
neck
need
negative
neglect
neither
nephew
nerve
nest
net
network
neutral
never
news
next
nice
night
noble
noise
nominee
noodle
normal
north
nose
notable
note
nothing
notice
novel
now
nuclear
number
nurse
nut
oak
obey
object
oblige
obscure
observe
obtain
obvious
occur
ocean
october
odor
off
offer
office
often
oil
okay
old
olive
olympic
omit
once
one
onion
online
only
open
opera
opinion
oppose
option
orange
orbit
orchard
order
ordinary
organ
orient
original
orphan
ostrich
other
outdoor
outer
output
outside
oval
oven
over
own
owner
oxygen
oyster
ozone
pact
paddle
page
pair
palace
palm
panda
panel
panic
panther
paper
parade
parent
park
parrot
party
pass
patch
path
patient
patrol
pattern
pause
pave
payment
peace
peanut
pear
peasant
pelican
pen
penalty
pencil
people
pepper
perfect
permit
person
pet
phone
photo
phrase
physical
piano
picnic
picture
piece
pig
pigeon
pill
pilot
pink
pioneer
pipe
pistol
pitch
pizza
place
planet
plastic
plate
play
please
pledge
pluck
plug
plunge
poem
poet
point
polar
pole
police
pond
pony
pool
popular
portion
position
possible
post
potato
pottery
poverty
powder
power
practice
praise
predict
prefer
prepare
present
pretty
prevent
price
pride
primary
print
priority
prison
private
prize
problem
process
produce
profit
program
project
promote
proof
property
prosper
protect
proud
provide
public
pudding
pull
pulp
pulse
pumpkin
punch
pupil
puppy
purchase
purity
purpose
purse
push
put
puzzle
pyramid
quality
quantum
quarter
question
quick
quit
quiz
quote
rabbit
raccoon
race
rack
radar
radio
rail
rain
raise
rally
ramp
ranch
random
range
rapid
rare
rate
rather
raven
raw
razor
ready
real
reason
rebel
rebuild
recall
receive
recipe
record
recycle
reduce
reflect
reform
refuse
region
regret
regular
reject
relax
release
relief
rely
remain
remember
remind
remove
render
renew
rent
reopen
repair
repeat
replace
report
require
rescue
resemble
resist
resource
response
result
retire
retreat
return
reunion
reveal
review
reward
rhythm
rib
ribbon
rice
rich
ride
ridge
rifle
right
rigid
ring
riot
ripple
risk
ritual
rival
river
road
roast
robot
robust
rocket
romance
roof
rookie
room
rose
rotate
rough
round
route
royal
rubber
rude
rug
rule
run
runway
rural
sad
saddle
sadness
safe
sail
salad
salmon
salon
salt
salute
same
sample
sand
satisfy
satoshi
sauce
sausage
save
say
scale
scan
scare
scatter
scene
scheme
school
science
scissors
scorpion
scout
scrap
screen
script
scrub
sea
search
season
seat
second
secret
section
security
seed
seek
segment
select
sell
seminar
senior
sense
sentence
series
service
session
settle
setup
seven
shadow
shaft
shallow
share
shed
shell
sheriff
shield
shift
shine
ship
shiver
shock
shoe
shoot
shop
short
shoulder
shove
shrimp
shrug
shuffle
shy
sibling
sick
side
siege
sight
sign
silent
silk
silly
silver
similar
simple
since
sing
siren
sister
situate
six
size
skate
sketch
ski
skill
skin
skirt
skull
slab
slam
sleep
slender
slice
slide
slight
slim
slogan
slot
slow
slush
small
smart
smile
smoke
smooth
snack
snake
snap
sniff
snow
soap
soccer
social
sock
soda
soft
solar
soldier
solid
solution
solve
someone
song
soon
sorry
sort
soul
sound
soup
source
south
space
spare
spatial
spawn
speak
special
speed
spell
spend
sphere
spice
spider
spike
spin
spirit
split
spoil
sponsor
spoon
sport
spot
spray
spread
spring
spy
square
squeeze
squirrel
stable
stadium
staff
stage
stairs
stamp
stand
start
state
stay
steak
steel
stem
step
stereo
stick
still
sting
stock
stomach
stone
stool
story
stove
strategy
street
strike
strong
struggle
student
stuff
stumble
style
subject
submit
subway
success
such
sudden
suffer
sugar
suggest
suit
summer
sun
sunny
sunset
super
supply
supreme
sure
surface
surge
surprise
surround
survey
suspect
sustain
swallow
swamp
swap
swarm
swear
sweet
swift
swim
swing
switch
sword
symbol
symptom
syrup
system
table
tackle
tag
tail
talent
talk
tank
tape
target
task
taste
tattoo
taxi
teach
team
tell
ten
tenant
tennis
tent
term
test
text
thank
that
theme
then
theory
there
they
thing
this
thought
three
thrive
throw
thumb
thunder
ticket
tide
tiger
tilt
timber
time
tiny
tip
tired
tissue
title
toast
tobacco
today
toddler
toe
together
toilet
token
tomato
tomorrow
tone
tongue
tonight
tool
tooth
top
topic
topple
torch
tornado
tortoise
toss
total
tourist
toward
tower
town
toy
track
trade
traffic
tragic
train
transfer
trap
trash
travel
tray
treat
tree
trend
trial
tribe
trick
trigger
trim
trip
trophy
trouble
truck
true
truly
trumpet
trust
truth
try
tube
tuition
tumble
tuna
tunnel
turkey
turn
turtle
twelve
twenty
twice
twin
twist
two
type
typical
ugly
umbrella
unable
unaware
uncle
uncover
under
undo
unfair
unfold
unhappy
uniform
unique
unit
universe
unknown
unlock
until
unusual
unveil
update
upgrade
uphold
upon
upper
upset
urban
urge
usage
use
used
useful
useless
usual
utility
vacant
vacuum
vague
valid
valley
valve
van
vanish
vapor
various
vast
vault
vehicle
velvet
vendor
venture
venue
verb
verify
version
very
vessel
veteran
viable
vibrant
vicious
victory
video
view
village
vintage
violin
virtual
virus
visa
visit
visual
vital
vivid
vocal
voice
void
volcano
volume
vote
voyage
wage
wagon
wait
walk
wall
walnut
want
warfare
warm
warrior
wash
wasp
waste
water
wave
way
wealth
weapon
wear
weasel
weather
web
wedding
weekend
weird
welcome
west
wet
whale
what
wheat
wheel
when
where
whip
whisper
wide
width
wife
wild
will
win
window
wine
wing
wink
winner
winter
wire
wisdom
wise
wish
witness
wolf
woman
wonder
wood
wool
word
work
world
worry
worth
wrap
wreck
wrestle
wrist
write
wrong
yard
year
yellow
you
young
youth
zebra
zero
zone
zoo`.split("\n");

  // src/crypto/ton-mnemonic.js
  var TON_MNEMONIC_LENGTHS = [12, 15, 18, 21, 24];
  var PBKDF_ITERATIONS = 1e5;
  var WORD_SET = new Set(wordlist);
  function mnemonicWords(mnemonic) {
    return String(mnemonic || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
  }
  function tonEntropy(words) {
    return hmac(sha512, words.join(" "), "");
  }
  function isBasicSeed(entropy) {
    const seed = pbkdf2(sha512, entropy, "TON seed version", {
      c: Math.max(1, Math.floor(PBKDF_ITERATIONS / 256)),
      dkLen: 64
    });
    return seed[0] === 0;
  }
  function isNativeTonMnemonic(mnemonic) {
    const words = mnemonicWords(mnemonic);
    if (!TON_MNEMONIC_LENGTHS.includes(words.length)) return false;
    for (const word of words) {
      if (!WORD_SET.has(word)) return false;
    }
    return isBasicSeed(tonEntropy(words));
  }
  var GRAM_WORDS = 24;
  var gramPhraseCache = /* @__PURE__ */ new Map();
  function bytesToBits(bytes) {
    let bits = "";
    for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
    return bits;
  }
  function indexesToWords(bytes, wordsCount) {
    const bits = bytesToBits(bytes);
    const words = [];
    for (let i = 0; i < wordsCount; i++) {
      const index = Number.parseInt(bits.slice(i * 11, i * 11 + 11), 2);
      const word = wordlist[index];
      if (!word) throw new Error("GRAM word index out of range");
      words.push(word);
    }
    return words;
  }
  function gramPhraseFromPlatarium(mnemonic) {
    const normalized = mnemonicWords(mnemonic).join(" ");
    const cached = gramPhraseCache.get(normalized);
    if (cached) return cached;
    const entropy = mnemonicToEntropy(normalized, wordlist);
    const bytesLength = Math.ceil(GRAM_WORDS * 11 / 8);
    let current = entropy;
    for (let attempt = 0; attempt < 4096; attempt++) {
      const block = pbkdf2(sha512, current, "TON mnemonic seed", {
        c: Math.max(1, Math.floor(PBKDF_ITERATIONS / 256)),
        dkLen: bytesLength
      });
      const phrase = indexesToWords(block, GRAM_WORDS).join(" ");
      if (isNativeTonMnemonic(phrase)) {
        gramPhraseCache.set(normalized, phrase);
        return phrase;
      }
      current = block;
    }
    throw new Error("Failed to derive a GRAM phrase");
  }

  // src/popup/backup.js
  function assetSupportsMemoTag(asset) {
    const a = String(asset || "PLP").trim();
    return a === "PLP" || a.startsWith("Token:");
  }
  function memoToWrites(memo) {
    const m = String(memo || "").trim();
    if (!m) return [];
    return [`${session.MEMO_WRITE_PREFIX}${m}`];
  }
  function extractMemoFromWrites(writes) {
    const list = Array.isArray(writes) ? writes : [];
    for (const entry of list) {
      const s = String(entry);
      if (s.toLowerCase().startsWith(session.MEMO_WRITE_PREFIX)) {
        return s.slice(session.MEMO_WRITE_PREFIX.length);
      }
    }
    return null;
  }
  function renderMnemonicWordLists(mnemonic, listAId, listBId) {
    const words = String(mnemonic).trim().split(/\s+/).filter(Boolean);
    const listA = $(listAId);
    const listB = $(listBId);
    if (!listA || !listB) return;
    listA.innerHTML = "";
    listB.innerHTML = "";
    const first = words.slice(0, 12);
    const second = words.slice(12, 24);
    for (let i = 0; i < first.length; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="mnemonic-index">${i + 1}</span><span class="mnemonic-word">${escapeHtml(first[i])}</span>`;
      listA.appendChild(li);
    }
    for (let i = 0; i < second.length; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="mnemonic-index">${i + 13}</span><span class="mnemonic-word">${escapeHtml(second[i])}</span>`;
      listB.appendChild(li);
    }
  }
  async function saveCreateBackup2(wallet) {
    if (!wallet?.mnemonic) return;
    await chrome.storage.session.set({
      [session.CREATE_BACKUP_SESSION_KEY]: {
        name: wallet.name,
        address: wallet.address,
        mnemonic: wallet.mnemonic,
        alphanumeric: wallet.alphanumeric,
        createdAt: Date.now()
      }
    });
  }
  async function loadCreateBackup() {
    const { [session.CREATE_BACKUP_SESSION_KEY]: data } = await chrome.storage.session.get(
      session.CREATE_BACKUP_SESSION_KEY
    );
    return data && typeof data === "object" && data.mnemonic ? data : null;
  }
  async function clearCreateBackup() {
    await chrome.storage.session.remove(session.CREATE_BACKUP_SESSION_KEY);
    session.renderCreateBackupPanel(null);
  }
  function renderCreateBackupPanel(data) {
    const empty = $("create-backup-empty");
    const content = $("create-backup-content");
    if (!data?.mnemonic) {
      empty?.classList.remove("hidden");
      content?.classList.add("hidden");
      $("create-backup-mnemonic-a").innerHTML = "";
      $("create-backup-mnemonic-b").innerHTML = "";
      $("create-backup-gram-a").innerHTML = "";
      $("create-backup-gram-b").innerHTML = "";
      const alpha2 = $("create-backup-alpha");
      if (alpha2) alpha2.textContent = "";
      const addr2 = $("create-backup-address");
      if (addr2) addr2.textContent = "";
      return;
    }
    empty?.classList.add("hidden");
    content?.classList.remove("hidden");
    session.renderMnemonicWordLists(
      data.mnemonic,
      "create-backup-mnemonic-a",
      "create-backup-mnemonic-b"
    );
    session.renderMnemonicWordLists(
      gramPhraseFromPlatarium(data.mnemonic),
      "create-backup-gram-a",
      "create-backup-gram-b"
    );
    const alpha = $("create-backup-alpha");
    if (alpha) alpha.textContent = data.alphanumeric || "";
    const addr = $("create-backup-address");
    if (addr) addr.textContent = data.address || "";
  }
  async function refreshCreateBackupPanel() {
    session.renderCreateBackupPanel(await session.loadCreateBackup());
  }
  function hideSeedReveal() {
    session.revealedWalletSecrets = null;
    $("seed-reveal-content")?.classList.add("hidden");
    $("seed-reveal-gate")?.classList.remove("hidden");
    $("seed-reveal-pass").value = "";
    $("seed-reveal-err").textContent = "";
    $("seed-reveal-copied")?.classList.add("hidden");
    $("seed-reveal-mnemonic-a").innerHTML = "";
    $("seed-reveal-mnemonic-b").innerHTML = "";
    $("seed-reveal-gram-a").innerHTML = "";
    $("seed-reveal-gram-b").innerHTML = "";
    const alpha = $("seed-reveal-alpha");
    if (alpha) alpha.textContent = "";
    const btn = $("btn-reveal-seed");
    if (btn) {
      btn.disabled = false;
      btn.textContent = t("settings.showSeed");
    }
  }
  async function refreshSeedRevealGate() {
    const hint = $("seed-reveal-hint");
    const passField = $("seed-reveal-pass");
    const passLabel = $("seed-reveal-pass-label");
    if (!hint) return;
    let unlocked = false;
    try {
      const r = await api({ method: "isUnlocked" });
      unlocked = !!r.unlocked;
    } catch {
      unlocked = false;
    }
    hint.textContent = unlocked ? t("settings.seedUnlockedHint") : t("settings.seedConfirmHint");
    passLabel?.classList.toggle("hidden", unlocked);
    passField?.classList.toggle("hidden", unlocked);
    if (unlocked && passField) passField.value = "";
  }
  function showSeedCopyToast(message) {
    const toast = $("seed-reveal-copied");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
  }
  async function copySeedRevealText(text, successMessage) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      session.showSeedCopyToast(successMessage);
    } catch {
      session.showSeedCopyToast(t("settings.copyFailed"));
    }
  }
  async function revealSeedPhrase() {
    const errEl = $("seed-reveal-err");
    const btn = $("btn-reveal-seed");
    if (errEl) errEl.textContent = "";
    const wid = $("wallet-select").value;
    if (!wid) {
      if (errEl) errEl.textContent = t("settings.selectAccount");
      return;
    }
    const password = $("seed-reveal-pass")?.value || "";
    const prevBtnText = btn?.textContent || t("settings.showSeed");
    try {
      if (btn) {
        btn.disabled = true;
        btn.textContent = t("settings.seedRevealLoading");
      }
      if (password) {
        await api({ method: "unlock", params: { password } });
        await session.rememberUnlockPassword(password);
        $("seed-reveal-pass").value = "";
      } else {
        await session.ensureUnlocked();
      }
      const secrets = await api({
        method: "getWalletSecrets",
        params: { walletId: wid }
      });
      const mnemonic = String(secrets.mnemonic || "").trim();
      session.revealedWalletSecrets = {
        mnemonic,
        alphanumeric: String(secrets.alphanumeric || "").trim(),
        gramMnemonic: gramPhraseFromPlatarium(mnemonic)
      };
      session.renderMnemonicWordLists(
        session.revealedWalletSecrets.mnemonic,
        "seed-reveal-mnemonic-a",
        "seed-reveal-mnemonic-b"
      );
      session.renderMnemonicWordLists(
        session.revealedWalletSecrets.gramMnemonic,
        "seed-reveal-gram-a",
        "seed-reveal-gram-b"
      );
      const alphaEl = $("seed-reveal-alpha");
      if (alphaEl) alphaEl.textContent = session.revealedWalletSecrets.alphanumeric;
      $("seed-reveal-gate")?.classList.add("hidden");
      $("seed-reveal-content")?.classList.remove("hidden");
      $("seed-reveal-copied")?.classList.add("hidden");
    } catch (e) {
      const msg = String(e.message || "");
      if (errEl) {
        if (msg.includes("Wallet locked")) {
          errEl.textContent = t("settings.walletLocked");
        } else if (msg.includes("Wrong password")) {
          errEl.textContent = t("settings.authFailed");
        } else {
          errEl.textContent = msg || t("settings.authFailed");
        }
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = prevBtnText;
      }
    }
  }
  function onboardingPageUrl(hash = "#/onboarding") {
    const h = hash.startsWith("#") ? hash : `#${hash}`;
    return chrome.runtime.getURL(`home.html${h}`);
  }
  async function openOnboardingTab(hash = "#/onboarding") {
    const list = await api({ method: "listWallets" }).catch(() => []);
    if (list.length > 0) {
      await api({ method: "openWalletPanel", params: {} });
      return;
    }
    const url = session.onboardingPageUrl(hash);
    try {
      const base = chrome.runtime.getURL("home.html");
      const tabs = await chrome.tabs.query({ url: `${base}*` });
      if (tabs.length > 0) {
        const tab = tabs[0];
        await chrome.tabs.update(tab.id, { url, active: true });
        if (tab.windowId != null) {
          await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {
          });
        }
        return;
      }
      await chrome.tabs.create({ url, active: true });
    } catch (e) {
      try {
        await api({ method: "openOnboarding", params: { hash } });
      } catch {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    }
  }
  function showPanel(id) {
    for (const panelId of session.PANEL_IDS) {
      const el = $(panelId);
      if (el) el.classList.toggle("hidden", panelId !== id);
    }
  }
  Object.assign(session, {
    assetSupportsMemoTag,
    memoToWrites,
    extractMemoFromWrites,
    renderMnemonicWordLists,
    saveCreateBackup: saveCreateBackup2,
    loadCreateBackup,
    clearCreateBackup,
    renderCreateBackupPanel,
    refreshCreateBackupPanel,
    hideSeedReveal,
    refreshSeedRevealGate,
    showSeedCopyToast,
    copySeedRevealText,
    revealSeedPhrase,
    onboardingPageUrl,
    openOnboardingTab,
    showPanel
  });

  // src/popup/pin-gate.js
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
    const { [session.LOCKOUT_KEY]: raw } = await chrome.storage.local.get(session.LOCKOUT_KEY);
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
    const s = await session.readLockout();
    return Math.max(0, s.lockUntil - Date.now());
  }
  async function pinLockoutRecordSuccess() {
    await chrome.storage.local.set({
      [session.LOCKOUT_KEY]: { failCount: 0, lockUntil: 0, backoffExp: 0 }
    });
  }
  async function pinLockoutRecordFailure() {
    const now = Date.now();
    let s = await session.readLockout();
    if (now < s.lockUntil) {
      return {
        lockedNow: false,
        lockDurationSec: Math.ceil((s.lockUntil - now) / 1e3)
      };
    }
    s = { ...s, failCount: s.failCount + 1 };
    if (s.failCount < session.FAILS_BEFORE_LOCK) {
      await chrome.storage.local.set({ [session.LOCKOUT_KEY]: s });
      return { lockedNow: false, lockDurationSec: 0 };
    }
    const lockDurationSec = session.BASE_LOCK_SEC * 2 ** s.backoffExp;
    await chrome.storage.local.set({
      [session.LOCKOUT_KEY]: {
        failCount: 0,
        lockUntil: now + lockDurationSec * 1e3,
        backoffExp: s.backoffExp + 1
      }
    });
    return { lockedNow: true, lockDurationSec };
  }
  async function rememberUnlockPassword(password) {
    if (password) session.cachedUnlockPassword = password;
  }
  async function ensureUnlocked2() {
    const r = await api({ method: "isUnlocked" });
    if (r.unlocked) return;
    if (session.cachedUnlockPassword) {
      try {
        await api({ method: "unlock", params: { password: session.cachedUnlockPassword } });
        const again = await api({ method: "isUnlocked" });
        if (again.unlocked) return;
      } catch {
        session.cachedUnlockPassword = null;
      }
    }
    closeAccountPicker();
    await session.refreshUnlockState();
    throw new Error(t("settings.walletLocked"));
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
    if (session.pinValue.length === 0) {
      el.textContent = "\xB7 \xB7 \xB7 \xB7";
      el.classList.add("pin-dots--empty");
      el.classList.remove("pin-dots--long");
    } else {
      el.classList.remove("pin-dots--empty");
      el.classList.toggle("pin-dots--long", session.pinValue.length > 10);
      el.textContent = "\u2022".repeat(session.pinValue.length);
    }
  }
  function updateKeypadDisabled() {
    const busy = session.pinBusy;
    const mount = $("pin-keypad");
    if (!mount) return;
    mount.querySelectorAll(".pin-key").forEach((btn) => {
      const needsDigits = btn.classList.contains("pin-key-ok");
      btn.disabled = busy || needsDigits && session.pinValue.length < session.PIN_MIN;
    });
  }
  function renderPinKeypad() {
    const mount = $("pin-keypad");
    if (!mount) return;
    mount.innerHTML = "";
    const order = session.shuffleDigits(session.layoutKey);
    const first9 = order.slice(0, 9);
    const last = order[9];
    const grid = document.createElement("div");
    grid.className = "pin-keypad-grid";
    for (const d of first9) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pin-key";
      btn.textContent = String(d);
      btn.addEventListener("click", () => session.appendPinDigit(d));
      grid.appendChild(btn);
    }
    const rowLast = document.createElement("div");
    rowLast.className = "pin-keypad-row-last";
    const sp1 = document.createElement("button");
    sp1.type = "button";
    sp1.className = "pin-key pin-key-ok";
    sp1.textContent = t("pin.ok");
    sp1.addEventListener("click", () => session.maybeAttemptPinUnlock());
    const mid = document.createElement("button");
    mid.type = "button";
    mid.className = "pin-key";
    mid.textContent = String(last);
    mid.addEventListener("click", () => session.appendPinDigit(last));
    const sp2 = document.createElement("span");
    sp2.className = "pin-keypad-spacer";
    sp2.setAttribute("aria-hidden", "true");
    rowLast.appendChild(sp1);
    rowLast.appendChild(mid);
    rowLast.appendChild(sp2);
    const back = document.createElement("button");
    back.type = "button";
    back.className = "pin-key pin-key-back";
    back.textContent = t("pin.delete");
    back.addEventListener("click", session.backspacePin);
    mount.appendChild(grid);
    mount.appendChild(rowLast);
    mount.appendChild(back);
    session.updateKeypadDisabled();
  }
  function appendPinDigit(d) {
    if (session.pinBusy) return;
    void (async () => {
      const rem = await session.pinLockoutRemainingMs();
      if (rem > 0) return;
      if (session.pinValue.length >= session.PIN_MAX) return;
      session.pinValue += String(d);
      session.updatePinDots();
      session.updateKeypadDisabled();
    })();
  }
  function backspacePin() {
    if (session.pinBusy) return;
    if (session.pinValue.length === 0) return;
    session.pinValue = session.pinValue.slice(0, -1);
    session.updatePinDots();
    session.updateKeypadDisabled();
  }
  async function maybeAttemptPinUnlock() {
    if (session.pinValue.length < session.PIN_MIN) return;
    const rem = await session.pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      session.setUnlockFeedback(
        "warn",
        `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`
      );
      session.pinValue = "";
      session.updatePinDots();
      return;
    }
    const gen2 = ++session.pinAttemptGen;
    session.pinBusy = true;
    session.updateKeypadDisabled();
    session.setUnlockFeedback("", "");
    try {
      const pwd = session.pinValue;
      await api({ method: "unlock", params: { password: pwd } });
      await session.rememberUnlockPassword(pwd);
      if (gen2 !== session.pinAttemptGen) return;
      await session.pinLockoutRecordSuccess();
      session.pinValue = "";
      await session.refreshUnlockState("unlock");
    } catch (e) {
      if (gen2 !== session.pinAttemptGen) return;
      const fail = await session.pinLockoutRecordFailure();
      if (fail.lockedNow) {
        const s = fail.lockDurationSec;
        session.setUnlockFeedback(
          "warn",
          `Too many attempts. Wait ${Math.floor(s / 60)} min ${s % 60} sec`
        );
      } else {
        session.setUnlockFeedback("err", e.message || "Wrong PIN");
      }
      session.pinValue = "";
      session.layoutKey = session.randomLayoutSeed();
      session.renderPinKeypad();
      session.updatePinDots();
    } finally {
      if (gen2 === session.pinAttemptGen) {
        session.pinBusy = false;
        session.updateKeypadDisabled();
      }
    }
  }
  async function refreshLockoutBanner() {
    if ($("panel-unlock").classList.contains("hidden")) return;
    const rem = await session.pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      session.setUnlockFeedback(
        "warn",
        `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`
      );
    } else {
      const el = $("unlock-feedback");
      if (el.classList.contains("unlock-feedback--warn")) {
        session.setUnlockFeedback("", "");
      }
    }
  }
  function initPinGate() {
    session.pinValue = "";
    session.pinBusy = false;
    session.pinAttemptGen += 1;
    session.layoutKey = session.randomLayoutSeed();
    session.setUnlockFeedback("", "");
    session.renderPinKeypad();
    session.updatePinDots();
    void session.updateUnlockSubtitle();
  }
  Object.assign(session, {
    shuffleDigits,
    randomLayoutSeed,
    readLockout,
    pinLockoutRemainingMs,
    pinLockoutRecordSuccess,
    pinLockoutRecordFailure,
    rememberUnlockPassword,
    ensureUnlocked: ensureUnlocked2,
    setUnlockFeedback,
    updatePinDots,
    updateKeypadDisabled,
    renderPinKeypad,
    appendPinDigit,
    backspacePin,
    maybeAttemptPinUnlock,
    refreshLockoutBanner,
    initPinGate
  });

  // src/popup/site-auth.js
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
    const p = await session.readSiteAuthPrompt();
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
      const listed = await api({ method: "listWallets" });
      const list = Array.isArray(listed) ? listed : [];
      if (list.length > 0 && $("panel-main")?.classList.contains("hidden")) {
        session.showPanel("panel-main");
      }
      originEl.textContent = String(p.origin || p.hostname || "");
      const accountEl = $("site-auth-account");
      if (accountEl) {
        const selectedId = await session.getSelectedId?.();
        const row = selectedId && list.find((item) => item.id === selectedId) || list[0] || null;
        const name = row?.name ? String(row.name) : "";
        const address = row?.address ? String(row.address) : "";
        accountEl.textContent = [name, address].filter(Boolean).join("\n");
      }
      overlay.classList.remove("hidden");
    } catch {
      overlay.classList.add("hidden");
    }
  }
  async function updateUnlockSubtitle() {
    const sub = $("unlock-subtitle");
    if (!sub) return;
    const pending = await session.readSiteAuthPrompt();
    let pendingHint = "";
    if (pending?.origin) {
      pendingHint = t("unlock.pendingSite", {
        site: pending.hostname || pending.origin
      });
    }
    sub.textContent = pendingHint + t("unlock.enterPin");
  }
  Object.assign(session, {
    readSiteAuthPrompt,
    maybeShowSiteAuthOverlay,
    updateUnlockSubtitle
  });

  // src/networks/usd-prices.js
  function formatUsd(amount) {
    if (!Number.isFinite(amount)) return "\u2014";
    const sign = amount < 0 ? "\u2212" : "";
    const [whole, frac] = Math.abs(amount).toFixed(2).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `${sign}$${grouped}.${frac}`;
  }
  function quoteUsd(quantity, price) {
    const qty = typeof quantity === "number" ? quantity : Number(String(quantity).replace(/,/g, ""));
    if (!Number.isFinite(qty) || !Number.isFinite(price) || price <= 0) return null;
    return qty * price;
  }
  function dayChangePct(open, last) {
    const start = Number(open);
    const end = Number(last);
    if (!Number.isFinite(start) || start <= 0 || !Number.isFinite(end)) return null;
    return (end - start) / start * 100;
  }
  function formatDayChange(pct) {
    if (!Number.isFinite(pct)) return "";
    const sign = pct > 0 ? "+" : pct < 0 ? "\u2212" : "";
    return `${sign}${Math.abs(pct).toFixed(2)}%`;
  }
  async function spot(symbol, fetchImpl) {
    const res = await fetchImpl(`https://api.coinbase.com/v2/prices/${symbol}-USD/spot`);
    if (!res.ok) throw new Error(`USD price failed (${res.status})`);
    const body = await res.json();
    const price = Number(body?.data?.amount);
    if (!Number.isFinite(price) || price <= 0) throw new Error(`USD price for ${symbol} is missing`);
    return price;
  }
  var QUOTES = [
    { symbol: "ETH", stats: "ETH-USD" },
    { symbol: "GRAM", stats: "TON-USD" },
    { symbol: "USDT", stats: "USDT-USD" }
  ];
  async function dayChange(product, fetchImpl) {
    const res = await fetchImpl(`https://api.exchange.coinbase.com/products/${product}/stats`);
    if (!res.ok) throw new Error(`24h change failed (${res.status})`);
    const body = await res.json();
    const pct = dayChangePct(body?.open, body?.last);
    if (pct == null) throw new Error(`24h change for ${product} is missing`);
    return pct;
  }
  async function fetchUsdPrices(fetchImpl = fetch) {
    const rows = await Promise.all(
      QUOTES.map(async (quote) => {
        const [price, change] = await Promise.allSettled([
          spot(quote.symbol, fetchImpl),
          dayChange(quote.stats, fetchImpl)
        ]);
        return {
          symbol: quote.symbol,
          price: price.status === "fulfilled" ? price.value : null,
          change: change.status === "fulfilled" ? change.value : null
        };
      })
    );
    const prices = { ETH: null, GRAM: null, USDT: null, change: { ETH: null, GRAM: null, USDT: null } };
    for (const row of rows) {
      prices[row.symbol] = row.price;
      prices.change[row.symbol] = row.change;
    }
    return prices;
  }

  // src/crypto/receive-text.js
  function receiveText(asset, accounts) {
    if (asset === "ETH") return accounts.ethereum;
    if (asset === "GRAM" || asset === "TON") return accounts.ton;
    return accounts.platarium;
  }

  // src/popup/balance-cache.js
  var BALANCE_HOOKS = {
    manual: { force: true },
    account: { force: true },
    rpc: { force: true },
    send: { force: true },
    unlock: { maxAgeMs: 12e4 },
    visible: { maxAgeMs: 12e4 },
    navigate: { maxAgeMs: null }
  };
  function shouldFetchBalance(hook, savedAt, now = Date.now()) {
    const rule = BALANCE_HOOKS[hook] || BALANCE_HOOKS.visible;
    if (rule.force) return true;
    if (rule.maxAgeMs == null) return false;
    if (!savedAt) return true;
    return now - savedAt >= rule.maxAgeMs;
  }

  // node_modules/@noble/hashes/esm/sha3.js
  var _0n = BigInt(0);
  var _1n = BigInt(1);
  var _2n = BigInt(2);
  var _7n = BigInt(7);
  var _256n = BigInt(256);
  var _0x71n = BigInt(113);
  var SHA3_PI = [];
  var SHA3_ROTL = [];
  var _SHA3_IOTA = [];
  for (let round = 0, R = _1n, x = 1, y = 0; round < 24; round++) {
    [x, y] = [y, (2 * x + 3 * y) % 5];
    SHA3_PI.push(2 * (5 * y + x));
    SHA3_ROTL.push((round + 1) * (round + 2) / 2 % 64);
    let t3 = _0n;
    for (let j = 0; j < 7; j++) {
      R = (R << _1n ^ (R >> _7n) * _0x71n) % _256n;
      if (R & _2n)
        t3 ^= _1n << (_1n << /* @__PURE__ */ BigInt(j)) - _1n;
    }
    _SHA3_IOTA.push(t3);
  }
  var IOTAS = split(_SHA3_IOTA, true);
  var SHA3_IOTA_H = IOTAS[0];
  var SHA3_IOTA_L = IOTAS[1];
  var rotlH = (h, l, s) => s > 32 ? rotlBH(h, l, s) : rotlSH(h, l, s);
  var rotlL = (h, l, s) => s > 32 ? rotlBL(h, l, s) : rotlSL(h, l, s);
  function keccakP(s, rounds = 24) {
    const B = new Uint32Array(5 * 2);
    for (let round = 24 - rounds; round < 24; round++) {
      for (let x = 0; x < 10; x++)
        B[x] = s[x] ^ s[x + 10] ^ s[x + 20] ^ s[x + 30] ^ s[x + 40];
      for (let x = 0; x < 10; x += 2) {
        const idx1 = (x + 8) % 10;
        const idx0 = (x + 2) % 10;
        const B0 = B[idx0];
        const B1 = B[idx0 + 1];
        const Th = rotlH(B0, B1, 1) ^ B[idx1];
        const Tl = rotlL(B0, B1, 1) ^ B[idx1 + 1];
        for (let y = 0; y < 50; y += 10) {
          s[x + y] ^= Th;
          s[x + y + 1] ^= Tl;
        }
      }
      let curH = s[2];
      let curL = s[3];
      for (let t3 = 0; t3 < 24; t3++) {
        const shift = SHA3_ROTL[t3];
        const Th = rotlH(curH, curL, shift);
        const Tl = rotlL(curH, curL, shift);
        const PI = SHA3_PI[t3];
        curH = s[PI];
        curL = s[PI + 1];
        s[PI] = Th;
        s[PI + 1] = Tl;
      }
      for (let y = 0; y < 50; y += 10) {
        for (let x = 0; x < 10; x++)
          B[x] = s[y + x];
        for (let x = 0; x < 10; x++)
          s[y + x] ^= ~B[(x + 2) % 10] & B[(x + 4) % 10];
      }
      s[0] ^= SHA3_IOTA_H[round];
      s[1] ^= SHA3_IOTA_L[round];
    }
    clean(B);
  }
  var Keccak = class _Keccak extends Hash {
    // NOTE: we accept arguments in bytes instead of bits here.
    constructor(blockLen, suffix, outputLen, enableXOF = false, rounds = 24) {
      super();
      this.pos = 0;
      this.posOut = 0;
      this.finished = false;
      this.destroyed = false;
      this.enableXOF = false;
      this.blockLen = blockLen;
      this.suffix = suffix;
      this.outputLen = outputLen;
      this.enableXOF = enableXOF;
      this.rounds = rounds;
      anumber(outputLen);
      if (!(0 < blockLen && blockLen < 200))
        throw new Error("only keccak-f1600 function is supported");
      this.state = new Uint8Array(200);
      this.state32 = u32(this.state);
    }
    clone() {
      return this._cloneInto();
    }
    keccak() {
      swap32IfBE(this.state32);
      keccakP(this.state32, this.rounds);
      swap32IfBE(this.state32);
      this.posOut = 0;
      this.pos = 0;
    }
    update(data) {
      aexists(this);
      data = toBytes(data);
      abytes(data);
      const { blockLen, state } = this;
      const len = data.length;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        for (let i = 0; i < take; i++)
          state[this.pos++] ^= data[pos++];
        if (this.pos === blockLen)
          this.keccak();
      }
      return this;
    }
    finish() {
      if (this.finished)
        return;
      this.finished = true;
      const { state, suffix, pos, blockLen } = this;
      state[pos] ^= suffix;
      if ((suffix & 128) !== 0 && pos === blockLen - 1)
        this.keccak();
      state[blockLen - 1] ^= 128;
      this.keccak();
    }
    writeInto(out) {
      aexists(this, false);
      abytes(out);
      this.finish();
      const bufferOut = this.state;
      const { blockLen } = this;
      for (let pos = 0, len = out.length; pos < len; ) {
        if (this.posOut >= blockLen)
          this.keccak();
        const take = Math.min(blockLen - this.posOut, len - pos);
        out.set(bufferOut.subarray(this.posOut, this.posOut + take), pos);
        this.posOut += take;
        pos += take;
      }
      return out;
    }
    xofInto(out) {
      if (!this.enableXOF)
        throw new Error("XOF is not possible for this instance");
      return this.writeInto(out);
    }
    xof(bytes) {
      anumber(bytes);
      return this.xofInto(new Uint8Array(bytes));
    }
    digestInto(out) {
      aoutput(out, this);
      if (this.finished)
        throw new Error("digest() was already called");
      this.writeInto(out);
      this.destroy();
      return out;
    }
    digest() {
      return this.digestInto(new Uint8Array(this.outputLen));
    }
    destroy() {
      this.destroyed = true;
      clean(this.state);
    }
    _cloneInto(to) {
      const { blockLen, suffix, outputLen, rounds, enableXOF } = this;
      to || (to = new _Keccak(blockLen, suffix, outputLen, enableXOF, rounds));
      to.state32.set(this.state32);
      to.pos = this.pos;
      to.posOut = this.posOut;
      to.finished = this.finished;
      to.rounds = rounds;
      to.suffix = suffix;
      to.outputLen = outputLen;
      to.enableXOF = enableXOF;
      to.destroyed = this.destroyed;
      return to;
    }
  };
  var gen = (suffix, blockLen, outputLen) => createHasher(() => new Keccak(blockLen, suffix, outputLen));
  var keccak_256 = /* @__PURE__ */ (() => gen(1, 136, 256 / 8))();

  // src/popup/send-guard.js
  var GRAM_NATIVE_FEE = "0.01 GRAM";
  var GRAM_JETTON_FEE = "0.05 GRAM";
  function describeRecipient({ chain: chain2, address, own = [], previous = [] }) {
    const text = String(address || "").trim();
    if (!text) return { ok: false, tone: "idle", key: "" };
    if (chain2 === "eth") return describeEth(text, own, previous);
    if (chain2 === "gram") return describeGram(text, own, previous);
    if (chain2 === "plp") return describePlp(text, own, previous);
    return { ok: true, tone: "idle", key: "" };
  }
  function describeEth(address, own, previous) {
    if (!/^0x[0-9a-fA-F]{40}$/.test(address)) return { ok: false, tone: "bad", key: "send.invalidEth" };
    if (/^0x0{40}$/i.test(address)) return { ok: false, tone: "bad", key: "send.addressZero" };
    const checksum2 = checksumAddress(address);
    const body = address.slice(2);
    const mixed = body !== body.toLowerCase() && body !== body.toUpperCase();
    if (mixed && address !== checksum2) return { ok: false, tone: "bad", key: "send.addressChecksum" };
    return standing("eth", checksum2, own, previous);
  }
  function describeGram(address, own, previous) {
    const id = gramAccount(address);
    if (!id) return { ok: false, tone: "bad", key: "send.invalidGram" };
    if (own.some((item) => gramAccount(item) === id)) return { ok: true, tone: "warn", key: "send.addressOwn" };
    if (previous.some((item) => gramAccount(item) === id)) return { ok: true, tone: "ok", key: "send.addressKnown" };
    const flags = gramFlags(address);
    if (flags && flags.bounceable) return { ok: true, tone: "warn", key: "send.addressBounce" };
    if (flags && flags.testnet) return { ok: true, tone: "warn", key: "send.addressTestnet" };
    return { ok: true, tone: "warn", key: "send.addressNew" };
  }
  function describePlp(address, own, previous) {
    if (!/^Px[0-9a-fA-F]{66}$/.test(address)) return { ok: false, tone: "bad", key: "send.invalidPlp" };
    return standing("plp", address, own, previous);
  }
  function standing(chain2, canonical, own, previous) {
    if (own.some((item) => sameAccount2(chain2, canonical, item))) return { ok: true, tone: "warn", key: "send.addressOwn" };
    if (previous.some((item) => sameAccount2(chain2, canonical, item))) return { ok: true, tone: "ok", key: "send.addressKnown" };
    return { ok: true, tone: "warn", key: "send.addressNew" };
  }
  function sameAccount2(chain2, left, right) {
    if (!left || !right) return false;
    if (chain2 === "eth" || chain2 === "plp") return String(left).toLowerCase() === String(right).toLowerCase();
    return false;
  }
  function checksumAddress(address) {
    const hex = String(address).slice(2).toLowerCase();
    const hash = keccak_256(new TextEncoder().encode(hex));
    let out = "0x";
    for (let i = 0; i < 40; i += 1) {
      const nibble = hash[i >> 1] >> (i % 2 === 0 ? 4 : 0) & 15;
      out += nibble >= 8 ? hex[i].toUpperCase() : hex[i];
    }
    return out;
  }
  function crc16(bytes) {
    let crc = 0;
    for (const byte of bytes) {
      crc ^= byte << 8;
      for (let bit = 0; bit < 8; bit += 1) {
        crc = crc & 32768 ? (crc << 1 ^ 4129) & 65535 : crc << 1 & 65535;
      }
    }
    return crc;
  }
  function fromBase64(text) {
    const normalized = String(text).replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
    const raw = atob(padded);
    return Uint8Array.from(raw, (char) => char.charCodeAt(0));
  }
  function gramAccount(address) {
    const text = String(address || "").trim();
    const raw = text.match(/^-?\d+:([0-9a-fA-F]{64})$/);
    if (raw) return raw[1].toLowerCase();
    let bytes;
    try {
      bytes = fromBase64(text);
    } catch {
      return null;
    }
    if (bytes.length !== 36) return null;
    const crc = bytes[34] << 8 | bytes[35];
    if (crc16(bytes.subarray(0, 34)) !== crc) return null;
    return [...bytes.subarray(2, 34)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  function gramFlags(address) {
    let bytes;
    try {
      bytes = fromBase64(String(address || "").trim());
    } catch {
      return null;
    }
    if (bytes.length !== 36) return null;
    return { bounceable: (bytes[0] & 64) === 0, testnet: (bytes[0] & 128) !== 0 };
  }
  function chainExplorer(kind, hash) {
    const value = String(hash || "").trim();
    if (!value) return "";
    if (kind === "eth" || kind === "token") {
      if (!/^0x[0-9a-fA-F]{64}$/.test(value)) return "";
      return `https://eth-sepolia.blockscout.com/tx/${value}`;
    }
    if (kind === "gram" || kind === "jetton") {
      const hex = gramHashHex(value);
      return hex ? `https://testnet.tonviewer.com/transaction/${hex}` : "";
    }
    return "";
  }
  function gramHashHex(hash) {
    const text = String(hash || "").trim();
    if (/^[0-9a-fA-F]{64}$/.test(text)) return text.toLowerCase();
    try {
      const bytes = fromBase64(text);
      if (bytes.length !== 32) return "";
      return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    } catch {
      return "";
    }
  }

  // src/popup/portfolio.js
  function assetListRows(data) {
    const base = collectWalletAssets(data?.address || "", data?.balance, data?.transactions || []);
    const extra = ["ethereum", "ton"].map((key) => {
      const row = session.networkAssets[key];
      return {
        symbol: row.symbol,
        name: row.name,
        unit: row.unit,
        mark: row.mark,
        network: row.status === "error" ? row.error : row.network,
        balance: 0,
        display: balanceLabel(row).display
      };
    });
    const jettons = (session.networkAssets.jettons || []).map((token) => ({
      symbol: token.symbol,
      assetId: token.contract,
      name: token.symbol,
      unit: token.symbol,
      mark: token.symbol.slice(0, 4),
      network: "GRAM",
      contract: token.contract,
      master: token.master,
      balance: 0,
      display: token.display,
      pinned: Boolean(token.pinned)
    }));
    const tokens = (session.networkAssets.tokens || []).map((token) => ({
      symbol: token.symbol,
      assetId: token.contract,
      name: token.symbol,
      unit: token.symbol,
      mark: token.symbol.slice(0, 4),
      network: "Sepolia",
      contract: token.contract,
      balance: 0,
      display: token.display,
      pinned: Boolean(token.pinned)
    }));
    return [
      ...base.filter((asset) => asset.symbol === "PLP"),
      ...extra,
      ...jettons,
      ...tokens,
      ...base.filter((asset) => asset.symbol !== "PLP" && asset.symbol !== "ETH" && asset.symbol !== "GRAM")
    ];
  }
  function fiatForRow(row) {
    const price = session.usdPrices[String(row.symbol || "").toUpperCase()];
    if (price == null) return null;
    return quoteUsd(row.display, price);
  }
  function withFiat(rows) {
    return rows.map((row) => {
      const key = String(row.symbol || "").toUpperCase();
      const price = session.usdPrices[key];
      const usd = price == null ? null : quoteUsd(row.display, price);
      const change = session.usdChanges[key];
      return {
        ...row,
        ...usd == null ? {} : { fiat: formatUsd(usd) },
        ...price == null ? {} : { spot: formatUsd(price) },
        ...change == null ? {} : { changeText: formatDayChange(change), changeUp: change > 0, changeFlat: change === 0 }
      };
    });
  }
  function dollarHeadline(rows) {
    const waiting = rows.some(
      (row) => !row.contract && (row.symbol === "ETH" || row.symbol === "GRAM") && row.display === "\u2026"
    );
    if (waiting || session.usdPrices.ETH == null && session.usdPrices.GRAM == null) return "\u2026";
    let total = 0;
    let priced = false;
    for (const row of rows) {
      const usd = session.fiatForRow(row);
      if (usd == null) continue;
      total += usd;
      priced = true;
    }
    return priced ? formatUsd(total) : "\u2014";
  }
  function activityFiat(amount, symbol) {
    const price = session.usdPrices[String(symbol || "").toUpperCase()];
    if (price == null) return "";
    const qty = String(amount ?? "").replace(/^[+−-]/, "");
    const usd = quoteUsd(qty, price);
    return usd == null ? "" : formatUsd(usd);
  }
  function nativeCoinSymbol(symbol) {
    const name = String(symbol || "").trim().toUpperCase();
    return name === "ETH" || name === "GRAM" || name === "TON" || name === "PLP";
  }
  function listedAssets(data, { hiddenOnly = false } = {}) {
    return session.withFiat(session.assetListRows(data)).filter((row) => {
      const hidden = isHiddenToken(session.hiddenTokenIds, row);
      return hiddenOnly ? hidden : !hidden;
    });
  }
  function syncTokenTools() {
    const form = $("token-add-form");
    form?.classList.toggle("hidden", Boolean(session.pickAction));
    const btn = $("btn-hidden-tokens");
    if (!btn) return;
    const count = session.hiddenTokenIds.size;
    btn.classList.toggle("hidden", count === 0 && !session.showHiddenTokens);
    btn.textContent = session.showHiddenTokens ? t("tokens.showListed") : t("tokens.hidden", { count: String(count) });
  }
  function persistTokenBook() {
    return chrome.storage.local.set({
      [session.HIDDEN_TOKENS_KEY]: [...session.hiddenTokenIds],
      [session.CUSTOM_TOKENS_KEY]: { tokens: session.customTokens, jettons: session.customJettons }
    });
  }
  function addAmounts(left, right) {
    const parse = (value) => {
      const text = String(value ?? "").replace(/,/g, "");
      if (!/^\d+(\.\d+)?$/.test(text)) return null;
      const [whole2, frac2 = ""] = text.split(".");
      return { whole: whole2, frac: frac2 };
    };
    const a = parse(left);
    const b = parse(right);
    if (!a || !b) return null;
    const scale = Math.max(a.frac.length, b.frac.length);
    const asInt = (part) => BigInt(part.whole + part.frac.padEnd(scale, "0"));
    const raw = (asInt(a) + asInt(b)).toString().padStart(scale + 1, "0");
    const whole = scale ? raw.slice(0, -scale) : raw;
    const frac = scale ? raw.slice(-scale).replace(/0+$/, "") : "";
    return frac ? `${whole}.${frac}` : whole;
  }
  function homeAssetRows(rows) {
    session.assetGroups.clear();
    const natives = [];
    for (const row of rows) {
      const symbol = String(row.symbol || "");
      if (!row.contract || ["ETH", "GRAM", "PLP"].includes(symbol.toUpperCase())) {
        natives.push(row);
        continue;
      }
      const key = symbol.toUpperCase();
      const bucket = session.assetGroups.get(key) || [];
      bucket.push(row);
      session.assetGroups.set(key, bucket);
    }
    const combined = [];
    for (const [key, locations] of session.assetGroups) {
      let display = "0";
      let priced = true;
      for (const row of locations) {
        const next = session.addAmounts(display, row.display);
        if (next == null) priced = false;
        else display = next;
      }
      const first = locations[0];
      combined.push({
        symbol: first.symbol,
        name: first.symbol,
        unit: first.symbol,
        mark: first.symbol.slice(0, 4),
        display: priced ? display : "\u2026",
        assetId: locations.length > 1 ? `group:${key}` : first.assetId || first.contract
      });
    }
    return [...natives, ...combined];
  }
  function openAssetSplit(symbol, trigger) {
    const locations = session.assetGroups.get(String(symbol || "").toUpperCase()) || [];
    if (locations.length < 2) {
      const only = locations[0];
      if (only) void session.openAssetPage(only.assetId || only.contract || only.symbol, { trigger });
      return;
    }
    session.splitSymbol = locations[0].symbol;
    const title = $("asset-split-title");
    if (title) title.textContent = locations[0].symbol;
    renderAssetsList(
      $("asset-split-list"),
      locations.map((row) => ({
        symbol: row.symbol,
        name: row.network || row.symbol,
        unit: row.symbol,
        mark: row.mark || row.symbol.slice(0, 4),
        display: row.display,
        assetId: row.assetId || row.contract || row.symbol,
        contract: row.contract
      })),
      t,
      { allowHide: true }
    );
    session.switchView("split", { trigger });
  }
  function paintHomeAssets(data) {
    const detailed = session.listedAssets(data);
    const held = detailed.filter((row) => row.pinned || !session.isZeroAmount(session.rowAmountText(row)));
    const listed = session.showZeroAssets || held.length === 0 ? detailed : held;
    const rows = session.withFiat(session.homeAssetRows(listed));
    const total = $("balance-display");
    if (total) total.textContent = session.balancesHidden ? "****" : session.dollarHeadline(rows);
    renderAssetsList($("home-assets-list"), session.maskAssetBalances(rows), t, {
      address: data.address,
      transactions: data.transactions || []
    });
    renderActivityPreview($("home-activity-preview"), session.homeActivityItems(data), t("home.noActivity"));
    session.paintPendingConfirmsFromHome?.();
    void session.refreshPendingConfirms?.();
    if (session.currentView === "assets") {
      const pool = session.showHiddenTokens ? session.listedAssets(data, { hiddenOnly: true }) : detailed;
      renderAssetsList(
        $("assets-list"),
        pool.map((row) => ({ ...row, hidden: session.showHiddenTokens })),
        t,
        { allowHide: true }
      );
    }
    if (session.currentView === "activity") session.renderActivityScreen();
    session.syncTokenTools();
  }
  function applyNetworkResult(row, settled, address) {
    if (settled.status === "fulfilled") {
      return { ...row, status: "ok", display: settled.value.display, address, error: "" };
    }
    return {
      ...row,
      status: "error",
      address,
      error: settled.reason?.message || "Balance unavailable",
      display: "\u2014"
    };
  }
  async function loadNetworkBalances(walletId) {
    session.networkBalanceQueued = walletId;
    if (session.networkBalanceJob) return session.networkBalanceJob;
    session.networkBalanceJob = (async () => {
      try {
        while (session.networkBalanceQueued != null) {
          const id = session.networkBalanceQueued;
          session.networkBalanceQueued = null;
          await session.runNetworkBalances(id);
        }
      } finally {
        session.networkBalanceJob = null;
        if (session.networkBalanceQueued != null) void session.loadNetworkBalances(session.networkBalanceQueued);
      }
    })();
    return session.networkBalanceJob;
  }
  async function runNetworkBalances(walletId) {
    const gen2 = ++session.networkBalanceGen;
    if (session.networkAssets.ethereum.status !== "ok") {
      session.networkAssets.ethereum = { ...session.networkAssets.ethereum, status: "loading", error: "" };
    }
    if (session.networkAssets.ton.status !== "ok") {
      session.networkAssets.ton = { ...session.networkAssets.ton, status: "loading", error: "" };
    }
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
    const ethDone = api({ method: "sepoliaBalance", params: { walletId } }).then((result) => {
      if (gen2 !== session.networkBalanceGen) return;
      session.networkAssets.ethereum = {
        ...session.networkAssets.ethereum,
        status: "ok",
        address: result.address,
        display: result.display,
        error: ""
      };
      if (session.homePageData) session.paintHomeAssets(session.homePageData);
    }).catch((err) => {
      if (gen2 !== session.networkBalanceGen) return;
      if (String(err?.message || "").includes("Wallet locked")) {
        void session.refreshUnlockState();
        return;
      }
      session.networkAssets.ethereum = {
        ...session.networkAssets.ethereum,
        status: "error",
        error: err?.message || "Balance unavailable",
        display: "\u2014"
      };
      if (session.homePageData) session.paintHomeAssets(session.homePageData);
    });
    let nets;
    try {
      nets = await api({ method: "networkAccounts", params: { walletId } });
    } catch (err) {
      if (gen2 !== session.networkBalanceGen) return;
      if (String(err?.message || "").includes("Wallet locked")) {
        void session.refreshUnlockState();
        return;
      }
      const message = err?.message || "Address unavailable";
      if (session.networkAssets.ethereum.status !== "ok") {
        session.networkAssets.ethereum = { ...session.networkAssets.ethereum, status: "error", error: message };
      }
      session.networkAssets.ton = { ...session.networkAssets.ton, status: "error", error: message };
      if (session.homePageData) session.paintHomeAssets(session.homePageData);
      return;
    }
    if (gen2 !== session.networkBalanceGen) return;
    if (!session.networkAssets.ethereum.address) {
      session.networkAssets.ethereum = { ...session.networkAssets.ethereum, address: nets.ethereum };
    }
    const settings = await api({ method: "getSettings" });
    const ton = await Promise.allSettled([fetchTonTestnetBalance(nets.ton, { endpoint: settings.tonRpcUrl })]);
    if (gen2 !== session.networkBalanceGen) return;
    session.networkAssets.ton = session.applyNetworkResult(session.networkAssets.ton, ton[0], nets.ton);
    session.networkAssets.ton.nonBounceable = nets.tonNonBounceable || "";
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
    await session.loadTonActivity(nets.ton, settings.tonRpcUrl, gen2);
    await ethDone;
    await session.loadEthereumActivity(session.networkAssets.ethereum.address || nets.ethereum, settings.sepoliaRpcUrl, gen2);
  }
  function networkReceiveAddress(asset) {
    return receiveText(asset, {
      platarium: session.homePageData?.address || "",
      ethereum: session.networkAssets.ethereum.address,
      ton: session.networkAssets.ton.address
    });
  }
  function assetIds(item) {
    return [item?.contract, item?.master].map((value) => String(value || "").trim().toLowerCase()).filter(Boolean);
  }
  function sameTrackedAsset(row, asset) {
    const want = session.assetIds(asset);
    const have = session.assetIds(row);
    if (want.length && have.length) return have.some((id) => want.includes(id));
    return String(row.unit || "").toUpperCase() === String(asset.symbol || "").toUpperCase();
  }
  function chainPageData(asset, history, row) {
    const same = history.address === row.address && !!row.address;
    return {
      address: session.networkReceiveAddress(asset),
      balance: "0",
      transactions: [],
      displayBalance: balanceLabel(row).display,
      networkLabel: row.status === "error" ? row.error : row.network,
      chainRows: same && history.status === "ok" ? history.rows : [],
      historyError: same && history.status === "error" ? history.error : "",
      historyPending: !(same && (history.status === "ok" || history.status === "error"))
    };
  }
  function ethPageData() {
    return session.chainPageData("ETH", session.ethereumHistory, session.networkAssets.ethereum);
  }
  function tonPageData() {
    return session.chainPageData("GRAM", session.tonHistory, session.networkAssets.ton);
  }
  function jettonPageData(jetton) {
    const ready = session.tonHistory.address && (session.tonHistory.status === "ok" || session.tonHistory.status === "error");
    return {
      address: session.networkReceiveAddress("GRAM"),
      balance: "0",
      transactions: [],
      displayBalance: jetton.display,
      assetSymbol: jetton.symbol,
      assetKind: "jetton",
      networkLabel: "GRAM",
      contract: jetton.contract,
      chainRows: ready ? (session.tonHistory.rows || []).filter((row) => session.sameTrackedAsset(row, jetton)) : [],
      historyError: ready && session.tonHistory.status === "error" ? session.tonHistory.error : "",
      historyPending: !ready
    };
  }
  function tokenPageData(token) {
    const ready = session.ethereumHistory.address && (session.ethereumHistory.status === "ok" || session.ethereumHistory.status === "error");
    return {
      address: session.networkReceiveAddress("ETH"),
      balance: "0",
      transactions: [],
      displayBalance: token.display,
      assetSymbol: token.symbol,
      assetKind: "token",
      networkLabel: "Sepolia",
      contract: token.contract,
      chainRows: ready ? (session.ethereumHistory.rows || []).filter((row) => session.sameTrackedAsset(row, token)) : [],
      historyError: ready && session.ethereumHistory.status === "error" ? session.ethereumHistory.error : "",
      historyPending: !ready
    };
  }
  function portfolioDayChangePct(rows) {
    let totalUsd = 0;
    let weighted = 0;
    for (const row of rows) {
      const usd = session.fiatForRow(row);
      if (usd == null || usd < 1e-12) continue;
      const key = String(row.symbol || "").toUpperCase();
      const ch = session.usdChanges[key];
      if (ch == null) continue;
      totalUsd += usd;
      weighted += usd * ch;
    }
    if (totalUsd < 1e-9) return null;
    return weighted / totalUsd;
  }
  function renderHomePage(data, walletName) {
    session.homePageData = data;
    const balText = session.formatBalanceDisplay(data.balance);
    const mir = $("dash-asset-native-bal");
    if (mir) mir.textContent = balText;
    const detailed = session.listedAssets(data);
    const held = detailed.filter((row) => row.pinned || !session.isZeroAmount(session.rowAmountText(row)));
    const listed = session.showZeroAssets || held.length === 0 ? detailed : held;
    const rows = session.withFiat(session.homeAssetRows(listed));
    const portfolioCh = session.portfolioDayChangePct(rows);
    const plpChange = compute24hChange(data.balance, data.transactions, data.address, "PLP");
    const changeEl = $("home-balance-change");
    if (changeEl) {
      if (session.balancesHidden || $("balance-display")?.textContent === "\u2026") {
        changeEl.classList.add("hidden");
      } else if (portfolioCh != null) {
        const positive = portfolioCh >= 0;
        changeEl.classList.toggle("home-change-pill--down", !positive);
        const sign = positive ? "+" : "\u2212";
        changeEl.textContent = `${sign}${Math.abs(portfolioCh).toFixed(2)}% ${t("home.last24h")}`;
        changeEl.classList.remove("hidden");
      } else {
        changeEl.classList.toggle("home-change-pill--down", !plpChange.positive);
        const sign = plpChange.positive ? "+" : "\u2212";
        changeEl.textContent = `${sign}${plpChange.label}% ${t("home.last24h")}`;
        changeEl.classList.remove("hidden");
      }
    }
    session.paintHomeAssets(data, plpChange);
    const hold = $("home-hold-line");
    if (hold) {
      const fromTx = holdsFromTransactions(data.address, data.transactions);
      const locked = Math.max(Number(data.lockedUplp) || 0, fromTx.locked);
      const receivable = Math.max(Number(data.receivableUplp) || 0, fromTx.receivable);
      if ((locked > 0 || receivable > 0) && !session.balancesHidden) {
        hold.textContent = t("home.holdLine", {
          locked: formatUplpAsPlp(locked),
          receivable: formatUplpAsPlp(receivable)
        });
        hold.classList.remove("hidden");
      } else {
        hold.textContent = "";
        hold.classList.add("hidden");
      }
    }
    session.updateHomeProfile({ name: walletName, address: data.address, id: $("wallet-select")?.value });
    if (data?.address) {
      void session.announceIncoming(`plp:${data.address}`, plpIncomingRows(data.address, data.transactions));
      session.saveWatch();
    }
  }
  async function refreshHomePage2(hook = "visible") {
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      session.renderHomePage({ address: "", balance: session.ZERO_BALANCE, transactions: [] }, "");
      return;
    }
    const cached = await session.readBalanceCache(wid);
    const memoryMatches = session.homePageData?.address === w.address;
    if (!memoryMatches) session.resetChainBalances();
    if (!memoryMatches && cached?.profile?.address === w.address) {
      session.applyBalanceCache(cached);
      if (!session.balanceFetchedAt.has(wid)) session.balanceFetchedAt.set(wid, cached.savedAt || 0);
      session.renderHomePage(cached.profile, w.name);
    } else if (memoryMatches) {
      session.renderHomePage(session.homePageData, w.name);
    }
    const savedAt = session.balanceFetchedAt.get(wid) || cached?.savedAt || 0;
    if (!shouldFetchBalance(hook, savedAt || null)) return;
    session.balanceFetchedAt.set(wid, Date.now());
    try {
      const profile = await session.fetchAddressProfile(w.address);
      if ($("wallet-select").value !== wid) return;
      session.renderHomePage(profile, w.name);
    } catch {
      if (!memoryMatches && !cached?.profile && $("wallet-select").value === wid) {
        session.renderHomePage({ address: w.address, balance: session.ZERO_BALANCE, transactions: [] }, w.name);
      }
    }
    if ($("wallet-select").value !== wid) return;
    await session.loadNetworkBalances(wid);
    if ($("wallet-select").value !== wid) return;
    await session.loadUsdPrices();
    if ($("wallet-select").value !== wid || session.homePageData?.address !== w.address) return;
    await session.writeBalanceCache(wid);
  }
  async function refreshAssetsPage() {
    const listEl = $("assets-list");
    if (!listEl) return;
    let data = session.homePageData;
    if (!data?.address) {
      const wid = $("wallet-select").value;
      const wallets = await api({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (!w) {
        renderAssetsList(listEl, [], t);
        return;
      }
      try {
        data = await session.fetchAddressProfile(w.address);
        session.homePageData = data;
      } catch {
        data = { address: w.address, balance: session.ZERO_BALANCE, transactions: [] };
      }
    }
    renderAssetsList(listEl, session.listedAssets(data), t, { allowHide: true });
    session.syncPickTitle();
    session.syncTokenTools();
  }
  async function addTrackedToken(raw) {
    const text = String(raw || "").trim();
    const err = $("token-add-err");
    if (err) err.textContent = "";
    const eth = /^0x[0-9a-fA-F]{40}$/.test(text);
    const gram = !eth && Boolean(gramAccount(text));
    if (!eth && !gram) {
      if (err) err.textContent = t("tokens.invalid");
      return;
    }
    if (eth && !session.networkAssets.ethereum.address) {
      if (err) err.textContent = t("send.selectAccount");
      return;
    }
    if (gram && !session.networkAssets.ton.address) {
      if (err) err.textContent = t("send.selectAccount");
      return;
    }
    const settings = await api({ method: "getSettings" });
    try {
      if (eth) {
        const token = await readSepoliaToken(text, session.networkAssets.ethereum.address, { endpoint: settings.sepoliaRpcUrl });
        if (session.nativeCoinSymbol(token.symbol)) throw new Error("native");
        token.pinned = true;
        session.customTokens = mergeTracked(session.customTokens, [token]);
        session.networkAssets.tokens = mergeTracked(session.networkAssets.tokens, session.customTokens);
        session.hiddenTokenIds.delete(String(token.contract).toLowerCase());
      } else {
        const jetton = await fetchJettonByMaster(session.networkAssets.ton.address, text, { endpoint: settings.tonRpcUrl });
        if (session.nativeCoinSymbol(jetton.symbol)) throw new Error("native");
        jetton.pinned = true;
        session.customJettons = mergeTracked(session.customJettons, [jetton]);
        session.networkAssets.jettons = mergeTracked(session.networkAssets.jettons, session.customJettons);
        session.hiddenTokenIds.delete(String(jetton.contract || "").toLowerCase());
        session.hiddenTokenIds.delete(String(jetton.master || "").toLowerCase());
      }
      session.showHiddenTokens = false;
      await session.persistTokenBook();
      if (session.homePageData) session.paintHomeAssets(session.homePageData);
      if ($("token-add-input")) $("token-add-input").value = "";
      if (err) err.textContent = t("tokens.added");
    } catch (e) {
      if (err) err.textContent = e?.message === "native" ? t("tokens.native") : e?.message || t("tokens.invalid");
    }
  }
  function syncPickTitle() {
    const title = $("assets-screen-title");
    if (!title) return;
    if (session.pickAction === "receive") title.textContent = t("home.receive");
    else if (session.pickAction === "send") title.textContent = t("wallet.send");
    else title.textContent = t("home.myAssets");
  }
  async function openAssetPick(action, trigger) {
    session.pickAction = action;
    session.syncPickTitle();
    session.switchView("assets", { trigger });
    await session.refreshAssetsPage();
  }
  async function openAssetsPage(trigger = null) {
    session.pickAction = null;
    session.syncPickTitle();
    session.switchView("assets", { trigger });
    await session.refreshAssetsPage();
  }
  function closeAssetsPage(trigger = null) {
    session.pickAction = null;
    session.syncPickTitle();
    session.switchView("wallet", { trigger: trigger ?? $("btn-assets-back") });
  }
  Object.assign(session, {
    assetListRows,
    fiatForRow,
    withFiat,
    dollarHeadline,
    activityFiat,
    nativeCoinSymbol,
    listedAssets,
    syncTokenTools,
    persistTokenBook,
    addAmounts,
    homeAssetRows,
    openAssetSplit,
    paintHomeAssets,
    applyNetworkResult,
    loadNetworkBalances,
    runNetworkBalances,
    networkReceiveAddress,
    assetIds,
    sameTrackedAsset,
    chainPageData,
    ethPageData,
    tonPageData,
    jettonPageData,
    tokenPageData,
    renderHomePage,
    portfolioDayChangePct,
    refreshHomePage: refreshHomePage2,
    refreshAssetsPage,
    addTrackedToken,
    syncPickTitle,
    openAssetPick,
    openAssetsPage,
    closeAssetsPage
  });

  // src/popup/activity-screen.js
  function esc2(s) {
    return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function pendingPayload(deal) {
    return {
      id: deal.escrow_id || deal.escrowId || deal.id || "",
      amount: Number(deal.amount ?? 0),
      creator: deal.creator || "",
      beneficiary: deal.beneficiary || "",
      node: deal.node || "",
      terms: deal.terms || ""
    };
  }
  function renderPendingConfirms(listEl, deals, busyId = "") {
    if (!listEl) return;
    const rows = Array.isArray(deals) ? deals : [];
    if (!rows.length) {
      listEl.innerHTML = "";
      listEl.classList.add("hidden");
      return;
    }
    listEl.classList.remove("hidden");
    listEl.innerHTML = `<p class="activity-pending-title">${esc2(t("activity.pendingTitle"))}</p>`;
    for (const deal of rows) {
      const payload = pendingPayload(deal);
      if (!payload.id) continue;
      const card = document.createElement("article");
      card.className = "activity-pending-card";
      card.dataset.payload = JSON.stringify(payload);
      const amount = formatUplpAsPlp(payload.amount);
      const busy = busyId && busyId === payload.id;
      card.innerHTML = `
      <div class="activity-pending-copy">
        <p class="activity-pending-label">${esc2(t("activity.pendingAccept"))}</p>
        <p class="activity-pending-meta mono" title="${esc2(payload.id)}">${esc2(payload.id)}</p>
      </div>
      <p class="activity-pending-amount">${esc2(amount)} <span class="activity-pending-unit">PLP</span></p>
      <button type="button" class="btn btn-primary btn-sm activity-pending-btn" data-pending-act="accept" ${busy ? "disabled" : ""}>
        ${esc2(busy ? t("deals.loading") : t("deals.accept"))}
      </button>
    `;
      listEl.appendChild(card);
    }
  }
  function paintPendingConfirmsFromHome() {
    const data = session.homePageData;
    const address = data?.address || "";
    const deals = address ? pendingAcceptDeals(address, data?.transactions || []) : [];
    session.pendingConfirmDeals = deals;
    renderPendingConfirms($("home-activity-pending"), deals, session.pendingConfirmBusy);
    if (session.currentView === "activity") {
      renderPendingConfirms($("activity-pending"), deals, session.pendingConfirmBusy);
    }
  }
  async function refreshPendingConfirms() {
    if (!session.dealsController?.listPendingAccept) {
      paintPendingConfirmsFromHome();
      return;
    }
    try {
      const deals = await session.dealsController.listPendingAccept();
      session.pendingConfirmDeals = deals;
      renderPendingConfirms($("home-activity-pending"), deals, session.pendingConfirmBusy);
      if (session.currentView === "activity") {
        renderPendingConfirms($("activity-pending"), deals, session.pendingConfirmBusy);
      }
    } catch {
      paintPendingConfirmsFromHome();
    }
  }
  async function acceptPendingConfirm(payload) {
    if (!payload?.id || !session.dealsController?.acceptPending) return;
    session.pendingConfirmBusy = payload.id;
    paintPendingConfirmsFromHome();
    if (session.pendingConfirmDeals?.length) {
      renderPendingConfirms($("home-activity-pending"), session.pendingConfirmDeals, session.pendingConfirmBusy);
      renderPendingConfirms($("activity-pending"), session.pendingConfirmDeals, session.pendingConfirmBusy);
    }
    try {
      await session.dealsController.acceptPending(payload);
      session.pendingConfirmBusy = "";
      await session.refreshHomePage?.("pending-accept");
      await refreshPendingConfirms();
    } catch (error) {
      session.pendingConfirmBusy = "";
      await refreshPendingConfirms();
      throw error;
    }
  }
  function activityFeedItems(data) {
    const items = [];
    const address = data?.address || "";
    for (const tx of data?.transactions || []) {
      const dir = txDirection(address, tx);
      const lock = isDealLock(tx);
      const sign = lock ? "" : dir === "in" ? "+" : dir === "out" ? "\u2212" : "";
      const role = lock ? dealRole(address, tx) : "";
      items.push({
        time: Number(tx.timestamp) || 0,
        direction: lock ? "other" : dir === "in" || dir === "out" ? dir : "other",
        label: lock ? role === "beneficiary" ? t("deals.guaranteedBadge") : t("deals.lockedBadge") : dir === "in" ? t("asset.received") : dir === "out" ? t("asset.sent") : t("asset.self"),
        symbol: "PLP",
        amount: `${sign}${formatUplpAsPlp(tx.value ?? "0", 8)}`,
        unit: "PLP",
        fiat: session.activityFiat(formatUplpAsPlp(tx.value ?? "0", 8), "PLP"),
        hash: String(tx.hash || tx.tx_hash || tx.id || ""),
        from: tx.from || "",
        to: tx.to || "",
        kind: "plp",
        status: tx.status,
        blockNumber: tx.blockNumber,
        fee: tx.fee_uplp != null && tx.fee_uplp !== "" ? `${tx.fee_uplp} \u03BCPLP` : ""
      });
    }
    for (const row of [...session.ethereumHistory.rows || [], ...session.tonHistory.rows || []]) {
      const sign = row.direction === "in" ? "+" : row.direction === "out" ? "\u2212" : "";
      const kind = activityReceiptKind(row);
      items.push({
        time: Number(row.timestamp) || 0,
        direction: row.direction === "in" || row.direction === "out" ? row.direction : "other",
        label: row.direction === "in" ? t("asset.received") : row.direction === "out" ? t("asset.sent") : t("asset.self"),
        symbol: row.unit,
        amount: `${sign}${row.display}`,
        unit: row.unit,
        fiat: session.activityFiat(row.display, row.unit),
        hash: String(row.hash || ""),
        from: row.from || "",
        to: row.to || "",
        kind,
        status: row.status
      });
    }
    session.activityReceiptById.clear();
    return items.sort((a, b) => b.time - a.time).map((item) => {
      const receiptId = [item.hash, item.unit, item.time, item.direction, item.amount].join("|");
      const stamped = { ...item, receiptId, timeLabel: item.time ? formatTxAge(item.time, t) : "" };
      session.activityReceiptById.set(receiptId, stamped);
      return stamped;
    });
  }
  function paintActivityReceipt(item) {
    const panel = $("activity-receipt");
    if (!panel || !item) return;
    const set = (id, text) => {
      const el = $(id);
      if (el) el.textContent = text || "\u2014";
    };
    const statusKey = activityStatusKey(item);
    set("activity-receipt-status", statusKey ? t(statusKey) : String(item.status || "\u2014"));
    set("activity-receipt-asset", item.unit || item.symbol);
    set("activity-receipt-amount", `${String(item.amount || "").replace(/^[+−-]/, "")} ${item.unit || ""}`.trim());
    set("activity-receipt-from", item.from);
    set("activity-receipt-to", item.to);
    set("activity-receipt-hash", item.hash);
    const feeLabel = $("activity-receipt-fee-label");
    if (feeLabel) feeLabel.textContent = t("send.feePaid");
    set("activity-receipt-fee", item.fee || (item.kind === "plp" || !item.hash ? "\u2014" : t("send.feeLoading")));
    const link = $("activity-receipt-explorer");
    const explorerRow = $("activity-receipt-explorer-row");
    const url = chainExplorer(item.kind, item.hash);
    if (link && explorerRow) {
      if (url) {
        explorerRow.classList.remove("hidden");
        link.href = url;
        link.textContent = t("send.openExplorer");
      } else {
        explorerRow.classList.add("hidden");
        link.removeAttribute("href");
        link.textContent = "";
      }
    }
    panel.classList.remove("hidden");
    panel.scrollIntoView({ block: "nearest" });
  }
  async function fillActivityFee(item, watch) {
    if (!item?.hash || item.fee || item.kind === "plp") return;
    if (watch !== session.activityReceiptWatch) return;
    try {
      const settings = await api({ method: "getSettings" });
      const receipt = item.kind === "eth" || item.kind === "token" ? await readSepoliaReceipt(item.hash, settings.sepoliaRpcUrl) : await readGramReceipt(item.hash, settings.tonRpcUrl);
      if (watch !== session.activityReceiptWatch) return;
      const fee = $("activity-receipt-fee");
      const status = $("activity-receipt-status");
      if (fee) fee.textContent = receipt?.display || "\u2014";
      if (status && receipt?.status) {
        status.textContent = receipt.status === "failed" ? t("send.statusFailed") : t("send.statusConfirmed");
      }
      const feeLabel = $("activity-receipt-fee-label");
      if (feeLabel && receipt?.display) feeLabel.textContent = t("send.feePaid");
    } catch {
      if (watch !== session.activityReceiptWatch) return;
      const fee = $("activity-receipt-fee");
      if (fee && fee.textContent === t("send.feeLoading")) fee.textContent = "\u2014";
    }
  }
  function openActivityReceipt(id) {
    const item = session.activityReceiptById.get(id);
    if (!item) return;
    const show = () => {
      const watch = ++session.activityReceiptWatch;
      session.paintActivityReceipt(item);
      void session.fillActivityFee(item, watch);
    };
    if (session.currentView !== "activity") session.switchView("activity", { onSettled: show });
    else show();
  }
  function homeActivityItems(data) {
    return session.activityFeedItems(data).slice(0, 3);
  }
  function renderActivityScreen() {
    const all = session.activityFeedItems(session.homePageData);
    const symbols = activitySymbols(all);
    if (session.activityAssetFilter !== "all" && !symbols.includes(session.activityAssetFilter)) session.activityAssetFilter = "all";
    const filters = $("activity-filters");
    if (filters) {
      filters.innerHTML = "";
      for (const symbol of ["all", ...symbols]) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `activity-filter${session.activityAssetFilter === symbol ? " active" : ""}`;
        btn.dataset.filter = symbol;
        btn.textContent = symbol === "all" ? t("activity.all") : symbol;
        filters.appendChild(btn);
      }
    }
    const pending = session.pendingConfirmDeals?.length ? session.pendingConfirmDeals : pendingAcceptDeals(session.homePageData?.address || "", session.homePageData?.transactions || []);
    renderPendingConfirms($("activity-pending"), pending, session.pendingConfirmBusy);
    renderActivityPreview($("activity-tx-list"), filterActivity(all, session.activityAssetFilter), t("home.noActivity"));
    const more = $("btn-activity-more");
    const hasMore = Boolean(
      session.ethereumHistory.nativeNext || session.ethereumHistory.tokenNext || session.tonHistory.nativeNext || session.tonHistory.jettonNext
    );
    more?.classList.toggle("hidden", !hasMore);
    if (more) more.disabled = session.activityLoadingMore;
  }
  async function refreshActivityPage() {
    const listEl = $("activity-tx-list");
    if (!listEl) return;
    let data = session.homePageData;
    if (!data?.address) {
      const wid = $("wallet-select").value;
      const wallets = await api({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (!w) {
        renderActivityPreview(listEl, [], t("home.noActivity"));
        return;
      }
      try {
        data = await session.fetchAddressProfile(w.address);
        session.homePageData = data;
      } catch {
        data = { address: w.address, balance: session.ZERO_BALANCE, transactions: [] };
      }
    }
    session.renderActivityScreen();
  }
  async function loadOlderActivity() {
    if (session.activityLoadingMore) return;
    session.activityLoadingMore = true;
    const err = $("activity-more-err");
    if (err) err.textContent = "";
    session.renderActivityScreen();
    try {
      const settings = await api({ method: "getSettings" });
      if (session.ethereumHistory.nativeNext && session.ethereumHistory.address) {
        const page = await readSepoliaHistory(session.ethereumHistory.address, {
          endpoint: settings.sepoliaRpcUrl,
          known: session.receiptMemory,
          nativePage: session.ethereumHistory.nativeNext
        });
        session.ethereumHistory.rows = mergeHistory(session.ethereumHistory.rows, page.rows);
        session.ethereumHistory.nativeNext = session.nextCursor(session.ethereumHistory.nativeNext, page.nativeNext);
        session.ethereumHistory.nativeLoaded = true;
      }
      if (session.ethereumHistory.tokenNext && session.ethereumHistory.address) {
        const page = await fetchSepoliaAssets(session.ethereumHistory.address, { page: session.ethereumHistory.tokenNext });
        session.ethereumHistory.rows = mergeHistory(session.ethereumHistory.rows, page.rows);
        session.ethereumHistory.tokenNext = session.nextCursor(session.ethereumHistory.tokenNext, page.transfersNext);
        session.ethereumHistory.tokenLoaded = true;
      }
      if (session.tonHistory.nativeNext != null && session.tonHistory.address) {
        const page = await fetchTonTestnetHistory(session.tonHistory.address, {
          endpoint: settings.tonRpcUrl,
          offset: session.tonHistory.nativeNext,
          paged: true
        });
        session.tonHistory.rows = mergeHistory(session.tonHistory.rows, page.rows);
        session.tonHistory.nativeNext = session.nextCursor(session.tonHistory.nativeNext, page.next);
        session.tonHistory.nativeLoaded = true;
      }
      if (session.tonHistory.jettonNext != null && session.tonHistory.address) {
        const page = await fetchTonJettons(session.tonHistory.address, {
          endpoint: settings.tonRpcUrl,
          transferOffset: session.tonHistory.jettonNext
        });
        session.tonHistory.rows = mergeHistory(session.tonHistory.rows, page.rows);
        session.tonHistory.jettonNext = session.nextCursor(session.tonHistory.jettonNext, page.transfersNext);
        session.tonHistory.jettonLoaded = true;
      }
      if (session.homePageData) session.paintHomeAssets(session.homePageData);
    } catch (e) {
      if (err) err.textContent = e?.message || t("activity.loadFailed");
    } finally {
      session.activityLoadingMore = false;
      session.renderActivityScreen();
    }
  }
  async function openActivityPage(trigger = null) {
    session.switchView("activity", { trigger: trigger ?? $("btn-home-see-activity") });
    await session.refreshActivityPage();
  }
  function closeActivityPage(trigger = null) {
    session.switchView("wallet", { trigger: trigger ?? $("btn-activity-back") });
  }
  Object.assign(session, {
    activityFeedItems,
    paintActivityReceipt,
    fillActivityFee,
    openActivityReceipt,
    homeActivityItems,
    renderActivityScreen,
    refreshActivityPage,
    loadOlderActivity,
    openActivityPage,
    closeActivityPage,
    renderPendingConfirms,
    paintPendingConfirmsFromHome,
    refreshPendingConfirms,
    acceptPendingConfirm
  });

  // src/networks/incoming.js
  var SEEN_KEY = "platariumSeenIncoming";
  async function takeFreshIncoming(scope, rows) {
    const stored = await chrome.storage.local.get(SEEN_KEY);
    const book = stored?.[SEEN_KEY] && typeof stored[SEEN_KEY] === "object" ? { ...stored[SEEN_KEY] } : {};
    const prior = Object.prototype.hasOwnProperty.call(book, scope) ? book[scope] : null;
    const { fresh, seen } = freshIncoming(rows, prior);
    book[scope] = seen;
    await chrome.storage.local.set({ [SEEN_KEY]: book });
    return fresh.slice(0, 3);
  }

  // src/popup/chain-feed.js
  function saveWatch() {
    chrome.storage.local.set({
      platariumWatch: {
        ethereum: session.networkAssets.ethereum.address || "",
        ton: session.networkAssets.ton.address || "",
        platarium: session.homePageData?.address || ""
      }
    }).catch(() => {
    });
  }
  async function announceIncoming(scope, rows) {
    try {
      const fresh = await takeFreshIncoming(scope, rows);
      if (!fresh.length || !chrome.notifications?.create) return;
      for (const row of fresh) {
        const amount = `${row.display} ${row.unit || ""}`.trim();
        chrome.notifications.create(`platarium-in-${crypto.randomUUID()}`, {
          type: "basic",
          iconUrl: chrome.runtime.getURL("assets/platarium-wallet-logo.png"),
          title: t("incoming.title"),
          message: t("incoming.body", { amount }),
          priority: 1
        });
      }
    } catch {
    }
  }
  function nextCursor(previous, next) {
    if (next == null || sameCursor(previous, next)) return null;
    return next;
  }
  async function loadUsdPrices() {
    try {
      const next = await fetchUsdPrices();
      session.usdPrices = {
        ETH: next.ETH ?? session.usdPrices.ETH,
        GRAM: next.GRAM ?? session.usdPrices.GRAM,
        USDT: next.USDT ?? session.usdPrices.USDT
      };
      session.usdChanges = {
        ETH: next.change?.ETH ?? session.usdChanges.ETH,
        GRAM: next.change?.GRAM ?? session.usdChanges.GRAM,
        USDT: next.change?.USDT ?? session.usdChanges.USDT
      };
    } catch {
    }
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
  }
  async function loadEthereumActivity(address, endpoint, gen2) {
    let history = { rows: [], contracts: [] };
    let historyError = "";
    try {
      history = await readSepoliaHistory(address, { endpoint, known: session.receiptMemory });
    } catch (err) {
      historyError = err?.message || "History unavailable";
    }
    let discovered = { tokens: [], rows: [] };
    try {
      discovered = await fetchSepoliaAssets(address);
    } catch {
      discovered = { tokens: [], rows: [] };
    }
    if (gen2 !== session.networkBalanceGen) return;
    for (const row of history.rows) {
      if (row.status === "success" || row.status === "failed") session.receiptMemory.set(row.hash, row.status);
    }
    const byContract = new Map(discovered.tokens.map((token) => [token.contract, token]));
    for (const contract of history.contracts) {
      if (byContract.has(contract)) continue;
      try {
        byContract.set(contract, await readSepoliaToken(contract, address, { endpoint }));
      } catch {
      }
    }
    if (gen2 !== session.networkBalanceGen) return;
    const seen = new Set(history.rows.map((row) => `${row.hash}:${row.contract || ""}`));
    const rows = [
      ...history.rows.map((row) => {
        const token = row.contract ? byContract.get(String(row.contract).toLowerCase()) : null;
        if (!token || row.unit !== "token") return row;
        return {
          ...row,
          display: formatChainUnits(BigInt(row.value), token.decimals),
          unit: token.symbol
        };
      }),
      ...discovered.rows.filter((row) => !seen.has(`${row.hash}:${row.contract || ""}`))
    ];
    if (!rows.length && historyError && byContract.size === 0 && !session.customTokens.length) {
      session.ethereumHistory = { status: "error", rows: [], error: historyError, address, nativeNext: null, tokenNext: null };
    } else {
      const same = session.ethereumHistory.address === address && session.ethereumHistory.status === "ok";
      session.ethereumHistory = {
        status: "ok",
        error: "",
        address,
        rows: mergeHistory(same ? session.ethereumHistory.rows : [], rows),
        nativeNext: same && session.ethereumHistory.nativeLoaded ? session.ethereumHistory.nativeNext : history.nativeNext || null,
        tokenNext: same && session.ethereumHistory.tokenLoaded ? session.ethereumHistory.tokenNext : discovered.transfersNext || null,
        nativeLoaded: same ? Boolean(session.ethereumHistory.nativeLoaded) : false,
        tokenLoaded: same ? Boolean(session.ethereumHistory.tokenLoaded) : false
      };
      session.networkAssets.tokens = mergeTracked([...byContract.values()], session.customTokens).filter((token) => !session.nativeCoinSymbol(token.symbol));
      void session.announceIncoming(`eth:${address}`, session.ethereumHistory.rows);
      session.saveWatch();
    }
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
    if (session.selectedAsset === "ETH") session.renderAssetPage(session.ethPageData());
    const openToken = (session.networkAssets.tokens || []).find((item) => item.contract === session.selectedAsset);
    if (openToken && session.currentView === "asset") session.renderAssetPage(session.tokenPageData(openToken));
    if (session.currentView === "activity") session.renderActivityScreen();
  }
  async function loadTonActivity(address, endpoint, gen2) {
    const previous = session.tonHistory;
    let jettons = session.networkAssets.jettons || [];
    let jettonRows = [];
    let jettonNext = null;
    try {
      const assets = await fetchTonJettons(address, {
        endpoint,
        onBalances(found) {
          if (gen2 !== session.networkBalanceGen || !found.length) return;
          session.networkAssets.jettons = mergeTracked(found, session.customJettons).filter((token) => !session.nativeCoinSymbol(token.symbol));
          if (session.homePageData) session.paintHomeAssets(session.homePageData);
        }
      });
      jettons = assets.jettons;
      jettonRows = assets.rows;
      jettonNext = assets.transfersNext || null;
    } catch {
      jettons = session.networkAssets.jettons || [];
    }
    let nativeRows = [];
    let nativeError = "";
    let nativeNext = null;
    try {
      const page = await fetchTonTestnetHistory(address, { endpoint, paged: true });
      nativeRows = page.rows;
      nativeNext = page.next;
    } catch (err) {
      nativeError = err?.message || "History unavailable";
    }
    if (gen2 !== session.networkBalanceGen) return;
    session.networkAssets.jettons = mergeTracked(jettons, session.customJettons).filter((token) => !session.nativeCoinSymbol(token.symbol));
    const rows = mergeTonActivity(nativeRows, jettonRows);
    const same = previous.address === address && previous.status === "ok";
    if (!rows.length && nativeError && !session.networkAssets.jettons.length) {
      session.tonHistory = { status: "error", rows: [], error: nativeError, address, nativeNext: null, jettonNext: null };
    } else {
      session.tonHistory = {
        status: "ok",
        rows: mergeHistory(same ? previous.rows : [], rows),
        error: "",
        address,
        nativeNext: same && previous.nativeLoaded ? previous.nativeNext : nativeNext,
        jettonNext: same && previous.jettonLoaded ? previous.jettonNext : jettonNext,
        nativeLoaded: same ? Boolean(previous.nativeLoaded) : false,
        jettonLoaded: same ? Boolean(previous.jettonLoaded) : false
      };
      void session.announceIncoming(`gram:${address}`, session.tonHistory.rows);
      session.saveWatch();
    }
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
    if (session.selectedAsset === "GRAM") session.renderAssetPage(session.tonPageData());
    const openJetton = (session.networkAssets.jettons || []).find((item) => session.sameTrackedAsset({ contract: session.selectedAsset }, item) || item.contract === session.selectedAsset);
    if (openJetton && session.currentView === "asset") session.renderAssetPage(session.jettonPageData(openJetton));
    if (session.currentView === "activity") session.renderActivityScreen();
  }
  Object.assign(session, {
    saveWatch,
    announceIncoming,
    nextCursor,
    loadUsdPrices,
    loadEthereumActivity,
    loadTonActivity
  });

  // src/popup/navigation.js
  function cleanupSlideTransitionClasses() {
    for (const container of document.querySelectorAll(
      ".scroll-region, .preferences-slide-stage, .asset-send-flow-stage, .asset-hero-stage"
    )) {
      container.classList.remove(
        "slide-transition",
        "slide-transition--left",
        "slide-transition--right",
        "slide-transition--active"
      );
    }
    for (const el of document.querySelectorAll(
      ".slide-panel--outgoing, .slide-panel--incoming, .main-nav-panel--outgoing, .main-nav-panel--incoming"
    )) {
      el.classList.remove(
        "slide-panel--outgoing",
        "slide-panel--incoming",
        "main-nav-panel--outgoing",
        "main-nav-panel--incoming"
      );
    }
  }
  function cancelSlideTransition() {
    if (session.slideTransitionTimer !== null) {
      clearTimeout(session.slideTransitionTimer);
      session.slideTransitionTimer = null;
    }
    session.cleanupSlideTransitionClasses();
    session.slideTransitioning = false;
  }
  function resetReceivePanelState() {
    session.receivePanelOpen = false;
    $("asset-hero-slider")?.classList.remove("asset-hero-slider--receive");
    $("asset-page-follow")?.classList.remove("asset-page-follow--receive");
    $("btn-asset-receive")?.classList.remove("home-quick-btn--active");
    $("btn-asset-receive")?.setAttribute("aria-pressed", "false");
  }
  function resetAssetFlowState() {
    session.resetReceivePanelState();
    $("send-err").textContent = "";
    session.resetSendStep?.();
    session.resetSendFlowVisual();
    $("tab-send")?.classList.add("hidden");
  }
  function primeAssetFlowShell(view, { forInnerTransition = false } = {}) {
    if (!session.isAssetFlowView(view)) return;
    const flow = session.assetSendFlowEl();
    const assetPanel = $("tab-asset");
    const sendPanel = $("tab-send");
    if (!flow || !assetPanel || !sendPanel) return;
    flow.classList.remove("hidden");
    session.resetSendFlowVisual();
    if (forInnerTransition) {
      assetPanel.classList.remove("hidden");
      sendPanel.classList.remove("hidden");
      return;
    }
    if (view === "send") {
      assetPanel.classList.add("hidden");
      sendPanel.classList.remove("hidden");
      return;
    }
    sendPanel.classList.add("hidden");
    assetPanel.classList.remove("hidden");
  }
  function assetSendFlowEl() {
    return $("asset-send-flow");
  }
  function resetSendFlowVisual() {
    session.assetSendFlowEl()?.classList.remove("asset-send-flow--send");
  }
  function getNavIndex(view) {
    if (view === "activity") return 1;
    if (view === "settings") return 2;
    return 0;
  }
  function getSlideDirectionFromTrigger(triggerEl) {
    if (!triggerEl || typeof triggerEl.getBoundingClientRect !== "function") return null;
    const rect = triggerEl.getBoundingClientRect();
    if (!rect.width && !rect.height) return null;
    const centerX = rect.left + rect.width / 2;
    return centerX < window.innerWidth / 2 ? "left" : "right";
  }
  function getSlideDirection(fromView, toView, triggerEl) {
    const fromTrigger = session.getSlideDirectionFromTrigger(triggerEl);
    if (fromTrigger) return fromTrigger;
    const fromNav = session.getNavIndex(fromView);
    const toNav = session.getNavIndex(toView);
    if (fromNav !== toNav) return toNav > fromNav ? "right" : "left";
    const fromRank = session.VIEW_RANK[fromView] ?? 0;
    const toRank = session.VIEW_RANK[toView] ?? 0;
    if (fromRank !== toRank) return toRank > fromRank ? "right" : "left";
    return null;
  }
  function getSettingsSlideDirection(prevStep, nextStep, triggerEl) {
    const fromTrigger = session.getSlideDirectionFromTrigger(triggerEl);
    if (fromTrigger) return fromTrigger;
    const fromRank = session.SETTINGS_STEP_RANK[prevStep] ?? 0;
    const toRank = session.SETTINGS_STEP_RANK[nextStep] ?? 0;
    if (fromRank === toRank) return null;
    return toRank > fromRank ? "right" : "left";
  }
  function isAssetFlowView(view) {
    return view === "asset" || view === "send";
  }
  function resolveViewPanelEl(view) {
    switch (view) {
      case "send":
        return $("tab-send");
      case "asset":
        return $("tab-asset");
      case "activity":
        return $("tab-activity");
      case "assets":
        return $("tab-assets");
      case "split":
        return $("tab-split");
      case "settings":
        return $("tab-settings");
      case "deals":
        return $("tab-deals");
      default:
        return $("tab-wallet");
    }
  }
  function resolveOuterPanelEl(view) {
    return session.isAssetFlowView(view) ? $("asset-send-flow") : session.resolveViewPanelEl(view);
  }
  function settingsScreenEl(step2) {
    return $(`settings-screen-${step2}`);
  }
  function applyViewMeta(view) {
    session.currentView = view;
    $("panel-main")?.classList.toggle(
      "panel-main--home",
      view === "wallet" || view === "assets" || view === "split" || view === "activity" || view === "asset" || view === "send" || view === "settings" || view === "deals"
    );
    if (view !== "settings" && session.settingsStep !== "list") {
      if (session.settingsStep === "security") session.hideSeedReveal();
      session.settingsStep = "list";
      $("settings-screen-list")?.classList.remove("hidden");
      for (const id of ["security", "language", "appearance", "accounts", "network"]) {
        $(`settings-screen-${id}`)?.classList.add("hidden");
      }
    }
    const navTab = view === "activity" || view === "settings" ? view : "wallet";
    document.querySelectorAll(".nav-item").forEach((b) => {
      const active = b.dataset.tab === navTab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-current", active ? "page" : "false");
    });
  }
  function hideAllMainPanels() {
    document.querySelectorAll(".scroll-region > .tab-panel, #asset-send-flow").forEach((el) => {
      el.classList.add("hidden");
    });
  }
  function finalizePanelVisibility(view) {
    session.hideAllMainPanels();
    if (session.isAssetFlowView(view)) {
      session.showAssetSendFlow(view);
    } else if (view === "activity") {
      $("tab-activity")?.classList.remove("hidden");
    } else {
      session.resetSendFlowVisual();
      $(`tab-${view}`)?.classList.remove("hidden");
    }
    document.querySelector(".scroll-region")?.scrollTo({ top: 0, behavior: "instant" });
  }
  function runSlideTransition(containerEl, outgoingEl, incomingEl, direction, onComplete) {
    if (!containerEl || !outgoingEl || !incomingEl || !direction) {
      onComplete?.();
      return;
    }
    if (session.slideTransitioning) {
      session.cancelSlideTransition();
    }
    session.slideTransitioning = true;
    outgoingEl.classList.remove("hidden");
    incomingEl.classList.remove("hidden");
    outgoingEl.classList.add("slide-panel--outgoing");
    incomingEl.classList.add("slide-panel--incoming");
    containerEl.classList.add("slide-transition", `slide-transition--${direction}`);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        containerEl.classList.add("slide-transition--active");
      });
    });
    session.slideTransitionTimer = window.setTimeout(() => {
      session.slideTransitionTimer = null;
      outgoingEl.classList.remove("slide-panel--outgoing");
      incomingEl.classList.remove("slide-panel--incoming");
      containerEl.classList.remove(
        "slide-transition",
        "slide-transition--left",
        "slide-transition--right",
        "slide-transition--active"
      );
      session.slideTransitioning = false;
      onComplete?.();
    }, session.NAV_TRANSITION_MS);
  }
  function hideAssetSendFlow() {
    const flow = session.assetSendFlowEl();
    flow?.classList.add("hidden");
    session.resetSendFlowVisual();
    $("tab-asset")?.classList.add("hidden");
    $("tab-send")?.classList.add("hidden");
  }
  function showAssetSendFlow(view) {
    const flow = session.assetSendFlowEl();
    const assetPanel = $("tab-asset");
    const sendPanel = $("tab-send");
    if (!flow || !assetPanel || !sendPanel) return;
    flow.classList.remove("hidden");
    session.resetSendFlowVisual();
    if (view === "send") {
      assetPanel.classList.add("hidden");
      sendPanel.classList.remove("hidden");
      return;
    }
    sendPanel.classList.add("hidden");
    assetPanel.classList.remove("hidden");
  }
  function showSettingsStep(step2, { trigger = null } = {}) {
    if (!session.SETTINGS_STEPS.includes(step2)) step2 = "list";
    const prev = session.settingsStep;
    if (prev === step2) return;
    const outgoing = session.settingsScreenEl(prev);
    const incoming = session.settingsScreenEl(step2);
    const container = document.querySelector(".preferences-slide-stage");
    const direction = session.getSettingsSlideDirection(prev, step2, trigger);
    const finish = () => {
      session.settingsStep = step2;
      $("settings-screen-list")?.classList.toggle("hidden", step2 !== "list");
      for (const id of ["security", "language", "appearance", "accounts", "network"]) {
        $(`settings-screen-${id}`)?.classList.toggle("hidden", step2 !== id);
      }
      if (prev === "security" && step2 !== "security") session.hideSeedReveal();
      if (step2 === "security") void session.refreshSeedRevealGate();
      if (step2 !== "language") session.setLocaleDropdownOpen(false);
      if (step2 === "accounts") void session.prepareSettingsCreateForm();
      document.querySelector(".scroll-region")?.scrollTo({ top: 0, behavior: "instant" });
    };
    if (direction && outgoing && incoming && container) {
      session.runSlideTransition(container, outgoing, incoming, direction, finish);
      return;
    }
    finish();
  }
  function initSettingsNavigation() {
    document.querySelectorAll("[data-settings-step]").forEach((btn) => {
      btn.addEventListener("click", () => session.showSettingsStep(btn.dataset.settingsStep, { trigger: btn }));
    });
    document.querySelectorAll("[data-settings-back]").forEach((btn) => {
      btn.addEventListener("click", () => session.showSettingsStep("list", { trigger: btn }));
    });
  }
  function switchView(view, options = {}) {
    const { trigger = null, slideDirection: explicitDirection = null, onSettled = null } = options;
    if (!["wallet", "assets", "split", "activity", "asset", "send", "settings", "deals"].includes(view)) view = "wallet";
    const prevView = session.currentView;
    const settle = () => {
      session.finalizePanelVisibility(view);
      onSettled?.();
    };
    if (prevView === view) {
      settle();
      return;
    }
    const slideDirection = explicitDirection ?? session.getSlideDirection(prevView, view, trigger);
    session.applyViewMeta(view);
    if (session.isAssetFlowView(prevView) && session.isAssetFlowView(view) && slideDirection) {
      session.primeAssetFlowShell(view, { forInnerTransition: true });
      const stage = document.querySelector(".asset-send-flow-stage");
      session.runSlideTransition(
        stage,
        session.resolveViewPanelEl(prevView),
        session.resolveViewPanelEl(view),
        slideDirection,
        settle
      );
      return;
    }
    if (session.isAssetFlowView(view)) {
      session.primeAssetFlowShell(view);
    }
    const outgoing = session.resolveOuterPanelEl(prevView);
    const incoming = session.resolveOuterPanelEl(view);
    if (slideDirection && outgoing && incoming && outgoing !== incoming) {
      session.runSlideTransition(
        document.querySelector(".scroll-region"),
        outgoing,
        incoming,
        slideDirection,
        settle
      );
      return;
    }
    settle();
  }
  function switchViewSettled(view, options = {}) {
    return new Promise((resolve) => {
      session.switchView(view, { ...options, onSettled: resolve });
    });
  }
  function switchTab(tab, trigger = null) {
    const overlayView = session.currentView === "send" || session.currentView === "asset";
    const listView = session.currentView === "assets" || session.currentView === "activity" || session.currentView === "split";
    if (tab === "activity") {
      if (session.currentView === "activity") {
        void session.refreshActivityPage();
        return;
      }
      if (overlayView) {
        session.resetAssetFlowState();
        session.selectAsset(null);
        session.assetPageData = null;
        $("asset-hero-slider")?.style.removeProperty("height");
      }
      void session.openActivityPage(trigger);
      return;
    }
    if (tab === "assets") {
      if (session.currentView === "assets") {
        void session.refreshAssetsPage();
        return;
      }
      if (overlayView) {
        session.resetAssetFlowState();
        session.selectAsset(null);
        session.assetPageData = null;
        $("asset-hero-slider")?.style.removeProperty("height");
      }
      void session.openAssetsPage(trigger);
      return;
    }
    if (tab === "wallet" && (overlayView || listView)) {
      if (session.currentView === "send") {
        session.closeSendFlow(trigger, { home: true });
      } else if (session.currentView === "asset") {
        session.closeAssetPage(trigger, { home: true });
      } else if (session.currentView === "assets") {
        session.closeAssetsPage(trigger);
      } else if (session.currentView === "split") {
        session.splitSymbol = "";
        session.switchView("wallet", { trigger });
      } else {
        session.closeActivityPage(trigger);
      }
      return;
    }
    if (overlayView && tab !== "wallet") {
      session.resetAssetFlowState();
      session.selectAsset(null);
      session.assetPageData = null;
      $("asset-hero-slider")?.style.removeProperty("height");
      session.switchView(tab, { trigger });
      return;
    }
    session.switchView(tab, { trigger });
    if (tab === "wallet") void session.refreshHomePage("navigate");
  }
  Object.assign(session, {
    cleanupSlideTransitionClasses,
    cancelSlideTransition,
    resetReceivePanelState,
    resetAssetFlowState,
    primeAssetFlowShell,
    assetSendFlowEl,
    resetSendFlowVisual,
    getNavIndex,
    getSlideDirectionFromTrigger,
    getSlideDirection,
    getSettingsSlideDirection,
    isAssetFlowView,
    resolveViewPanelEl,
    resolveOuterPanelEl,
    settingsScreenEl,
    applyViewMeta,
    hideAllMainPanels,
    finalizePanelVisibility,
    runSlideTransition,
    hideAssetSendFlow,
    showAssetSendFlow,
    showSettingsStep,
    initSettingsNavigation,
    switchView,
    switchViewSettled,
    switchTab
  });

  // src/popup/asset-screen.js
  function selectAsset(asset) {
    session.selectedAsset = asset || null;
    document.querySelectorAll(".home-asset-card, .asset-row-btn").forEach((btn) => {
      const isSelected = !!asset && btn.dataset.asset === asset;
      btn.classList.toggle("asset-row--selected", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
  }
  function setChartRange(range) {
    session.chartRange = range;
    document.querySelectorAll(".chart-range-btn").forEach((btn) => {
      const active = btn.dataset.range === range;
      btn.classList.toggle("active", active);
      if (btn.classList.contains("home-asset-tab")) {
        btn.setAttribute("aria-selected", active ? "true" : "false");
      }
    });
    if (session.assetPageData && session.selectedAsset) {
      session.renderAssetChart(session.assetPageData);
    }
  }
  function renderAssetChart(data) {
    const svg = $("asset-chart-svg");
    if (!svg || !data || !session.selectedAsset) return;
    const chain2 = chainChartSeries(data, session.selectedAsset);
    const points = buildChartPoints(
      chain2 ? chain2.balance : data.balance,
      chain2 ? chain2.txs : data.transactions,
      chain2 ? chain2.address : data.address,
      chain2 ? chain2.asset : session.selectedAsset,
      session.chartRange,
      getLocale()
    );
    renderBalanceChart(svg, points, {
      asset: chain2 ? chain2.asset : session.selectedAsset,
      amountMode: chain2 ? chain2.amountMode : "uplp",
      tooltipEl: $("asset-chart-tooltip"),
      hitsEl: $("asset-chart-hits")
    });
  }
  function renderAssetTransactions(data) {
    const list = $("asset-tx-list");
    const countEl = $("asset-tx-count");
    if (!list || !data || !session.selectedAsset) return;
    if (data.assetKind === "jetton" || data.assetKind === "token" || session.selectedAsset === "ETH" || session.selectedAsset === "GRAM") {
      if (data.historyPending) {
        if (countEl) countEl.textContent = "0";
        list.innerHTML = `<p class="home-watch-empty">${t("asset.loading")}</p>`;
        return;
      }
      if (data.historyError) {
        if (countEl) countEl.textContent = "0";
        list.innerHTML = `<p class="home-watch-empty">${escapeHtml(data.historyError)}</p>`;
        return;
      }
      const chainRows = data.chainRows || data.ethereumRows || [];
      if (countEl) countEl.textContent = String(chainRows.length);
      if (!chainRows.length) {
        list.innerHTML = `<p class="home-watch-empty">${t("asset.noTransactions")}</p>`;
        return;
      }
      list.innerHTML = "";
      for (const tx of chainRows.slice(0, 30)) {
        const sign = tx.direction === "in" ? "+" : tx.direction === "out" ? "\u2212" : "";
        const label = tx.direction === "in" ? t("asset.received") : tx.direction === "out" ? t("asset.sent") : t("asset.self");
        const row = document.createElement("div");
        row.className = "home-watch-row";
        row.innerHTML = `
        <div class="home-watch-main">
          <span class="home-watch-name mono" title="${escapeHtml(tx.hash)}">${escapeHtml(shortHash(tx.hash))}</span>
          <span class="home-watch-sub">${escapeHtml(tx.status)}</span>
        </div>
        <div class="home-watch-right">
          <span class="home-watch-price">${amountUnitHtml(`${sign}${tx.display}`, tx.unit)}</span>
          <span class="home-watch-change">${escapeHtml(label)}</span>
        </div>
      `;
        list.appendChild(row);
      }
      return;
    }
    const rows = filterAssetTransactions(data.transactions, session.selectedAsset);
    if (countEl) countEl.textContent = String(rows.length);
    if (!rows.length) {
      list.innerHTML = `<p class="home-watch-empty">${t("asset.noTransactions")}</p>`;
      return;
    }
    list.innerHTML = "";
    for (const tx of rows.slice(0, 30)) {
      const dir = txDirection(data.address, tx);
      const sign = dir === "in" ? "+" : dir === "out" ? "\u2212" : "";
      const changeClass = dir === "in" ? "up" : dir === "out" ? "down" : "flat";
      const row = document.createElement("div");
      row.className = "home-watch-row";
      row.innerHTML = `
      <div class="home-watch-icon">
        <img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />
      </div>
      <div class="home-watch-main">
        <span class="home-watch-name mono" title="${tx.hash || ""}">${shortHash(tx.hash)}</span>
        <span class="home-watch-sub">${formatTxAge(tx.timestamp, t)}</span>
      </div>
      <div class="home-watch-right">
        <span class="home-watch-price">${amountUnitHtml(`${sign}${formatUplpAsPlp(tx.value ?? session.ZERO_BALANCE, 8)}`, session.selectedAsset)}</span>
        <span class="home-watch-change home-watch-change--${changeClass}">${dir === "in" ? t("asset.received") : dir === "out" ? t("asset.sent") : t("asset.self")}</span>
      </div>
    `;
      list.appendChild(row);
    }
  }
  function renderAssetPage(data) {
    session.assetPageData = data;
    if (!session.selectedAsset) return;
    const balEl = $("asset-page-balance");
    const symEl = $("asset-page-symbol");
    const titleEl = $("asset-page-title");
    const assetLabel = data.assetSymbol || session.selectedAsset;
    if (symEl) symEl.textContent = assetLabel;
    if (titleEl) titleEl.textContent = assetLabel;
    if (balEl) {
      balEl.textContent = data.displayBalance != null ? data.displayBalance : session.formatBalanceDisplay(data.balance);
    }
    const fiatEl = $("asset-page-fiat");
    if (fiatEl) {
      const price = session.usdPrices[String(assetLabel).toUpperCase()];
      const usd = price == null ? null : quoteUsd(data.displayBalance ?? data.balance, price);
      fiatEl.textContent = usd == null ? "" : formatUsd(usd);
      fiatEl.classList.toggle("hidden", usd == null);
    }
    const change = compute24hChange(data.balance, data.transactions, data.address, session.selectedAsset);
    const changeEl = $("asset-page-change");
    if (changeEl && data.networkLabel) {
      changeEl.classList.remove("home-change-pill--down");
      changeEl.textContent = data.networkLabel;
    } else if (changeEl) {
      changeEl.classList.toggle("home-change-pill--down", !change.positive);
      const sign = change.positive ? "+" : "\u2212";
      changeEl.textContent = `${sign}${change.label}% ${t("home.last24h")}`;
    }
    session.renderAssetChart(data);
    session.renderAssetTransactions(data);
    const addrEl = $("asset-receive-address");
    if (addrEl) addrEl.textContent = data.address;
    if (session.receivePanelOpen) {
      renderReceiveQr($("asset-receive-qr"), data.address);
    }
    requestAnimationFrame(() => {
      session.syncAssetHeroHeight({ animate: session.receivePanelOpen });
    });
  }
  function getActiveAssetHeroPanel() {
    const stage = $("asset-hero-slider")?.querySelector(".asset-hero-stage");
    if (!stage) return null;
    return session.receivePanelOpen ? stage.querySelector(".asset-hero-panel--receive") : stage.querySelector(".asset-hero-panel--chart");
  }
  function syncAssetHeroHeight({ animate = true } = {}) {
    const slider = $("asset-hero-slider");
    const panel = session.getActiveAssetHeroPanel();
    if (!slider || !panel) return;
    if (!animate) {
      slider.style.transition = "none";
    }
    slider.style.height = `${panel.scrollHeight}px`;
    if (!animate) {
      slider.offsetHeight;
      slider.style.transition = "";
    }
  }
  function setReceivePanel(open, trigger = null) {
    const stage = document.querySelector(".asset-hero-stage");
    const chartPanel = stage?.querySelector(".asset-hero-panel--chart");
    const receivePanel = stage?.querySelector(".asset-hero-panel--receive");
    const slider = $("asset-hero-slider");
    const follow = $("asset-page-follow");
    const receiveBtn = $("btn-asset-receive");
    if (open === session.receivePanelOpen) return;
    const direction = session.getSlideDirection(open ? "asset" : "receive", open ? "receive" : "asset", trigger) ?? "left";
    const finish = () => {
      session.receivePanelOpen = open;
      slider?.classList.toggle("asset-hero-slider--receive", open);
      follow?.classList.toggle("asset-page-follow--receive", open);
      receiveBtn?.classList.toggle("home-quick-btn--active", open);
      receiveBtn?.setAttribute("aria-pressed", open ? "true" : "false");
      if (open && session.assetPageData?.address) {
        renderReceiveQr($("asset-receive-qr"), session.assetPageData.address);
      }
      $("asset-receive-copied")?.classList.add("hidden");
      requestAnimationFrame(() => {
        session.syncAssetHeroHeight({ animate: true });
      });
    };
    if (stage && chartPanel && receivePanel && direction) {
      const outgoing = open ? chartPanel : receivePanel;
      const incoming = open ? receivePanel : chartPanel;
      session.runSlideTransition(stage, outgoing, incoming, direction, finish);
      return;
    }
    finish();
  }
  async function openAssetPage(asset, { openReceive = false, openSend = false, trigger = null } = {}) {
    const spec = session.chainAsset(asset);
    const sendBtn = $("btn-asset-send");
    if (sendBtn) sendBtn.disabled = !spec;
    if (openSend && spec && spec.kind !== "plp") {
      session.selectAsset(spec.contract || asset);
      session.resetAssetFlowState();
      session.prepareSendScreen(spec);
      session.switchView("send", { trigger });
      return;
    }
    let sendThis = openSend && asset === "PLP";
    if (asset === "ETH" || asset === "GRAM") {
      session.selectedHomeAsset = asset;
      session.selectAsset(asset);
      session.resetAssetFlowState();
      if (!session.networkAssets.ethereum.address || !session.networkAssets.ton.address) {
        const wid2 = $("wallet-select").value;
        try {
          const nets = await api({ method: "networkAccounts", params: { walletId: wid2 } });
          session.networkAssets.ethereum = { ...session.networkAssets.ethereum, address: nets.ethereum };
          session.networkAssets.ton = { ...session.networkAssets.ton, address: nets.ton, nonBounceable: nets.tonNonBounceable || "" };
        } catch {
        }
      }
      await session.switchViewSettled("asset", { trigger });
      session.renderAssetPage(asset === "ETH" ? session.ethPageData() : session.tonPageData());
      if (openReceive) session.setReceivePanel(true, trigger);
      return;
    }
    const jetton = (session.networkAssets.jettons || []).find((item) => item.contract === asset || item.symbol === asset);
    if (jetton) {
      session.selectAsset(jetton.contract);
      session.resetAssetFlowState();
      await session.switchViewSettled("asset", { trigger });
      session.renderAssetPage(session.jettonPageData(jetton));
      if (openReceive) session.setReceivePanel(true, trigger);
      return;
    }
    const token = (session.networkAssets.tokens || []).find((item) => item.contract === asset || item.symbol === asset);
    if (token) {
      session.selectAsset(token.contract);
      session.resetAssetFlowState();
      await session.switchViewSettled("asset", { trigger });
      session.renderAssetPage(session.tokenPageData(token));
      if (openReceive) session.setReceivePanel(true, trigger);
      return;
    }
    session.selectAsset(asset);
    session.resetAssetFlowState();
    if (sendThis) {
      session.prepareSendScreen({ kind: "plp", symbol: "PLP" });
      const wid2 = $("wallet-select").value;
      const wallets2 = await api({ method: "listWallets" });
      const w2 = wallets2.find((x) => x.id === wid2);
      if (w2) await session.syncSendAccountState(w2.address);
    }
    const targetView = sendThis ? "send" : "asset";
    if (openReceive && session.homePageData?.address) {
      session.renderAssetPage(session.homePageData);
    } else {
      const balEl = $("asset-page-balance");
      if (balEl) balEl.textContent = "\u2026";
      const txList = $("asset-tx-list");
      if (txList) txList.innerHTML = `<p class="home-watch-empty">${t("asset.loading")}</p>`;
    }
    await session.switchViewSettled(targetView, { trigger });
    if (openReceive) {
      session.setReceivePanel(true, trigger);
    }
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      session.renderAssetPage({ address: "", balance: session.ZERO_BALANCE, transactions: [] });
      if (openReceive && !session.receivePanelOpen) session.setReceivePanel(true, trigger);
      return;
    }
    try {
      const profile = await session.fetchAddressProfile(w.address);
      session.renderAssetPage(profile);
      if (!openReceive) session.syncAssetHeroHeight({ animate: false });
      if (asset === "PLP") session.renderHomePage(profile, w.name);
    } catch {
      session.renderAssetPage({ address: w.address, balance: session.ZERO_BALANCE, transactions: [] });
      if (!openReceive) session.syncAssetHeroHeight({ animate: false });
    }
  }
  function closeAssetPage(trigger = null, { home = false } = {}) {
    session.selectAsset(null);
    session.resetAssetFlowState();
    session.assetPageData = null;
    $("asset-hero-slider")?.style.removeProperty("height");
    if (session.pickAction && !home) {
      session.switchView("assets", { trigger: trigger ?? $("btn-asset-back") });
      session.syncPickTitle();
      return;
    }
    if (session.splitSymbol && !home && (session.assetGroups.get(session.splitSymbol.toUpperCase()) || []).length > 1) {
      session.openAssetSplit(session.splitSymbol, trigger ?? $("btn-asset-back"));
      return;
    }
    session.splitSymbol = "";
    session.pickAction = null;
    session.splitSymbol = "";
    session.switchView("wallet", { trigger: trigger ?? $("btn-asset-back") });
    void session.refreshHomePage("navigate");
  }
  function exitSendToWallet(trigger = null, { home = false } = {}) {
    session.resetAssetFlowState();
    session.selectAsset(null);
    session.assetPageData = null;
    $("asset-hero-slider")?.style.removeProperty("height");
    if (session.pickAction && !home) {
      session.switchView("assets", { trigger: trigger ?? $("btn-send-back") });
      session.syncPickTitle();
      return;
    }
    session.pickAction = null;
    session.switchView("wallet", { trigger: trigger ?? document.querySelector('.nav-item[data-tab="wallet"]') });
    void session.refreshHomePage("navigate");
  }
  async function openSendFlow(trigger = null) {
    const spec = session.chainAsset(session.selectedAsset);
    if (!spec) return;
    if (session.receivePanelOpen) session.resetReceivePanelState();
    session.prepareSendScreen(spec);
    if (spec.kind === "plp") {
      const wid = $("wallet-select").value;
      const wallets = await api({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (w) await session.syncSendAccountState(w.address);
    }
    session.switchView("send", { trigger: trigger ?? $("btn-asset-send") });
  }
  function closeSendFlow(trigger = null, options = {}) {
    session.exitSendToWallet(trigger, options);
  }
  Object.assign(session, {
    selectAsset,
    setChartRange,
    renderAssetChart,
    renderAssetTransactions,
    renderAssetPage,
    getActiveAssetHeroPanel,
    syncAssetHeroHeight,
    setReceivePanel,
    openAssetPage,
    closeAssetPage,
    exitSendToWallet,
    openSendFlow,
    closeSendFlow
  });

  // src/popup/send-screen.js
  var SEND_SUCCESS_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  var SEND_FAIL_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>`;
  function sendStepEl(step2) {
    return $(`send-step-${step2}`);
  }
  function setSendStep(step2) {
    session.sendStep = step2;
    const tab = $("tab-send");
    tab?.classList.toggle("send-screen--submitting", step2 === "submitting");
    tab?.classList.toggle("send-screen--result", step2 === "result");
    for (const name of ["compose", "review", "submitting", "result"]) {
      const el = sendStepEl(name);
      if (!el) continue;
      const on = name === step2;
      el.classList.toggle("hidden", !on);
      el.hidden = !on;
    }
    const title = $("send-screen-title");
    if (title) {
      if (step2 === "review") title.textContent = t("send.reviewTitle");
      else title.textContent = t("send.heading");
    }
    if (step2 === "compose") {
      $("send-tx-details")?.classList.add("hidden");
      $("btn-send-toggle-details")?.classList.add("hidden");
      session.sendDetailsOpen = false;
    }
  }
  function resetSendStep() {
    session.sendResultOk = false;
    session.sendDetailsOpen = false;
    if ($("send-review-err")) $("send-review-err").textContent = "";
    setSendStep("compose");
  }
  function handleSendBack(trigger) {
    if (session.sendStep === "review") {
      setSendStep("compose");
      return;
    }
    if (session.sendStep === "submitting") return;
    session.closeSendFlow(trigger);
  }
  function toggleSendResultDetails() {
    const panel = $("send-tx-details");
    const btn = $("btn-send-toggle-details");
    if (!panel || !btn) return;
    session.sendDetailsOpen = !session.sendDetailsOpen;
    panel.classList.toggle("hidden", !session.sendDetailsOpen);
    btn.textContent = t(session.sendDetailsOpen ? "send.hideDetails" : "send.showDetails");
  }
  function updateMemoFieldVisibility() {
    const wrap = $("tx-memo-wrap");
    if (!wrap) return;
    wrap.classList.toggle("hidden", !session.assetSupportsMemoTag($("tx-asset")?.value));
  }
  function formatTxStatus(response) {
    if (response == null) return t("send.statusSubmitted");
    if (typeof response === "object") {
      if (response.error) return String(response.error);
      if (response.status) return String(response.status);
      if (response.ok === false) return t("send.statusFailed");
      if (response.ok === true || response.hash || response.tx_hash) return t("send.statusConfirmed");
    }
    return t("send.statusSubmitted");
  }
  function renderSendTransactionDetails(signed, response) {
    const panel = $("send-tx-details");
    if (!panel) return;
    const set = (id, text) => {
      const el = $(id);
      if (el) el.textContent = text ?? "-";
    };
    set("send-tx-from", signed.from);
    set("send-tx-to", signed.to);
    set(
      "send-tx-amount",
      signed.displayAmount ? signed.displayAmount : signed.amount != null ? `${formatUplpAsPlp(signed.amount, 8)} PLP (${signed.amount} \u03BCPLP)` : "-"
    );
    set("send-tx-asset", signed.asset);
    set("send-tx-fee", signed.feeLabel || (signed.fee_uplp != null ? `${signed.fee_uplp} \u03BCPLP` : "-"));
    const feeDt = $("send-tx-fee")?.previousElementSibling;
    if (feeDt) feeDt.textContent = signed.feeLabel ? t("send.feePreview") : t("send.fee");
    set("send-tx-nonce", String(signed.nonce ?? "-"));
    set("send-tx-hash", signed.hash);
    set("send-tx-status", session.formatTxStatus(response));
    const memo = session.extractMemoFromWrites(signed.writes);
    const memoRow = $("send-tx-memo-row");
    const memoCopied = $("send-tx-memo-copied");
    if (memo && memoRow) {
      memoRow.classList.remove("hidden");
      set("send-tx-memo-value", memo);
    } else if (memoRow) {
      memoRow.classList.add("hidden");
    }
    memoCopied?.classList.add("hidden");
    const link = $("send-tx-explorer");
    const explorerRow = $("send-tx-explorer-row");
    const url = chainExplorer(signed.kind, signed.hash);
    if (link && explorerRow) {
      if (url) {
        explorerRow.classList.remove("hidden");
        link.href = url;
        link.textContent = t("send.openExplorer");
      } else {
        explorerRow.classList.add("hidden");
        link.removeAttribute("href");
        link.textContent = "";
      }
    }
    const raw = $("send-out");
    if (raw) raw.textContent = JSON.stringify({ signed, response }, null, 2);
    if (session.sendStep === "result") {
      panel.classList.toggle("hidden", !session.sendDetailsOpen);
      $("btn-send-toggle-details")?.classList.remove("hidden");
    } else {
      panel.classList.remove("hidden");
    }
  }
  async function copyMemoTag() {
    const text = $("send-tx-memo-value")?.textContent?.trim();
    if (!text) return;
    const toast = $("send-tx-memo-copied");
    const btn = $("btn-copy-memo");
    try {
      await navigator.clipboard.writeText(text);
      toast?.classList.remove("hidden");
      if (btn) {
        const prev = btn.textContent;
        btn.textContent = t("wallet.copied");
        setTimeout(() => {
          btn.textContent = prev;
          toast?.classList.add("hidden");
        }, 2e3);
      }
    } catch {
      if (toast) {
        toast.textContent = t("settings.copyFailed");
        toast.classList.remove("hidden");
      }
    }
  }
  function chainAsset(asset) {
    if (asset === "PLP") return { kind: "plp", symbol: "PLP" };
    if (asset === "ETH") return { kind: "eth", symbol: "ETH", decimals: 18 };
    if (asset === "GRAM") return { kind: "gram", symbol: "GRAM", decimals: 9 };
    const jetton = (session.networkAssets.jettons || []).find((item) => item.contract === asset || item.symbol === asset);
    if (jetton) {
      return {
        kind: "jetton",
        symbol: jetton.symbol,
        decimals: Number.isInteger(jetton.decimals) ? jetton.decimals : 9,
        contract: jetton.contract,
        jettonWallet: jetton.wallet || ""
      };
    }
    const token = (session.networkAssets.tokens || []).find((item) => item.contract === asset || item.symbol === asset);
    if (token) {
      return {
        kind: "token",
        symbol: token.symbol,
        decimals: Number.isInteger(token.decimals) ? token.decimals : 18,
        contract: token.contract
      };
    }
    return null;
  }
  function savedEndpoint(id) {
    const value = $(id)?.value.trim();
    return value || void 0;
  }
  function sendChainName(kind) {
    if (kind === "eth" || kind === "token") return "eth";
    if (kind === "gram" || kind === "jetton") return "gram";
    return "plp";
  }
  function ownAddresses(chain2) {
    if (chain2 === "eth") return [session.networkAssets.ethereum.address];
    if (chain2 === "gram") return [session.networkAssets.ton.address, session.networkAssets.ton.nonBounceable];
    return [session.homePageData?.address];
  }
  function previousRecipients(chain2) {
    const rows = chain2 === "eth" ? session.ethereumHistory.rows : chain2 === "gram" ? session.tonHistory.rows : session.homePageData?.transactions;
    return (rows || []).filter((row) => row?.direction === "out" && row.to).map((row) => row.to);
  }
  function paintAddressCheck() {
    const el = $("send-address-check");
    if (!el) return;
    const kind = $("tx-asset")?.dataset.kind || "plp";
    const chain2 = session.sendChainName(kind);
    const address = $("tx-to")?.value.trim() || "";
    el.className = "send-address-check";
    if (!address) {
      el.textContent = "";
      return;
    }
    const result = describeRecipient({
      chain: chain2,
      address,
      own: session.ownAddresses(chain2),
      previous: session.previousRecipients(chain2)
    });
    el.textContent = result.key ? t(result.key) : "";
    if (result.tone && result.tone !== "idle") el.classList.add(`send-address-check--${result.tone}`);
  }
  async function refreshSendFee() {
    const fee = $("send-fee-preview");
    if (!fee) return;
    const kind = $("tx-asset")?.dataset.kind || "plp";
    const gen2 = ++session.feeQuoteGen;
    if (kind === "gram") {
      fee.textContent = t("send.feeAbout", { fee: GRAM_NATIVE_FEE });
      return;
    }
    if (kind === "jetton") {
      fee.textContent = t("send.feeExact", { fee: GRAM_JETTON_FEE });
      return;
    }
    if (kind !== "eth" && kind !== "token") {
      const value = $("tx-fee")?.value.trim();
      fee.textContent = value ? `${value} \u03BCPLP` : "-";
      return;
    }
    fee.textContent = t("send.feeLoading");
    try {
      const quote = await quoteSepoliaMaxFee({
        token: kind === "token",
        from: session.networkAssets.ethereum.address || "",
        to: $("tx-to")?.value.trim() || "",
        endpoint: session.savedEndpoint("sepolia-rpc-url")
      });
      if (gen2 !== session.feeQuoteGen) return;
      fee.textContent = t("send.feeUpTo", { fee: quote.display });
      fee.dataset.quote = quote.display;
    } catch {
      if (gen2 !== session.feeQuoteGen) return;
      fee.textContent = t("send.networkFeeEth");
      delete fee.dataset.quote;
    }
  }
  function applyReceipt(receipt) {
    if (!receipt) return;
    const status = $("send-tx-status");
    if (status) status.textContent = receipt.status === "failed" ? t("send.statusFailed") : t("send.statusConfirmed");
    const fee = $("send-tx-fee");
    if (fee && receipt.display) fee.textContent = receipt.display;
    const feeDt = fee?.previousElementSibling;
    if (feeDt && receipt.display) feeDt.textContent = t("send.feePaid");
    if (session.sendStep === "result" && session.sendResultOk && receipt.status !== "failed") {
      const sub = $("send-outcome-sub");
      if (sub) sub.textContent = t("send.successConfirmed");
    }
    if (session.sendStep === "result" && receipt.status === "failed") {
      showSendResult({ ok: false, message: t("send.statusFailed") });
    }
  }
  async function watchChainReceipt(kind, hash) {
    const watch = ++session.receiptWatch;
    const endpoint = kind === "eth" || kind === "token" ? session.savedEndpoint("sepolia-rpc-url") : session.savedEndpoint("ton-rpc-url");
    for (let attempt = 0; attempt < 8; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 3e3));
      if (watch !== session.receiptWatch) return;
      try {
        const receipt = kind === "eth" || kind === "token" ? await readSepoliaReceipt(hash, endpoint) : await readGramReceipt(hash, endpoint);
        if (watch !== session.receiptWatch) return;
        if (!receipt) continue;
        session.applyReceipt(receipt);
        return;
      } catch {
      }
    }
  }
  function prepareSendScreen(spec) {
    const chain2 = spec.kind !== "plp";
    $("tab-send")?.classList.toggle("send-screen--chain", chain2);
    const txAsset = $("tx-asset");
    if (txAsset) {
      txAsset.value = spec.symbol;
      txAsset.dataset.kind = spec.kind;
      txAsset.dataset.symbol = spec.symbol;
      txAsset.dataset.decimals = spec.decimals == null ? "" : String(spec.decimals);
      txAsset.dataset.contract = spec.contract || "";
      txAsset.dataset.jettonWallet = spec.jettonWallet || "";
    }
    const display = $("send-asset-display");
    if (display) display.textContent = spec.symbol;
    const amountLabel = $("send-amount-label");
    if (amountLabel) amountLabel.textContent = chain2 ? t("send.amountOf", { symbol: spec.symbol }) : t("send.amount");
    const hint = $("send-chain-hint");
    if (hint) {
      hint.textContent = chain2 ? t("send.chainHint") : "";
      hint.classList.toggle("hidden", !chain2);
    }
    const to = $("tx-to");
    if (to) to.placeholder = spec.kind === "eth" || spec.kind === "token" ? "0x\u2026" : spec.kind === "plp" ? "Px\u2026" : "UQ\u2026";
    const amount = $("tx-amount");
    if (amount) {
      if (chain2) amount.value = "";
      else if (!amount.value.trim()) amount.value = "0.001";
    }
    const fee = $("send-fee-preview");
    if (fee) fee.textContent = "-";
    void session.refreshSendFee();
    session.paintAddressCheck();
    const icon = document.querySelector(".send-hero-icon");
    if (icon) icon.innerHTML = assetIconMarkup(spec.symbol, { logo: spec.logo });
    if ($("send-err")) $("send-err").textContent = "";
    $("send-tx-details")?.classList.add("hidden");
    session.updateMemoFieldVisibility();
    resetSendStep();
  }
  function feePreviewLabel(kind) {
    if (kind === "eth" || kind === "token") {
      return $("send-fee-preview")?.textContent || t("send.networkFeeEth");
    }
    if (kind === "jetton") return t("send.feeExact", { fee: GRAM_JETTON_FEE });
    if (kind === "gram") return t("send.feeAbout", { fee: GRAM_NATIVE_FEE });
    const value = $("tx-fee")?.value.trim();
    return value ? `${value} \u03BCPLP` : "-";
  }
  function renderSendReviewPanel(draft) {
    const symbol = draft.symbol || "PLP";
    $("send-review-amount").textContent = `${draft.amount} ${symbol}`;
    $("send-review-to").textContent = shortAddress(draft.to, 8, 6);
    $("send-review-to").title = draft.to;
    $("send-review-from").textContent = shortAddress(draft.from, 8, 6);
    $("send-review-from").title = draft.from;
    $("send-review-asset").textContent = symbol;
    $("send-review-fee").textContent = draft.feeLabel;
    const memoRow = $("send-review-memo-row");
    if (draft.memo) {
      memoRow?.classList.remove("hidden");
      if ($("send-review-memo")) $("send-review-memo").textContent = draft.memo;
    } else {
      memoRow?.classList.add("hidden");
    }
  }
  async function validateSendCompose() {
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) return { ok: false, error: t("send.selectAccount") };
    const to = $("tx-to").value.trim();
    if (!to) return { ok: false, error: t("send.recipientRequired") };
    const txAsset = $("tx-asset");
    const kind = txAsset?.dataset.kind || "plp";
    const symbol = txAsset?.dataset.symbol || txAsset?.value || "PLP";
    const amount = $("tx-amount").value.trim();
    if (!/^\d+([.,]\d+)?$/.test(amount) || Number(amount.replace(",", ".")) <= 0) {
      return { ok: false, error: t("send.invalidAmount") };
    }
    const chain2 = sendChainName(kind);
    const check = describeRecipient({
      chain: chain2,
      address: to,
      own: ownAddresses(chain2),
      previous: previousRecipients(chain2)
    });
    paintAddressCheck();
    if (!check.ok) return { ok: false, error: t(check.key || "send.recipientRequired") };
    let from = w.address;
    if (kind === "eth" || kind === "token") from = session.networkAssets.ethereum.address || from;
    if (kind === "gram" || kind === "jetton") from = session.networkAssets.ton.address || from;
    if (kind === "plp") {
      const { feeSpendable } = await session.syncSendAccountState(w.address);
      const feeUplp = Number($("tx-fee").value.trim());
      if (!Number.isFinite(feeUplp) || feeUplp < 1) {
        return { ok: false, error: t("send.invalidFee") };
      }
      if (feeUplp > feeSpendable) {
        return {
          ok: false,
          error: t("send.insufficientFee", {
            required: String(feeUplp),
            available: String(feeSpendable)
          })
        };
      }
      const nonce = await session.nextSigningNonce(w.address);
      if ($("tx-nonce")) $("tx-nonce").value = String(nonce);
      if (!Number.isFinite(nonce) || nonce < 0) {
        return { ok: false, error: t("send.invalidNonce") };
      }
    }
    const asset = txAsset?.value.trim() || "PLP";
    const memoInput = $("tx-memo")?.value?.trim() || "";
    const memo = session.assetSupportsMemoTag(asset) && memoInput ? memoInput : "";
    return {
      ok: true,
      wid,
      wallet: w,
      kind,
      symbol,
      to,
      from,
      amount,
      asset,
      memo,
      feeLabel: feePreviewLabel(kind)
    };
  }
  async function beginSendReview() {
    $("send-err").textContent = "";
    $("send-review-err").textContent = "";
    session.receiptWatch += 1;
    $("send-tx-details")?.classList.add("hidden");
    const validated = await validateSendCompose();
    if (!validated.ok) {
      $("send-err").textContent = validated.error;
      return;
    }
    session.sendDraft = validated;
    renderSendReviewPanel(validated);
    setSendStep("review");
  }
  function showSendResult({ ok, message }) {
    session.sendResultOk = ok;
    setSendStep("result");
    const root = $("send-outcome");
    root?.classList.toggle("send-outcome--success", ok);
    root?.classList.toggle("send-outcome--fail", !ok);
    root?.classList.remove("send-outcome--pending");
    const icon = $("send-outcome-icon");
    if (icon) icon.innerHTML = ok ? SEND_SUCCESS_ICON : SEND_FAIL_ICON;
    if ($("send-outcome-title")) {
      $("send-outcome-title").textContent = ok ? t("send.successTitle") : t("send.failTitle");
    }
    if ($("send-outcome-sub")) {
      $("send-outcome-sub").textContent = message || (ok ? t("send.successSub") : t("send.failSub"));
    }
    $("btn-send-retry")?.classList.toggle("hidden", ok);
    const detailsBtn = $("btn-send-toggle-details");
    if (detailsBtn) {
      detailsBtn.classList.toggle("hidden", !ok);
      detailsBtn.textContent = t("send.showDetails");
    }
    session.sendDetailsOpen = false;
    $("send-tx-details")?.classList.add("hidden");
  }
  async function broadcastPlpTransfer(draft) {
    const w = draft.wallet;
    const writes = session.assetSupportsMemoTag(draft.asset) ? session.memoToWrites(draft.memo) : [];
    await session.ensureUnlocked();
    const signed = await api({
      method: "signGatewayTx",
      params: {
        walletId: draft.wid,
        tx: {
          from: w.address,
          to: draft.to,
          asset: draft.asset,
          amount: draft.amount,
          amountIsPlp: !draft.asset || draft.asset === "PLP" || !String(draft.asset).startsWith("Token:"),
          fee_uplp: $("tx-fee").value.trim(),
          nonce: Number($("tx-nonce")?.value),
          reads: [],
          writes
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
    if (out?.error || out?.ok === false) {
      const errText = out?.error ? String(out.error) : t("send.statusFailed");
      throw new Error(errText);
    }
    renderSendTransactionDetails(body, out);
    return { signed: body, response: out };
  }
  async function broadcastChainTransfer(draft) {
    const txAsset = $("tx-asset");
    const kind = draft.kind;
    await session.ensureUnlocked();
    const method = kind === "eth" || kind === "token" ? "sendSepolia" : "sendGram";
    const params = {
      walletId: draft.wid,
      to: draft.to,
      amount: draft.amount,
      symbol: txAsset?.dataset.symbol || "",
      decimals: Number(txAsset?.dataset.decimals)
    };
    if (kind === "token") params.token = txAsset?.dataset.contract || "";
    if (kind === "jetton") {
      params.jettonMaster = txAsset?.dataset.contract || "";
      params.jettonWallet = txAsset?.dataset.jettonWallet || "";
    }
    const out = await api({ method, params });
    const signed = {
      from: out.from,
      to: out.to,
      displayAmount: `${out.amount} ${out.asset}`,
      asset: out.asset,
      feeLabel: draft.feeLabel,
      hash: out.hash,
      kind
    };
    renderSendTransactionDetails(signed, { status: t("send.statusSubmitted") });
    void watchChainReceipt(kind, out.hash);
    return { signed, response: out };
  }
  async function confirmSendTransfer() {
    $("send-review-err").textContent = "";
    let active = session.sendDraft;
    if (!active?.wallet) {
      const validated = await validateSendCompose();
      if (!validated.ok) {
        $("send-review-err").textContent = validated.error;
        return;
      }
      session.sendDraft = validated;
      active = validated;
    }
    setSendStep("submitting");
    const confirmBtn = $("btn-send-confirm");
    if (confirmBtn) confirmBtn.disabled = true;
    try {
      if (active.kind === "eth" || active.kind === "token" || active.kind === "gram" || active.kind === "jetton") {
        await broadcastChainTransfer(active);
      } else {
        await broadcastPlpTransfer(active);
      }
      showSendResult({ ok: true });
      await session.refreshHeroBalance("send");
      if (session.currentView === "send" && session.selectedAsset && session.assetPageData) {
        try {
          const wid2 = $("wallet-select").value;
          const wallets2 = await api({ method: "listWallets" });
          const w2 = wallets2.find((x) => x.id === wid2);
          if (w2) {
            const profile = await session.fetchAddressProfile(w2.address);
            session.renderAssetPage(profile);
          }
        } catch {
        }
      }
    } catch (e) {
      if (active.kind === "plp") {
        await session.releaseSigningNonce(active.wallet.address, Number($("tx-nonce")?.value));
      }
      const message = e?.message || String(e);
      const friendly = message === "Invalid amount" ? t("send.invalidAmount") : message;
      showSendResult({ ok: false, message: friendly });
    } finally {
      if (confirmBtn) confirmBtn.disabled = false;
    }
  }
  async function sendChainTransfer(wid) {
    const validated = await validateSendCompose();
    if (!validated.ok) {
      $("send-err").textContent = validated.error;
      return;
    }
    session.sendDraft = { ...validated, wid };
    await confirmSendTransfer();
  }
  Object.assign(session, {
    updateMemoFieldVisibility,
    formatTxStatus,
    renderSendTransactionDetails,
    copyMemoTag,
    chainAsset,
    savedEndpoint,
    sendChainName,
    ownAddresses,
    previousRecipients,
    paintAddressCheck,
    refreshSendFee,
    applyReceipt,
    watchChainReceipt,
    prepareSendScreen,
    sendChainTransfer,
    setSendStep,
    resetSendStep,
    handleSendBack,
    toggleSendResultDetails,
    beginSendReview,
    confirmSendTransfer,
    showSendResult,
    validateSendCompose
  });

  // src/popup/accounts-ui.js
  async function openAccountPickerWithDefaults() {
    await openAccountPicker();
  }
  async function prepareSettingsCreateForm() {
    const nameInput = $("new-name");
    if (nameInput && !nameInput.value.trim()) {
      nameInput.value = await suggestNextAccountName();
    }
    const seedInput = $("new-seed");
    if (!seedInput) return;
    try {
      await session.ensureUnlocked();
      const wallets = await api({ method: "listWallets" });
      if (!wallets.length) {
        seedInput.value = "0";
        return;
      }
      const sourceWalletId = await session.getSelectedId() || wallets[0].id;
      const r = await api({ method: "getNextSeedIndex", params: { sourceWalletId } });
      seedInput.value = String(r.seedIndex);
    } catch {
      const wallets = await api({ method: "listWallets" }).catch(() => []);
      seedInput.value = String(wallets.length);
    }
  }
  async function onAccountSwitched() {
    if (session.currentView === "asset" && session.selectedAsset) {
      await session.openAssetPage(session.selectedAsset);
    }
  }
  async function openDeals(trigger) {
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    session.dealsController.setAccount(w?.address || "", wid);
    session.switchView("deals", { trigger });
    try {
      await session.dealsController.refresh();
    } catch (e) {
      const err = $("deals-err");
      if (err) {
        err.textContent = e.message || String(e);
        err.classList.remove("hidden");
      }
    }
  }
  Object.assign(session, {
    openAccountPickerWithDefaults,
    prepareSettingsCreateForm,
    onAccountSwitched,
    openDeals
  });

  // src/popup/locale-screen.js
  function setLocaleDropdownOpen(open) {
    const trigger = $("locale-select-trigger");
    const list = $("locale-list");
    if (!trigger || !list) return;
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    list.classList.toggle("hidden", !open);
  }
  function syncLocaleListSelection(locale) {
    const list = $("locale-list");
    const valueEl = $("locale-select-value");
    if (valueEl) valueEl.textContent = LANGUAGE_LABELS[locale] ?? locale;
    if (!list) return;
    for (const btn of list.querySelectorAll(".locale-option")) {
      const active = btn.dataset.locale === locale;
      btn.classList.toggle("locale-option--active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    }
  }
  function renderLocaleList() {
    const list = $("locale-list");
    if (!list) return;
    list.replaceChildren();
    for (const code of LOCALES) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "locale-option";
      btn.dataset.locale = code;
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", "false");
      const label = document.createElement("span");
      label.className = "locale-option-label";
      label.textContent = LANGUAGE_LABELS[code] ?? code;
      btn.append(label);
      btn.addEventListener("click", () => void session.selectLocale(code));
      li.appendChild(btn);
      list.appendChild(li);
    }
  }
  async function selectLocale(locale) {
    if (locale === getLocale()) {
      session.setLocaleDropdownOpen(false);
      return;
    }
    await api({ method: "setLocale", params: { locale } });
    setLocale(locale);
    session.syncPickTitle();
    session.syncLocaleListSelection(locale);
    session.setLocaleDropdownOpen(false);
    void session.updateUnlockSubtitle();
    session.updateNetworkPill();
    if (!$("panel-unlock").classList.contains("hidden")) {
      session.renderPinKeypad();
    }
  }
  async function initLocale() {
    session.renderLocaleList();
    const s = await api({ method: "getSettings" });
    setLocale(s.locale || "en");
    session.syncPickTitle();
    session.syncLocaleListSelection(getLocale());
  }
  Object.assign(session, {
    setLocaleDropdownOpen,
    syncLocaleListSelection,
    renderLocaleList,
    selectLocale,
    initLocale
  });

  // src/popup/diagnostics.js
  async function runDiagnosticsOutput(run) {
    const el = $("network-out");
    if (!el) return;
    const isFirstShow = el.classList.contains("hidden");
    if (!isFirstShow) {
      el.classList.add("code-block--loading");
      el.setAttribute("aria-busy", "true");
    }
    try {
      el.textContent = await run();
      el.classList.remove("hidden");
    } catch (e) {
      el.textContent = e.message || String(e);
      el.classList.remove("hidden");
    } finally {
      el.classList.remove("code-block--loading");
      el.setAttribute("aria-busy", "false");
    }
  }
  Object.assign(session, {
    runDiagnosticsOutput
  });

  // src/popup/auto-lock.js
  var IDLE_MS = 6e4;
  var STAY_MS = 5e3;
  var lastActivity = 0;
  var promptAt = 0;
  var promptOpen = false;
  var locking = false;
  var timer = 0;
  var listening = false;
  function walletOpen() {
    const main = $("panel-main");
    return Boolean(main && !main.classList.contains("hidden"));
  }
  function siteAuthOpen() {
    const auth = $("site-auth-overlay");
    return Boolean(auth && !auth.classList.contains("hidden"));
  }
  function hidePrompt() {
    promptOpen = false;
    promptAt = 0;
    $("stay-lock")?.classList.add("hidden");
  }
  function paintPrompt() {
    const title = $("stay-lock-title");
    const body = $("stay-lock-body");
    const count = $("stay-lock-count");
    const button = $("btn-stay-lock");
    if (title) title.textContent = t("autoLock.title");
    if (body) body.textContent = t("autoLock.body");
    if (button) button.textContent = t("autoLock.stay");
    const left = Math.max(0, STAY_MS - (Date.now() - promptAt));
    const seconds = Math.max(1, Math.ceil(left / 1e3));
    const label = t("autoLock.leaving", { seconds });
    if (count) count.textContent = label;
    const meter = $("stay-lock-meter");
    const bar = $("stay-lock-bar");
    const ratio = Math.min(1, left / STAY_MS);
    if (bar) bar.style.transform = `scaleX(${ratio})`;
    if (meter) {
      meter.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      meter.setAttribute("aria-valuetext", label);
    }
  }
  function showPrompt() {
    promptOpen = true;
    promptAt = Date.now();
    $("stay-lock")?.classList.remove("hidden");
    paintPrompt();
  }
  function noteActivity() {
    if (promptOpen || locking) return;
    lastActivity = Date.now();
  }
  function onActivity() {
    if (!walletOpen() || siteAuthOpen()) return;
    noteActivity();
  }
  function watchAutoLock() {
    if (!listening) {
      listening = true;
      document.addEventListener("pointerdown", onActivity, true);
      document.addEventListener("keydown", onActivity, true);
      document.addEventListener("scroll", onActivity, true);
      $("btn-stay-lock")?.addEventListener("click", () => {
        hidePrompt();
        lastActivity = Date.now();
      });
    }
    if (!timer) timer = window.setInterval(step, 200);
    if (!lastActivity) lastActivity = Date.now();
  }
  function markWalletActive() {
    hidePrompt();
    lastActivity = Date.now();
  }
  async function lockWallet() {
    if (locking) return;
    locking = true;
    hidePrompt();
    try {
      session.hideSeedReveal();
      await session.clearCreateBackup();
      session.cachedUnlockPassword = null;
      await api({ method: "lock" });
      const balance = $("balance-display");
      if (balance) balance.textContent = session.ZERO_BALANCE;
      const mirrored = $("dash-asset-native-bal");
      if (mirrored) mirrored.textContent = session.ZERO_BALANCE;
      session.assetPageData = null;
      session.selectedAsset = null;
      await session.refreshUnlockState();
    } finally {
      locking = false;
      lastActivity = Date.now();
    }
  }
  function step() {
    if (locking) return;
    if (!walletOpen() || siteAuthOpen()) {
      hidePrompt();
      lastActivity = Date.now();
      return;
    }
    if (!promptOpen) {
      if (lastActivity && Date.now() - lastActivity >= IDLE_MS) showPrompt();
      return;
    }
    const left = STAY_MS - (Date.now() - promptAt);
    if (left <= 0) {
      void lockWallet();
      return;
    }
    paintPrompt();
  }
  Object.assign(session, {
    watchAutoLock,
    markWalletActive,
    lockWallet
  });

  // src/popup/popup.js
  session.layoutKey = session.randomLayoutSeed();
  $("btn-unlock").onclick = async () => {
    session.setUnlockFeedback("", "");
    try {
      const password = $("unlock-pass").value;
      await api({
        method: "unlock",
        params: { password }
      });
      await session.rememberUnlockPassword(password);
      await session.pinLockoutRecordSuccess();
      $("unlock-pass").value = "";
      await session.refreshUnlockState("unlock");
    } catch (e) {
      session.setUnlockFeedback("err", e.message || "Wrong password");
    }
  };
  $("btn-lock").onclick = () => void session.lockWallet();
  $("btn-save-rpc").onclick = async () => {
    await api({
      method: "setRpcUrl",
      params: { rpcBaseUrl: $("rpc-url").value.trim() }
    });
    await api({
      method: "setSepoliaRpc",
      params: { sepoliaRpcUrl: $("sepolia-rpc-url")?.value.trim() ?? "" }
    });
    await api({
      method: "setTonRpc",
      params: { tonRpcUrl: $("ton-rpc-url")?.value.trim() ?? "" }
    });
    session.updateNetworkPill();
    void session.refreshHomePage("rpc");
  };
  $("rpc-url").addEventListener("change", session.updateNetworkPill);
  $("rpc-url").addEventListener("input", session.updateNetworkPill);
  $("wallet-select").onchange = async () => {
    await session.setSelectedId($("wallet-select").value);
    await session.refreshWallets();
    await session.refreshHomePage("account");
    if (session.currentView === "asset" && session.selectedAsset) {
      await session.openAssetPage(session.selectedAsset);
    }
    if (session.currentView === "send") {
      const wid = $("wallet-select").value;
      const wallets = await api({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (w) await session.syncSendAccountState(w.address);
    }
  };
  $("btn-home-account")?.addEventListener("click", (e) => {
    e.stopPropagation();
    void session.openAccountPickerWithDefaults();
  });
  $("home-profile-main")?.addEventListener("click", (e) => {
    if (e.target.closest("#btn-home-copy-addr")) return;
    void session.openAccountPickerWithDefaults();
  });
  $("home-networks")?.addEventListener("click", async (e) => {
    const row = e.target.closest(".home-network-row");
    const text = row?.dataset.address;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const addr = row.querySelector(".home-network-addr");
      const prev = addr?.textContent;
      if (addr) addr.textContent = t("wallet.copied");
      setTimeout(() => {
        if (addr && prev) addr.textContent = prev;
      }, 1600);
    } catch {
    }
  });
  $("btn-home-copy-addr")?.addEventListener("click", async () => {
    const wid = $("wallet-select").value;
    const wallets = await api({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    const text = w?.address;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const chip = $("btn-home-copy-addr");
      const prev = $("home-addr-short")?.textContent;
      if ($("home-addr-short")) $("home-addr-short").textContent = t("wallet.copied");
      setTimeout(() => {
        if ($("home-addr-short") && prev) $("home-addr-short").textContent = prev;
      }, 1600);
      void chip;
    } catch {
    }
  });
  $("btn-home-refresh")?.addEventListener("click", () => void session.refreshHomePage("manual"));
  $("btn-home-receive")?.addEventListener("click", (e) => void session.openAssetPick("receive", e.currentTarget));
  $("btn-home-send")?.addEventListener("click", (e) => void session.openAssetPick("send", e.currentTarget));
  $("btn-home-more")?.addEventListener("click", (e) => session.switchTab("settings", e.currentTarget));
  $("btn-home-qr")?.addEventListener("click", (e) => void session.openAssetPick("receive", e.currentTarget));
  session.dealsController = createDealsController({
    api,
    t,
    ensureUnlocked: session.ensureUnlocked,
    nextSigningNonce: session.nextSigningNonce,
    releaseSigningNonce: session.releaseSigningNonce
  });
  session.dealsController.bind();
  $("btn-hide-balances")?.addEventListener("click", () => {
    session.balancesHidden = !session.balancesHidden;
    chrome.storage.local.set({ [session.HIDE_BALANCES_KEY]: session.balancesHidden }).catch(() => {
    });
    session.syncBalancePrivacy();
    if (session.homePageData) session.renderHomePage(session.homePageData, $("home-account-name")?.textContent || "");
  });
  $("toggle-zero-assets")?.addEventListener("change", (e) => {
    session.showZeroAssets = e.currentTarget.checked;
    chrome.storage.local.set({ [session.SHOW_ZERO_KEY]: session.showZeroAssets }).catch(() => {
    });
    session.syncBalancePrivacy();
    if (session.homePageData) session.renderHomePage(session.homePageData, $("home-account-name")?.textContent || "");
  });
  $("btn-home-deals")?.addEventListener("click", (e) => void session.openDeals(e.currentTarget));
  $("btn-home-see-activity")?.addEventListener("click", (e) => void session.openActivityPage(e.currentTarget));
  for (const listId of ["home-activity-pending", "activity-pending"]) {
    $(listId)?.addEventListener("click", (e) => {
      const btn = e.target.closest('[data-pending-act="accept"]');
      if (!btn) return;
      const card = btn.closest("[data-payload]");
      let payload = null;
      try {
        payload = JSON.parse(card?.dataset.payload || "{}");
      } catch {
        payload = null;
      }
      if (!payload?.id) return;
      const errHome = $("home-activity-pending-err");
      const errAll = $("activity-pending-err");
      if (errHome) {
        errHome.textContent = "";
        errHome.classList.add("hidden");
      }
      if (errAll) {
        errAll.textContent = "";
        errAll.classList.add("hidden");
      }
      void session.acceptPendingConfirm(payload).catch((error) => {
        const message = error?.message || String(error);
        if (errHome) {
          errHome.textContent = message;
          errHome.classList.remove("hidden");
        }
        if (errAll) {
          errAll.textContent = message;
          errAll.classList.remove("hidden");
        }
      });
    });
  }
  $("btn-deals-back")?.addEventListener("click", (e) => session.switchView("wallet", { trigger: e.currentTarget }));
  $("btn-assets-back")?.addEventListener("click", (e) => session.closeAssetsPage(e.currentTarget));
  $("btn-split-back")?.addEventListener("click", (e) => {
    session.splitSymbol = "";
    session.switchView("wallet", { trigger: e.currentTarget });
  });
  for (const listId of ["home-activity-preview", "activity-tx-list"]) {
    $(listId)?.addEventListener("click", (e) => {
      const row = e.target.closest("[data-receipt]");
      if (!row?.dataset.receipt) return;
      session.openActivityReceipt(row.dataset.receipt);
    });
  }
  $("btn-activity-receipt-close")?.addEventListener("click", () => {
    session.activityReceiptWatch += 1;
    $("activity-receipt")?.classList.add("hidden");
  });
  $("activity-filters")?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    session.activityAssetFilter = btn.dataset.filter || "all";
    session.renderActivityScreen();
  });
  $("btn-activity-more")?.addEventListener("click", () => void session.loadOlderActivity());
  $("token-add-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    void session.addTrackedToken($("token-add-input")?.value);
  });
  $("btn-hidden-tokens")?.addEventListener("click", () => {
    session.showHiddenTokens = !session.showHiddenTokens;
    if (session.homePageData) session.paintHomeAssets(session.homePageData);
  });
  for (const listId of ["assets-list", "home-assets-list", "asset-split-list"]) {
    $(listId)?.addEventListener("click", async (e) => {
      const hide = e.target.closest("[data-hide-token]");
      if (hide) {
        e.preventDefault();
        e.stopPropagation();
        const id = String(hide.dataset.hideToken || "").toLowerCase();
        if (!id) return;
        if (hide.dataset.hideMode === "unhide") session.hiddenTokenIds.delete(id);
        else session.hiddenTokenIds.add(id);
        if (session.hiddenTokenIds.size === 0) session.showHiddenTokens = false;
        session.persistTokenBook().catch(() => {
        });
        if (session.homePageData) session.paintHomeAssets(session.homePageData);
        return;
      }
      const row = e.target.closest("[data-asset]");
      if (!row?.dataset.asset) return;
      if (listId === "home-assets-list" && row.dataset.asset.startsWith("group:")) {
        session.openAssetSplit(row.dataset.asset.slice(6), row);
        return;
      }
      if (listId === "home-assets-list") session.splitSymbol = "";
      if (listId === "asset-split-list") {
        void session.openAssetPage(row.dataset.asset, { trigger: row });
        return;
      }
      if (listId === "assets-list" && session.pickAction) {
        const asset = row.dataset.asset;
        session.selectedHomeAsset = asset === "ETH" || asset === "GRAM" || asset === "PLP" ? asset : session.selectedHomeAsset;
        if (session.pickAction === "receive") {
          void session.openAssetPage(asset, { openReceive: true, trigger: row });
        } else {
          void session.openAssetPage(asset, { openSend: true, trigger: row });
        }
        return;
      }
      const contract = e.target.closest("[data-contract]")?.dataset.contract;
      if (contract) {
        try {
          await navigator.clipboard.writeText(contract);
        } catch {
        }
        return;
      }
      session.selectedHomeAsset = row.dataset.asset;
      void session.openAssetPage(row.dataset.asset, { trigger: row });
    });
  }
  $("btn-delete").onclick = async () => {
    const id = $("wallet-select").value;
    if (!id || !confirm(t("settings.removeConfirm"))) {
      return;
    }
    await api({ method: "deleteWallet", params: { id } });
    await session.setSelectedId(null);
    await session.refreshWallets();
    await session.refreshHeroBalance("account");
  };
  $("btn-create").onclick = async () => {
    const errEl = $("create-err");
    if (errEl) errEl.textContent = "";
    try {
      await session.ensureUnlocked();
      const name = $("new-name").value.trim() || "Account";
      const wallets = await api({ method: "listWallets" });
      const sourceWalletId = await session.getSelectedId() || wallets[0]?.id;
      const seedIndex = Number($("new-seed").value);
      const params = {
        name,
        seedIndex: Number.isFinite(seedIndex) ? seedIndex : void 0,
        sourceWalletId
      };
      const r = wallets.length > 0 ? await api({ method: "addAccount", params }) : await api({
        method: "createWallet",
        params: { name, seedIndex: params.seedIndex ?? 0 }
      });
      if (wallets.length === 0) {
        await session.saveCreateBackup(r.wallet);
        const details = $("create-backup-details");
        if (details) details.open = true;
      }
      await session.setSelectedId(r.wallet.id);
      $("wallet-select").value = r.wallet.id;
      await session.refreshCreateBackupPanel();
      $("new-name").value = "";
      await session.prepareSettingsCreateForm();
      await session.refreshWallets();
      await session.refreshHeroBalance("account");
    } catch (e) {
      if (errEl) errEl.textContent = e.message;
    }
  };
  $("create-backup-details")?.addEventListener("toggle", (e) => {
    if (e.currentTarget.open) void session.refreshCreateBackupPanel();
  });
  $("btn-restore").onclick = async () => {
    $("restore-err").textContent = "";
    try {
      await session.ensureUnlocked();
      const r = await api({
        method: "restoreWallet",
        params: {
          name: $("rest-name").value.trim() || "Imported",
          mnemonic: readMnemonicFromWordInputs("rest-mnemonic-a", "rest-mnemonic-b"),
          alphanumeric: $("rest-alpha").value.trim(),
          seedIndex: Number($("rest-seed").value) || 0
        }
      });
      clearMnemonicWordInputs("rest-mnemonic-a", "rest-mnemonic-b");
      $("rest-alpha").value = "";
      await session.setSelectedId(r.wallet.id);
      $("wallet-select").value = r.wallet.id;
      await session.refreshWallets();
      await session.refreshHeroBalance("account");
    } catch (e) {
      $("restore-err").textContent = e.message;
    }
  };
  $("btn-balance").onclick = async () => {
    await session.runDiagnosticsOutput(async () => {
      const wid = $("wallet-select").value;
      const wallets = await api({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (!w) return t("settings.diagSelectAccount");
      const bal = await api({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(w.address)}` }
      });
      return JSON.stringify(bal, null, 2);
    });
  };
  $("btn-status").onclick = async () => {
    await session.runDiagnosticsOutput(async () => {
      const st = await api({
        method: "rpc",
        params: { path: "/rpc/status" }
      });
      return JSON.stringify(st, null, 2);
    });
  };
  $("tx-to")?.addEventListener("input", () => {
    session.paintAddressCheck();
    const kind = $("tx-asset")?.dataset.kind || "";
    if (kind !== "eth" && kind !== "token") return;
    clearTimeout(session.feeTimer);
    session.feeTimer = setTimeout(() => {
      void session.refreshSendFee();
    }, 400);
  });
  $("tx-fee")?.addEventListener("input", () => {
    if (($("tx-asset")?.dataset.kind || "plp") === "plp") void session.refreshSendFee();
  });
  $("btn-sign-send")?.addEventListener("click", () => void session.beginSendReview());
  $("btn-send-confirm")?.addEventListener("click", () => void session.confirmSendTransfer());
  $("btn-send-review-edit")?.addEventListener("click", () => session.setSendStep("compose"));
  $("btn-send-done")?.addEventListener("click", (e) => session.closeSendFlow(e.currentTarget));
  $("btn-send-retry")?.addEventListener("click", () => session.setSendStep("compose"));
  $("btn-send-toggle-details")?.addEventListener("click", () => session.toggleSendResultDetails());
  $("btn-copy-memo")?.addEventListener("click", () => void session.copyMemoTag());
  $("btn-reveal-seed")?.addEventListener("click", () => void session.revealSeedPhrase());
  $("btn-hide-seed")?.addEventListener("click", session.hideSeedReveal);
  $("btn-copy-seed")?.addEventListener("click", () => {
    void session.copySeedRevealText(session.revealedWalletSecrets?.mnemonic || "", t("settings.phraseCopied"));
  });
  $("btn-copy-alpha")?.addEventListener("click", () => {
    void session.copySeedRevealText(session.revealedWalletSecrets?.alphanumeric || "", t("settings.alphaCopied"));
  });
  $("btn-copy-gram")?.addEventListener("click", () => {
    void session.copySeedRevealText(session.revealedWalletSecrets?.gramMnemonic || "", t("settings.gramCopied"));
  });
  $("seed-reveal-pass")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") void session.revealSeedPhrase();
  });
  $("tx-asset")?.addEventListener("input", session.updateMemoFieldVisibility);
  $("tx-asset")?.addEventListener("change", session.updateMemoFieldVisibility);
  session.updateMemoFieldVisibility();
  document.querySelectorAll(".asset-row-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const asset = btn.dataset.asset;
      if (!asset) return;
      void session.openAssetPage(asset, { trigger: btn });
    });
  });
  $("btn-asset-back")?.addEventListener("click", (e) => session.closeAssetPage(e.currentTarget));
  $("btn-asset-send")?.addEventListener("click", (e) => session.openSendFlow(e.currentTarget));
  $("btn-asset-receive")?.addEventListener(
    "click",
    (e) => session.setReceivePanel(!session.receivePanelOpen, e.currentTarget)
  );
  $("btn-receive-close")?.addEventListener("click", (e) => session.setReceivePanel(false, e.currentTarget));
  $("btn-asset-copy-addr")?.addEventListener("click", async () => {
    const text = session.assetPageData?.address || $("asset-receive-address")?.textContent?.trim();
    if (!text) return;
    const toast = $("asset-receive-copied");
    try {
      await navigator.clipboard.writeText(text);
      if (toast) {
        toast.textContent = t("wallet.copied");
        toast.classList.remove("hidden");
        requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
        setTimeout(() => {
          toast.classList.add("hidden");
          requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
        }, 2e3);
      }
    } catch {
      if (toast) {
        toast.textContent = t("settings.copyFailed");
        toast.classList.remove("hidden");
        requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
        setTimeout(() => {
          toast.textContent = t("wallet.copied");
          toast.classList.add("hidden");
          requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
        }, 2600);
      }
    }
  });
  document.querySelectorAll(".chart-range-btn").forEach((btn) => {
    btn.addEventListener("click", () => session.setChartRange(btn.dataset.range || "7d"));
  });
  $("btn-send-back")?.addEventListener("click", (e) => session.handleSendBack(e.currentTarget));
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.onclick = () => session.switchTab(btn.dataset.tab, btn);
  });
  session.initSettingsNavigation();
  initAccountPicker({
    $,
    t,
    api,
    setSelectedId: session.setSelectedId,
    refreshWallets: session.refreshWallets,
    refreshHomePage: () => session.refreshHomePage("account"),
    getSelectedId: session.getSelectedId,
    saveCreateBackup: session.saveCreateBackup,
    ensureUnlocked: session.ensureUnlocked,
    updateHomeProfile: session.updateHomeProfile,
    onAccountChanged: session.onAccountSwitched
  });
  mountMnemonicWordInputs("rest-mnemonic-a", "rest-mnemonic-b");
  var siteAuthAllow = $("site-auth-allow");
  var siteAuthDeny = $("site-auth-deny");
  if (siteAuthAllow) {
    siteAuthAllow.onclick = async () => {
      const p = await session.readSiteAuthPrompt();
      if (!p?.id) return;
      try {
        const walletId = await session.getSelectedId?.();
        await api({
          method: "respondMessengerSiteAuth",
          params: { id: p.id, approved: true, walletId: walletId || "" }
        });
      } catch (e) {
        console.error(e);
      }
      $("site-auth-overlay")?.classList.add("hidden");
    };
  }
  if (siteAuthDeny) {
    siteAuthDeny.onclick = async () => {
      const p = await session.readSiteAuthPrompt();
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
  chrome.storage.session.onChanged.addListener((changes, area) => {
    if (area !== "session") return;
    if (changes.messengerSiteAuthPrompt) {
      void session.maybeShowSiteAuthOverlay();
      void session.updateUnlockSubtitle();
    }
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.selectedWalletId) return;
    void session.maybeShowSiteAuthOverlay();
  });
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "platarium_site_auth_pending") {
      void session.maybeShowSiteAuthOverlay();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      void session.refreshUnlockState();
      void session.maybeShowSiteAuthOverlay();
    }
  });
  window.addEventListener("focus", () => void session.maybeShowSiteAuthOverlay());
  window.setInterval(() => void session.refreshLockoutBanner(), 500);
  $("btn-open-onboarding")?.addEventListener("click", () => {
    void session.openOnboardingTab("#/onboarding");
  });
  $("locale-select-trigger")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const trigger = $("locale-select-trigger");
    const open = trigger?.getAttribute("aria-expanded") === "true";
    session.setLocaleDropdownOpen(!open);
  });
  document.addEventListener("click", (e) => {
    const root = $("locale-select");
    if (!root || root.contains(e.target)) return;
    session.setLocaleDropdownOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") session.setLocaleDropdownOpen(false);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.wallets) return;
    const newWallets = changes.wallets.newValue;
    if (Array.isArray(newWallets) && newWallets.length > 0) {
      chrome.storage.session.remove(session.ONBOARDING_OPENED_KEY).catch(() => {
      });
    }
    void session.refreshUnlockState("account");
  });
  void session.initLocale().then(async () => {
    try {
      const manifest = chrome.runtime.getManifest();
      const verEl = $("extension-version");
      if (verEl && manifest?.version) {
        verEl.textContent = `Platarium Multi Pass v${manifest.version}`;
        verEl.hidden = false;
      }
    } catch {
    }
    try {
      const stored = await chrome.storage.local.get([session.HIDE_BALANCES_KEY, session.SHOW_ZERO_KEY]);
      session.balancesHidden = stored[session.HIDE_BALANCES_KEY] === true;
      session.showZeroAssets = stored[session.SHOW_ZERO_KEY] === true;
      const book = await chrome.storage.local.get([session.HIDDEN_TOKENS_KEY, session.CUSTOM_TOKENS_KEY]);
      const hidden = book[session.HIDDEN_TOKENS_KEY];
      session.hiddenTokenIds = new Set(Array.isArray(hidden) ? hidden.map((id) => String(id).toLowerCase()) : []);
      session.customTokens = Array.isArray(book[session.CUSTOM_TOKENS_KEY]?.tokens) ? book[session.CUSTOM_TOKENS_KEY].tokens : [];
      session.customJettons = Array.isArray(book[session.CUSTOM_TOKENS_KEY]?.jettons) ? book[session.CUSTOM_TOKENS_KEY].jettons : [];
      if (session.customTokens.length) session.networkAssets.tokens = mergeTracked(session.networkAssets.tokens, session.customTokens);
      if (session.customJettons.length) session.networkAssets.jettons = mergeTracked(session.networkAssets.jettons, session.customJettons);
    } catch {
      session.balancesHidden = false;
    }
    session.syncBalancePrivacy();
    await session.refreshUnlockState("unlock");
  });
})();
/*! Bundled license information:

@noble/hashes/esm/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@scure/base/lib/esm/index.js:
  (*! scure-base - MIT License (c) 2022 Paul Miller (paulmillr.com) *)

@scure/bip39/esm/index.js:
  (*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) *)
*/
