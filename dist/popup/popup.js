(() => {
  // src/i18n/locales/en.js
  var en_default = {
    "app.title": "Platarium Multi Pass",
    "nav.wallet": "Wallet",
    "nav.home": "Home",
    "nav.assets": "Assets",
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
    "home.last24h": "last 24 hours",
    "home.receive": "Receive",
    "home.featureSoon": "Soon",
    "home.more": "More",
    "home.myAssets": "My assets",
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
    "send.amountHint": "Enter PLP. Converted to \u03BCPLP automatically before signing (1 PLP = 1,000,000 \u03BCPLP). Example: 0.001 PLP \u2192 1000 \u03BCPLP on-chain.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "Asset",
    "send.assetPlaceholder": "PLP or Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "Optional destination tag",
    "send.memoFootnote": "Supported for PLP and Platarium tokens. Included in transaction writes.",
    "send.reviewSend": "Review & send",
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
    "settings.createBackupOnce": "Save this recovery phrase now. It is only shown once after creating a wallet in this session.",
    "settings.createBackupAddress": "Address",
    "settings.importWallet": "Import wallet",
    "settings.name": "Name",
    "settings.mnemonic24": "Mnemonic (24 words)",
    "settings.mnemonicPlaceholder": "word word word \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 characters",
    "settings.import": "Import wallet",
    "settings.removeAccount": "Remove selected account",
    "settings.removeConfirm": "Remove this account from the extension? Your phrase stays safe if you backed it up.",
    "settings.network": "Network",
    "settings.rpcUrl": "RPC URL",
    "settings.saveRpc": "Save RPC",
    "settings.diagnostics": "Diagnostics",
    "settings.fetchBalance": "Fetch balance",
    "settings.rpcStatus": "RPC status",
    "settings.diagSelectAccount": "Select an account first.",
    "siteAuth.title": "Authorize website",
    "siteAuth.siteAddress": "Site address",
    "siteAuth.lead": "Allow this site to sign in to Platarium Messenger using your Platarium Multi Pass?",
    "siteAuth.deny": "Deny",
    "siteAuth.allow": "Allow",
    "pin.delete": "Delete",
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
    "home.last24h": "\u0437\u0430 24 \u0433\u043E\u0434\u0438\u043D\u0438",
    "home.receive": "\u041E\u0442\u0440\u0438\u043C\u0430\u0442\u0438",
    "home.featureSoon": "\u041D\u0435\u0437\u0430\u0431\u0430\u0440\u043E\u043C",
    "home.more": "\u0429\u0435",
    "home.myAssets": "\u041C\u043E\u0457 \u0430\u043A\u0442\u0438\u0432\u0438",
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
    "send.amountHint": "\u0412\u0432\u043E\u0434\u044C\u0442\u0435 PLP. \u041F\u0435\u0440\u0435\u0434 \u043F\u0456\u0434\u043F\u0438\u0441\u043E\u043C \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u043E \u0432 \u03BCPLP (1 PLP = 1 000 000 \u03BCPLP). \u041F\u0440\u0438\u043A\u043B\u0430\u0434: 0.001 PLP \u2192 1000 \u03BCPLP \u0443 \u043C\u0435\u0440\u0435\u0436\u0456.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "\u0410\u043A\u0442\u0438\u0432",
    "send.assetPlaceholder": "PLP \u0430\u0431\u043E Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "\u041D\u0435\u043E\u0431\u043E\u0432\u02BC\u044F\u0437\u043A\u043E\u0432\u0438\u0439 destination tag",
    "send.memoFootnote": "\u041F\u0456\u0434\u0442\u0440\u0438\u043C\u0443\u0454\u0442\u044C\u0441\u044F \u0434\u043B\u044F PLP \u0456 \u0442\u043E\u043A\u0435\u043D\u0456\u0432 Platarium. \u0417\u0431\u0435\u0440\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F \u0432 writes \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0457.",
    "send.reviewSend": "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0438\u0442\u0438 \u0439 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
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
    "settings.createBackupOnce": "\u0417\u0431\u0435\u0440\u0435\u0436\u0456\u0442\u044C recovery phrase \u0437\u0430\u0440\u0430\u0437. \u0412\u043E\u043D\u0430 \u043F\u043E\u043A\u0430\u0437\u0443\u0454\u0442\u044C\u0441\u044F \u043B\u0438\u0448\u0435 \u043E\u0434\u0438\u043D \u0440\u0430\u0437 \u043F\u0456\u0441\u043B\u044F \u0441\u0442\u0432\u043E\u0440\u0435\u043D\u043D\u044F \u0433\u0430\u043C\u0430\u043D\u0446\u044F \u0432 \u0446\u0456\u0439 \u0441\u0435\u0441\u0456\u0457.",
    "settings.createBackupAddress": "\u0410\u0434\u0440\u0435\u0441\u0430",
    "settings.importWallet": "\u0406\u043C\u043F\u043E\u0440\u0442 \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "settings.name": "\u041D\u0430\u0437\u0432\u0430",
    "settings.mnemonic24": "\u041C\u043D\u0435\u043C\u043E\u043D\u0456\u043A\u0430 (24 \u0441\u043B\u043E\u0432\u0430)",
    "settings.mnemonicPlaceholder": "\u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 \u0441\u0438\u043C\u0432\u043E\u043B\u0456\u0432",
    "settings.import": "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438",
    "settings.removeAccount": "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u043E\u0431\u0440\u0430\u043D\u0438\u0439 \u0430\u043A\u0430\u0443\u043D\u0442",
    "settings.removeConfirm": "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438 \u0446\u0435\u0439 \u0430\u043A\u0430\u0443\u043D\u0442 \u0437 \u0440\u043E\u0437\u0448\u0438\u0440\u0435\u043D\u043D\u044F? \u0424\u0440\u0430\u0437\u0430 \u0437\u0430\u043B\u0438\u0448\u0438\u0442\u044C\u0441\u044F \u0432 \u0431\u0435\u0437\u043F\u0435\u0446\u0456, \u044F\u043A\u0449\u043E \u0432\u0438 \u0437\u0440\u043E\u0431\u0438\u043B\u0438 backup.",
    "settings.network": "\u041C\u0435\u0440\u0435\u0436\u0430",
    "settings.rpcUrl": "RPC URL",
    "settings.saveRpc": "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 RPC",
    "settings.diagnostics": "\u0414\u0456\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430",
    "settings.fetchBalance": "\u041E\u0442\u0440\u0438\u043C\u0430\u0442\u0438 \u0431\u0430\u043B\u0430\u043D\u0441",
    "settings.rpcStatus": "\u0421\u0442\u0430\u0442\u0443\u0441 RPC",
    "settings.diagSelectAccount": "\u0421\u043F\u043E\u0447\u0430\u0442\u043A\u0443 \u043E\u0431\u0435\u0440\u0456\u0442\u044C \u0430\u043A\u0430\u0443\u043D\u0442.",
    "siteAuth.title": "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F \u0441\u0430\u0439\u0442\u0443",
    "siteAuth.siteAddress": "\u0410\u0434\u0440\u0435\u0441\u0430 \u0441\u0430\u0439\u0442\u0443",
    "siteAuth.lead": "\u0414\u043E\u0437\u0432\u043E\u043B\u0438\u0442\u0438 \u0446\u044C\u043E\u043C\u0443 \u0441\u0430\u0439\u0442\u0443 \u0432\u0445\u0456\u0434 \u0443 Platarium Messenger \u0447\u0435\u0440\u0435\u0437 \u0432\u0430\u0448 Platarium Multi Pass?",
    "siteAuth.deny": "\u0412\u0456\u0434\u0445\u0438\u043B\u0438\u0442\u0438",
    "siteAuth.allow": "\u0414\u043E\u0437\u0432\u043E\u043B\u0438\u0442\u0438",
    "pin.delete": "\u0412\u0438\u0434\u0430\u043B\u0438\u0442\u0438",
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
    "home.last24h": "\u0437\u0430 24 \u0447\u0430\u0441\u0430",
    "home.receive": "\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C",
    "home.featureSoon": "\u0421\u043A\u043E\u0440\u043E",
    "home.more": "\u0415\u0449\u0451",
    "home.myAssets": "\u041C\u043E\u0438 \u0430\u043A\u0442\u0438\u0432\u044B",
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
    "send.amountHint": "\u0412\u0432\u043E\u0434\u0438\u0442\u0435 PLP. \u041F\u0435\u0440\u0435\u0434 \u043F\u043E\u0434\u043F\u0438\u0441\u044C\u044E \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u0435\u0441\u043A\u0438 \u0432 \u03BCPLP (1 PLP = 1 000 000 \u03BCPLP). \u041F\u0440\u0438\u043C\u0435\u0440: 0.001 PLP \u2192 1000 \u03BCPLP \u0432 \u0441\u0435\u0442\u0438.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "\u0410\u043A\u0442\u0438\u0432",
    "send.assetPlaceholder": "PLP \u0438\u043B\u0438 Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "\u041D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u0439 destination tag",
    "send.memoFootnote": "\u041F\u043E\u0434\u0434\u0435\u0440\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0434\u043B\u044F PLP \u0438 \u0442\u043E\u043A\u0435\u043D\u043E\u0432 Platarium. \u0412\u043A\u043B\u044E\u0447\u0430\u0435\u0442\u0441\u044F \u0432 writes \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438.",
    "send.reviewSend": "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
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
    "settings.createBackupOnce": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0435 recovery phrase \u0441\u0435\u0439\u0447\u0430\u0441. \u041E\u043D\u0430 \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u043E\u0434\u0438\u043D \u0440\u0430\u0437 \u043F\u043E\u0441\u043B\u0435 \u0441\u043E\u0437\u0434\u0430\u043D\u0438\u044F \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430 \u0432 \u044D\u0442\u043E\u0439 \u0441\u0435\u0441\u0441\u0438\u0438.",
    "settings.createBackupAddress": "\u0410\u0434\u0440\u0435\u0441",
    "settings.importWallet": "\u0418\u043C\u043F\u043E\u0440\u0442 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "settings.name": "\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435",
    "settings.mnemonic24": "\u041C\u043D\u0435\u043C\u043E\u043D\u0438\u043A\u0430 (24 \u0441\u043B\u043E\u0432\u0430)",
    "settings.mnemonicPlaceholder": "\u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u0441\u043B\u043E\u0432\u043E \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432",
    "settings.import": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C",
    "settings.removeAccount": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u044B\u0439 \u0430\u043A\u043A\u0430\u0443\u043D\u0442",
    "settings.removeConfirm": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C \u044D\u0442\u043E\u0442 \u0430\u043A\u043A\u0430\u0443\u043D\u0442 \u0438\u0437 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u0438\u044F? \u0424\u0440\u0430\u0437\u0430 \u043E\u0441\u0442\u0430\u043D\u0435\u0442\u0441\u044F \u0432 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u0438, \u0435\u0441\u043B\u0438 \u0432\u044B \u0441\u0434\u0435\u043B\u0430\u043B\u0438 backup.",
    "settings.network": "\u0421\u0435\u0442\u044C",
    "settings.rpcUrl": "RPC URL",
    "settings.saveRpc": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C RPC",
    "settings.diagnostics": "\u0414\u0438\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0430",
    "settings.fetchBalance": "\u041F\u043E\u043B\u0443\u0447\u0438\u0442\u044C \u0431\u0430\u043B\u0430\u043D\u0441",
    "settings.rpcStatus": "\u0421\u0442\u0430\u0442\u0443\u0441 RPC",
    "settings.diagSelectAccount": "\u0421\u043D\u0430\u0447\u0430\u043B\u0430 \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0430\u043A\u043A\u0430\u0443\u043D\u0442.",
    "siteAuth.title": "\u0410\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0438\u044F \u0441\u0430\u0439\u0442\u0430",
    "siteAuth.siteAddress": "\u0410\u0434\u0440\u0435\u0441 \u0441\u0430\u0439\u0442\u0430",
    "siteAuth.lead": "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u044D\u0442\u043E\u043C\u0443 \u0441\u0430\u0439\u0442\u0443 \u0432\u0445\u043E\u0434 \u0432 Platarium Messenger \u0447\u0435\u0440\u0435\u0437 \u0432\u0430\u0448 Platarium Multi Pass?",
    "siteAuth.deny": "\u041E\u0442\u043A\u043B\u043E\u043D\u0438\u0442\u044C",
    "siteAuth.allow": "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C",
    "pin.delete": "\u0423\u0434\u0430\u043B\u0438\u0442\u044C",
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
    "home.last24h": "letzte 24 Stunden",
    "home.receive": "Empfangen",
    "home.featureSoon": "Demn\xE4chst",
    "home.more": "Mehr",
    "home.myAssets": "Meine Assets",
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
    "send.amountHint": "PLP eingeben. Vor dem Signieren automatisch in \u03BCPLP (1 PLP = 1.000.000 \u03BCPLP). Beispiel: 0,001 PLP \u2192 1000 \u03BCPLP on-chain.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "Asset",
    "send.assetPlaceholder": "PLP oder Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "Optionaler destination tag",
    "send.memoFootnote": "Unterst\xFCtzt f\xFCr PLP und Platarium-Tokens. In Transaktions-writes enthalten.",
    "send.reviewSend": "Pr\xFCfen & senden",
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
    "settings.createBackupOnce": "Speichern Sie die recovery phrase jetzt. Sie wird nur einmal nach der Wallet-Erstellung in dieser Sitzung angezeigt.",
    "settings.createBackupAddress": "Adresse",
    "settings.importWallet": "Wallet importieren",
    "settings.name": "Name",
    "settings.mnemonic24": "Mnemonic (24 W\xF6rter)",
    "settings.mnemonicPlaceholder": "Wort Wort Wort \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 Zeichen",
    "settings.import": "Importieren",
    "settings.removeAccount": "Ausgew\xE4hltes Konto entfernen",
    "settings.removeConfirm": "Dieses Konto aus der Erweiterung entfernen? Ihre Phrase bleibt sicher, wenn Sie ein backup erstellt haben.",
    "settings.network": "Netzwerk",
    "settings.rpcUrl": "RPC URL",
    "settings.saveRpc": "RPC speichern",
    "settings.diagnostics": "Diagnose",
    "settings.fetchBalance": "Saldo abrufen",
    "settings.rpcStatus": "RPC-Status",
    "settings.diagSelectAccount": "Zuerst ein Konto ausw\xE4hlen.",
    "siteAuth.title": "Website autorisieren",
    "siteAuth.siteAddress": "Website-Adresse",
    "siteAuth.lead": "Dieser Website erlauben, sich bei Platarium Messenger mit Ihrem Platarium Multi Pass anzumelden?",
    "siteAuth.deny": "Ablehnen",
    "siteAuth.allow": "Erlauben",
    "pin.delete": "L\xF6schen",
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
    "home.last24h": "ostatnie 24 godziny",
    "home.receive": "Odbierz",
    "home.featureSoon": "Wkr\xF3tce",
    "home.more": "Wi\u0119cej",
    "home.myAssets": "Moje aktywa",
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
    "send.amountHint": "Wpisz PLP. Przed podpisem automatycznie do \u03BCPLP (1 PLP = 1 000 000 \u03BCPLP). Przyk\u0142ad: 0.001 PLP \u2192 1000 \u03BCPLP w sieci.",
    "send.fee": "Fee (\u03BCPLP)",
    "send.nonce": "Nonce",
    "send.asset": "Aktywo",
    "send.assetPlaceholder": "PLP lub Token:SYMBOL",
    "send.memo": "Memo tag",
    "send.memoPlaceholder": "Opcjonalny destination tag",
    "send.memoFootnote": "Obs\u0142ugiwane dla PLP i token\xF3w Platarium. Uwzgl\u0119dniane w writes transakcji.",
    "send.reviewSend": "Sprawd\u017A i wy\u015Blij",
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
    "settings.createBackupOnce": "Zapisz recovery phrase teraz. Jest wy\u015Bwietlana tylko raz po utworzeniu portfela w tej sesji.",
    "settings.createBackupAddress": "Adres",
    "settings.importWallet": "Importuj portfel",
    "settings.name": "Nazwa",
    "settings.mnemonic24": "Mnemonic (24 s\u0142owa)",
    "settings.mnemonicPlaceholder": "s\u0142owo s\u0142owo s\u0142owo \u2026",
    "settings.alphaCode": "Alphanumeric code",
    "settings.alphaPlaceholder": "12 znak\xF3w",
    "settings.import": "Importuj",
    "settings.removeAccount": "Usu\u0144 wybrane konto",
    "settings.removeConfirm": "Usun\u0105\u0107 to konto z rozszerzenia? Twoja fraza pozostanie bezpieczna, je\u015Bli utworzy\u0142e\u015B backup.",
    "settings.network": "Sie\u0107",
    "settings.rpcUrl": "RPC URL",
    "settings.saveRpc": "Zapisz RPC",
    "settings.diagnostics": "Diagnostyka",
    "settings.fetchBalance": "Pobierz saldo",
    "settings.rpcStatus": "Status RPC",
    "settings.diagSelectAccount": "Najpierw wybierz konto.",
    "siteAuth.title": "Autoryzacja strony",
    "siteAuth.siteAddress": "Adres strony",
    "siteAuth.lead": "Zezwoli\u0107 tej stronie na logowanie do Platarium Messenger przez Tw\xF3j Platarium Multi Pass?",
    "siteAuth.deny": "Odm\xF3w",
    "siteAuth.allow": "Zezw\xF3l",
    "pin.delete": "Usu\u0144",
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

  // src/popup/asset-page.js
  var ZERO_BALANCE = "0";
  function tsMs(tx) {
    const t3 = tx?.timestamp ?? 0;
    if (!t3) return 0;
    return t3 > 1e12 ? t3 : t3 * 1e3;
  }
  function txAssetSymbol(tx) {
    const asset = tx?.asset?.trim();
    if (asset) {
      if (asset.startsWith("Token:")) return asset.slice(6).toUpperCase();
      return asset.toUpperCase();
    }
    if (tx?.assetType?.trim()) return tx.assetType.trim().toUpperCase();
    return "PLP";
  }
  function txNetForAddress(tx, address, asset) {
    if (txAssetSymbol(tx) !== asset) return 0;
    const amt = parseFloat(String(tx.value ?? 0).replace(/,/g, "")) || 0;
    const norm = address.trim();
    if (tx.to?.trim() === norm) return amt;
    if (tx.from?.trim() === norm) return -amt;
    return 0;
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
  function formatTxDateTime(timestamp, locale) {
    if (!timestamp) return "-";
    const ts = timestamp > 1e12 ? timestamp : timestamp * 1e3;
    return new Date(ts).toLocaleString(locale || void 0, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
  }
  function formatChartDayLabel(ms, locale) {
    return new Date(ms).toLocaleDateString(locale || void 0, {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }
  function formatChartAmount(n) {
    const v = Number(n) || 0;
    if (Math.abs(v) >= 1e12) return v.toExponential(4);
    return v.toLocaleString(void 0, { maximumFractionDigits: 8 });
  }
  function buildChartPoints(balance, txs, address, asset, rangeKey, locale) {
    const now = /* @__PURE__ */ new Date();
    now.setHours(23, 59, 59, 999);
    const endMs = now.getTime();
    const current = parseFloat(String(balance).replace(/,/g, "")) || 0;
    let bucketCount;
    let startMs;
    if (rangeKey === "7d") {
      bucketCount = 7;
      startMs = endMs - (bucketCount - 1) * 864e5;
    } else if (rangeKey === "28d") {
      bucketCount = 28;
      startMs = endMs - (bucketCount - 1) * 864e5;
    } else {
      const assetTxs = txs.filter((tx) => txAssetSymbol(tx) === asset && tsMs(tx) > 0);
      const oldest = assetTxs.length ? Math.min(...assetTxs.map(tsMs)) : endMs - 6 * 864e5;
      bucketCount = Math.min(60, Math.max(7, Math.ceil((endMs - oldest) / 864e5) + 1));
      startMs = endMs - (bucketCount - 1) * 864e5;
    }
    const netAfterStart = txs.filter((tx) => txAssetSymbol(tx) === asset && tsMs(tx) > startMs).reduce((sum, tx) => sum + txNetForAddress(tx, address, asset), 0);
    let running = current - netAfterStart;
    const points = [];
    for (let i = 0; i < bucketCount; i++) {
      const dayStart = startMs + i * 864e5;
      const dayEnd = dayStart + 864e5;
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
        t: endMs,
        v: current,
        incoming: 0,
        outgoing: 0,
        label: formatChartDayLabel(endMs, locale)
      });
    }
    return points;
  }
  function buildTooltipHtml(point, asset) {
    const inAmt = formatChartAmount(point.incoming);
    const outAmt = formatChartAmount(point.outgoing);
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
  function syncTooltipMinWidth(tooltipEl, points, asset) {
    if (!tooltipEl || !points.length) return;
    let maxW = 0;
    const wasHidden = tooltipEl.classList.contains("hidden");
    tooltipEl.classList.remove("hidden");
    tooltipEl.setAttribute("aria-hidden", "false");
    tooltipEl.style.visibility = "hidden";
    tooltipEl.style.left = "0";
    tooltipEl.style.transform = "none";
    for (const point of points) {
      tooltipEl.innerHTML = buildTooltipHtml(point, asset);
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
  function showChartTooltip(tooltipEl, point, asset, zone, container) {
    if (!tooltipEl || !point) return;
    tooltipEl.innerHTML = buildTooltipHtml(point, asset);
    tooltipEl.classList.remove("hidden");
    tooltipEl.setAttribute("aria-hidden", "false");
    positionChartTooltip(tooltipEl, zone, container);
  }
  function renderBalanceChart(svg, points, opts = {}) {
    if (!svg) return;
    const { asset = "PLP", tooltipEl, hitsEl } = opts;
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
        <stop offset="0%" stop-color="rgba(200, 255, 0, 0.28)" />
        <stop offset="100%" stop-color="rgba(200, 255, 0, 0)" />
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#asset-chart-fill)" />
    <path d="${line}" fill="none" stroke="#c8ff00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    ${coords.map((c, i) => `<circle class="asset-chart-dot" data-idx="${i}" cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3" fill="#c8ff00" opacity="0" />`).join("")}
  `;
    if (!hitsEl) return;
    hitsEl.innerHTML = "";
    const container = hitsEl.parentElement;
    if (tooltipEl) syncTooltipMinWidth(tooltipEl, points, asset);
    points.forEach((point, i) => {
      const zone = document.createElement("button");
      zone.type = "button";
      zone.className = "asset-chart-hit";
      zone.dataset.idx = String(i);
      zone.setAttribute(
        "aria-label",
        `${point.label}: +${formatChartAmount(point.incoming)} ${asset}, \u2212${formatChartAmount(point.outgoing)} ${asset}`
      );
      const show = () => {
        hitsEl.querySelectorAll(".asset-chart-hit").forEach((z) => z.classList.remove("asset-chart-hit--active"));
        zone.classList.add("asset-chart-hit--active");
        svg.querySelectorAll(".asset-chart-dot").forEach((dot) => {
          dot.setAttribute("opacity", dot.dataset.idx === String(i) ? "1" : "0");
        });
        showChartTooltip(tooltipEl, point, asset, zone, container);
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
  function renderHomeActivity(listEl, address, txs, asset, t3) {
    if (!listEl) return;
    const rows = filterAssetTransactions(txs, asset).slice(0, 5);
    if (!rows.length) {
      listEl.innerHTML = `<p class="home-watch-empty">${t3("home.noActivity")}</p>`;
      return;
    }
    listEl.innerHTML = "";
    for (const tx of rows) {
      const dir = txDirection(address, tx);
      const sign = dir === "in" ? "+" : dir === "out" ? "\u2212" : "";
      const changeClass = dir === "in" ? "up" : dir === "out" ? "down" : "flat";
      const row = document.createElement("div");
      row.className = "home-watch-row";
      row.innerHTML = `
      <div class="home-watch-icon">
        <img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />
      </div>
      <div class="home-watch-main">
        <span class="home-watch-name">${asset}</span>
        <span class="home-watch-sub mono" title="${tx.hash || ""}">${shortHash(tx.hash)}</span>
      </div>
      <div class="home-watch-right">
        <span class="home-watch-price">${sign}${tx.value ?? "0"} ${asset}</span>
        <span class="home-watch-change home-watch-change--${changeClass}">${formatTxAge(tx.timestamp, t3)}</span>
      </div>
    `;
      listEl.appendChild(row);
    }
  }
  function getSparklinePoints(balance, txs, address, asset) {
    return buildChartPoints(balance, txs, address, asset, "7d");
  }
  var PLP_LOGO_URL = "https://prevedere.platarium.com/logo/PlatariumWalletCLI.png";
  function assetFullName(symbol) {
    const s = String(symbol || "PLP").trim();
    if (s === "PLP") return "Platarium";
    if (s.startsWith("Token:")) return s.slice(6);
    return s;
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
  function escapeHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function formatAssetBalance(value) {
    return formatUplpAsPlp(value, 8);
  }
  function renderAssetsList(listEl, assets, t3) {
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
      btn.dataset.asset = asset.symbol;
      const unit = asset.symbol === "PLP" ? "PLP" : asset.symbol.replace(/^Token:/i, "");
      btn.innerHTML = `
      <span class="assets-list-icon" aria-hidden="true">
        <img src="${asset.logo}" alt="" width="24" height="24" />
      </span>
      <span class="assets-list-main">
        <span class="assets-list-name">${escapeHtml(asset.name)}</span>
      </span>
      <span class="assets-list-balance">
        <span class="assets-list-amount mono">${formatAssetBalance(asset.balance)}</span>
        <span class="assets-list-unit">${escapeHtml(unit)}</span>
      </span>
    `;
      listEl.appendChild(btn);
    }
  }
  function sortAllTransactions(txs) {
    return [...txs].sort((a, b) => tsMs2(b) - tsMs2(a));
  }
  function formatTxAssetUnit(symbol) {
    const s = String(symbol || "PLP").trim();
    if (s === "PLP") return "PLP";
    if (s.startsWith("Token:")) return s.slice(6);
    return s;
  }
  function renderActivityList(listEl, address, txs, t3, locale) {
    if (!listEl) return;
    const rows = sortAllTransactions(txs);
    if (!rows.length) {
      listEl.innerHTML = `<p class="home-watch-empty">${t3("home.noActivity")}</p>`;
      return;
    }
    listEl.innerHTML = "";
    for (const tx of rows) {
      const dir = txDirection(address, tx);
      const asset = txAssetSymbol(tx);
      const unit = formatTxAssetUnit(asset);
      const sign = dir === "in" ? "+" : dir === "out" ? "\u2212" : "";
      const dirLabel = dir === "in" ? t3("asset.received") : dir === "out" ? t3("asset.sent") : t3("asset.self");
      const dirClass = dir === "in" ? "activity-tx-dir--in" : dir === "out" ? "activity-tx-dir--out" : "activity-tx-dir--self";
      const amount = formatUplpAsPlp(tx.value ?? "0", 8);
      const row = document.createElement("div");
      row.className = "activity-tx-row";
      row.innerHTML = `
      <div class="activity-tx-main">
        <span class="activity-tx-dir ${dirClass}">${escapeHtml(dirLabel)}</span>
        <span class="activity-tx-amount mono">${sign}${escapeHtml(amount)} ${escapeHtml(unit)}</span>
      </div>
      <time class="activity-tx-time" datetime="${tsMs2(tx) ? new Date(tsMs2(tx)).toISOString() : ""}">${escapeHtml(formatTxDateTime(tx.timestamp, locale))}</time>
    `;
      listEl.appendChild(row);
    }
  }

  // src/popup/account-picker.js
  var $ = () => null;
  var t2 = (k) => k;
  var api = async () => {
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
    $ = deps.$;
    t2 = deps.t;
    api = deps.api;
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
    $("account-picker-backdrop")?.addEventListener("click", closeAccountPicker);
    $("btn-picker-create")?.addEventListener("click", () => {
      void preparePickerCreateForm();
      showAccountPickerView("create");
    });
    $("btn-picker-import")?.addEventListener("click", () => {
      ensurePickerMnemonicInputs();
      showAccountPickerView("import");
    });
    document.querySelectorAll("[data-picker-back]").forEach((btn) => {
      btn.addEventListener("click", () => showAccountPickerView("list"));
    });
    $("btn-picker-submit-create")?.addEventListener("click", () => void submitPickerCreate());
    $("btn-picker-submit-import")?.addEventListener("click", () => void submitPickerImport());
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !$("account-picker-overlay")?.classList.contains("hidden")) {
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
    $("account-picker-list-view")?.classList.toggle("hidden", view !== "list");
    $("account-picker-create-view")?.classList.toggle("hidden", view !== "create");
    $("account-picker-import-view")?.classList.toggle("hidden", view !== "import");
    if (view === "create") {
      const err = $("picker-create-err");
      if (err) err.textContent = "";
    }
    if (view === "import") {
      const err = $("picker-restore-err");
      if (err) err.textContent = "";
    }
  }
  function clearPickerSwitchUi() {
    pickerSwitching = false;
    setPickerSwitchStatus("");
    setPickerBusy(false);
    const list = $("account-picker-list");
    if (!list) return;
    for (const btn of list.querySelectorAll(".account-picker-item")) {
      btn.disabled = false;
      btn.classList.remove("account-picker-item--switching", "account-picker-item--success");
    }
  }
  function setPickerSwitchStatus(text, { success = false } = {}) {
    const el = $("account-picker-switch-status");
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("account-picker-switch-status--success", Boolean(text) && success);
  }
  function setPickerBusy(busy) {
    $("btn-picker-create")?.toggleAttribute("disabled", busy);
    $("btn-picker-import")?.toggleAttribute("disabled", busy);
    const backdrop = $("account-picker-backdrop");
    if (backdrop) backdrop.disabled = busy;
  }
  function markPickerSelection(id, { switching = false, success = false } = {}) {
    const list = $("account-picker-list");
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
    const nameInput = $("picker-new-name");
    if (nameInput) nameInput.value = await suggestNextAccountName();
    const seedInput = $("picker-new-seed");
    if (!seedInput) return;
    try {
      await ensureUnlocked();
      const wallets = await api({ method: "listWallets" });
      if (!wallets.length) {
        seedInput.value = "0";
        return;
      }
      const sourceWalletId = await getSelectedId() || wallets[0].id;
      const r = await api({ method: "getNextSeedIndex", params: { sourceWalletId } });
      seedInput.value = String(r.seedIndex);
    } catch {
      const wallets = await api({ method: "listWallets" }).catch(() => []);
      seedInput.value = String(wallets.length);
    }
  }
  async function openAccountPicker() {
    const overlay = $("account-picker-overlay");
    if (!overlay) return;
    clearPickerSwitchUi();
    showAccountPickerView("list");
    await renderAccountPickerList();
    overlay.classList.remove("hidden");
    document.body.classList.add("account-picker-open");
  }
  function closeAccountPicker() {
    $("account-picker-overlay")?.classList.add("hidden");
    document.body.classList.remove("account-picker-open");
    clearPickerSwitchUi();
    showAccountPickerView("list");
  }
  async function renderAccountPickerList() {
    const list = $("account-picker-list");
    if (!list) return;
    pickerWallets = await api({ method: "listWallets" });
    const selectedId = await getSelectedId() || $("wallet-select")?.value;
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
        <span class="account-picker-item-name">${escapeHtml2(w.name)}</span>
        <span class="account-picker-item-addr mono">${escapeHtml2(shortAddress(w.address))}</span>
      </span>
      <span class="account-picker-item-check" aria-hidden="true">${isActive ? "\u2713" : ""}</span>
    `;
      btn.addEventListener("click", () => void selectPickerAccount(w.id));
      li.appendChild(btn);
      list.appendChild(li);
    }
  }
  function escapeHtml2(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function selectPickerAccount(id) {
    if (pickerSwitching) return;
    const currentId = $("wallet-select")?.value || await getSelectedId();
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
    const sel = $("wallet-select");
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
    const errEl = $("picker-create-err");
    if (errEl) errEl.textContent = "";
    try {
      await ensureUnlocked();
      const name = $("picker-new-name")?.value?.trim() || t2("accounts.defaultName");
      const wallets = await api({ method: "listWallets" });
      const sourceWalletId = await getSelectedId() || wallets[0]?.id;
      const seedIndex = Number($("picker-new-seed")?.value);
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
        await saveCreateBackup(r.wallet);
      }
      await setSelectedId(r.wallet.id);
      const sel = $("wallet-select");
      if (sel) sel.value = r.wallet.id;
      $("picker-new-name").value = "";
      await refreshWallets();
      await refreshHomePage();
      await onAccountChanged();
      closeAccountPicker();
    } catch (e) {
      if (errEl) errEl.textContent = e.message || String(e);
    }
  }
  async function submitPickerImport() {
    const errEl = $("picker-restore-err");
    if (errEl) errEl.textContent = "";
    try {
      await ensureUnlocked();
      const r = await api({
        method: "restoreWallet",
        params: {
          name: $("picker-rest-name")?.value?.trim() || t2("accounts.importedName"),
          mnemonic: readMnemonicFromWordInputs("picker-rest-mnemonic-a", "picker-rest-mnemonic-b"),
          alphanumeric: $("picker-rest-alpha")?.value?.trim() || "",
          seedIndex: Number($("picker-rest-seed")?.value) || 0
        }
      });
      await setSelectedId(r.wallet.id);
      const sel = $("wallet-select");
      if (sel) sel.value = r.wallet.id;
      clearMnemonicWordInputs("picker-rest-mnemonic-a", "picker-rest-mnemonic-b");
      $("picker-rest-alpha").value = "";
      $("picker-rest-name").value = "";
      await refreshWallets();
      await refreshHomePage();
      await onAccountChanged();
      closeAccountPicker();
    } catch (e) {
      if (errEl) errEl.textContent = e.message || String(e);
    }
  }
  async function suggestNextAccountName() {
    const wallets = await api({ method: "listWallets" });
    const used = new Set(wallets.map((w) => w.name));
    let i = wallets.length + 1;
    let candidate = `Account ${i}`;
    while (used.has(candidate)) {
      i += 1;
      candidate = `Account ${i}`;
    }
    return candidate;
  }

  // src/popup/popup.js
  function api2(payload) {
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
  var ZERO_BALANCE2 = "0";
  async function fetchAddressProfile(address) {
    const [balRes, txRes] = await Promise.all([
      api2({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(address)}` }
      }).catch(() => null),
      api2({
        method: "rpc",
        params: { path: `/pg-alltx/${encodeURIComponent(address)}` }
      }).catch(() => null)
    ]);
    const balanceRaw = balRes && typeof balRes === "object" && balRes !== null && "balance" in balRes ? balRes.balance : balRes;
    const balance = parseBalanceValue(balanceRaw);
    const txArr = Array.isArray(txRes) ? txRes : txRes?.transactions;
    const transactions = Array.isArray(txArr) ? txArr : [];
    return { address, balance, transactions };
  }
  async function fetchAccountQuery(address) {
    const balRes = await api2({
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
  async function syncSendAccountState(address) {
    const nonceEl = $2("tx-nonce");
    const feeEl = $2("send-fee-available");
    if (!address) return { nonce: 0, feeSpendable: 0 };
    try {
      const { nonce, feeSpendable } = await fetchAccountQuery(address);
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
  var SELECT_KEY = "selectedWalletId";
  var ONBOARDING_OPENED_KEY = "platarium_onboarding_tab_opened_v1";
  var CREATE_BACKUP_SESSION_KEY = "platarium_popup_create_backup_v1";
  var MEMO_WRITE_PREFIX = "memo:";
  function assetSupportsMemoTag(asset) {
    const a = String(asset || "PLP").trim();
    return a === "PLP" || a.startsWith("Token:");
  }
  function memoToWrites(memo) {
    const m = String(memo || "").trim();
    if (!m) return [];
    return [`${MEMO_WRITE_PREFIX}${m}`];
  }
  function extractMemoFromWrites(writes) {
    const list = Array.isArray(writes) ? writes : [];
    for (const entry of list) {
      const s = String(entry);
      if (s.toLowerCase().startsWith(MEMO_WRITE_PREFIX)) {
        return s.slice(MEMO_WRITE_PREFIX.length);
      }
    }
    return null;
  }
  function updateMemoFieldVisibility() {
    const wrap = $2("tx-memo-wrap");
    if (!wrap) return;
    wrap.classList.toggle("hidden", !assetSupportsMemoTag($2("tx-asset")?.value));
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
    const panel = $2("send-tx-details");
    if (!panel) return;
    const set = (id, text) => {
      const el = $2(id);
      if (el) el.textContent = text ?? "-";
    };
    set("send-tx-from", signed.from);
    set("send-tx-to", signed.to);
    set(
      "send-tx-amount",
      signed.amount != null ? `${formatUplpAsPlp(signed.amount, 8)} PLP (${signed.amount} \u03BCPLP)` : "-"
    );
    set("send-tx-asset", signed.asset);
    set("send-tx-fee", signed.fee_uplp != null ? `${signed.fee_uplp} \u03BCPLP` : "-");
    set("send-tx-nonce", String(signed.nonce ?? "-"));
    set("send-tx-hash", signed.hash);
    set("send-tx-status", formatTxStatus(response));
    const memo = extractMemoFromWrites(signed.writes);
    const memoRow = $2("send-tx-memo-row");
    const memoCopied = $2("send-tx-memo-copied");
    if (memo && memoRow) {
      memoRow.classList.remove("hidden");
      set("send-tx-memo-value", memo);
    } else if (memoRow) {
      memoRow.classList.add("hidden");
    }
    memoCopied?.classList.add("hidden");
    const raw = $2("send-out");
    if (raw) raw.textContent = JSON.stringify({ signed, response }, null, 2);
    panel.classList.remove("hidden");
  }
  async function copyMemoTag() {
    const text = $2("send-tx-memo-value")?.textContent?.trim();
    if (!text) return;
    const toast = $2("send-tx-memo-copied");
    const btn = $2("btn-copy-memo");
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
  function escapeHtml3(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function renderMnemonicWordLists(mnemonic, listAId, listBId) {
    const words = String(mnemonic).trim().split(/\s+/).filter(Boolean);
    const listA = $2(listAId);
    const listB = $2(listBId);
    if (!listA || !listB) return;
    listA.innerHTML = "";
    listB.innerHTML = "";
    const first = words.slice(0, 12);
    const second = words.slice(12, 24);
    for (let i = 0; i < first.length; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="mnemonic-index">${i + 1}</span><span class="mnemonic-word">${escapeHtml3(first[i])}</span>`;
      listA.appendChild(li);
    }
    for (let i = 0; i < second.length; i++) {
      const li = document.createElement("li");
      li.innerHTML = `<span class="mnemonic-index">${i + 13}</span><span class="mnemonic-word">${escapeHtml3(second[i])}</span>`;
      listB.appendChild(li);
    }
  }
  async function saveCreateBackup2(wallet) {
    if (!wallet?.mnemonic) return;
    await chrome.storage.session.set({
      [CREATE_BACKUP_SESSION_KEY]: {
        name: wallet.name,
        address: wallet.address,
        mnemonic: wallet.mnemonic,
        alphanumeric: wallet.alphanumeric,
        createdAt: Date.now()
      }
    });
  }
  async function loadCreateBackup() {
    const { [CREATE_BACKUP_SESSION_KEY]: data } = await chrome.storage.session.get(
      CREATE_BACKUP_SESSION_KEY
    );
    return data && typeof data === "object" && data.mnemonic ? data : null;
  }
  async function clearCreateBackup() {
    await chrome.storage.session.remove(CREATE_BACKUP_SESSION_KEY);
    renderCreateBackupPanel(null);
  }
  function renderCreateBackupPanel(data) {
    const empty = $2("create-backup-empty");
    const content = $2("create-backup-content");
    if (!data?.mnemonic) {
      empty?.classList.remove("hidden");
      content?.classList.add("hidden");
      $2("create-backup-mnemonic-a").innerHTML = "";
      $2("create-backup-mnemonic-b").innerHTML = "";
      const alpha2 = $2("create-backup-alpha");
      if (alpha2) alpha2.textContent = "";
      const addr2 = $2("create-backup-address");
      if (addr2) addr2.textContent = "";
      return;
    }
    empty?.classList.add("hidden");
    content?.classList.remove("hidden");
    renderMnemonicWordLists(
      data.mnemonic,
      "create-backup-mnemonic-a",
      "create-backup-mnemonic-b"
    );
    const alpha = $2("create-backup-alpha");
    if (alpha) alpha.textContent = data.alphanumeric || "";
    const addr = $2("create-backup-address");
    if (addr) addr.textContent = data.address || "";
  }
  async function refreshCreateBackupPanel() {
    renderCreateBackupPanel(await loadCreateBackup());
  }
  var revealedWalletSecrets = null;
  function hideSeedReveal() {
    revealedWalletSecrets = null;
    $2("seed-reveal-content")?.classList.add("hidden");
    $2("seed-reveal-gate")?.classList.remove("hidden");
    $2("seed-reveal-pass").value = "";
    $2("seed-reveal-err").textContent = "";
    $2("seed-reveal-copied")?.classList.add("hidden");
    $2("seed-reveal-mnemonic-a").innerHTML = "";
    $2("seed-reveal-mnemonic-b").innerHTML = "";
    const alpha = $2("seed-reveal-alpha");
    if (alpha) alpha.textContent = "";
    const btn = $2("btn-reveal-seed");
    if (btn) {
      btn.disabled = false;
      btn.textContent = t("settings.showSeed");
    }
  }
  async function refreshSeedRevealGate() {
    const hint = $2("seed-reveal-hint");
    const passField = $2("seed-reveal-pass");
    const passLabel = $2("seed-reveal-pass-label");
    if (!hint) return;
    let unlocked = false;
    try {
      const r = await api2({ method: "isUnlocked" });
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
    const toast = $2("seed-reveal-copied");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 2500);
  }
  async function copySeedRevealText(text, successMessage) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showSeedCopyToast(successMessage);
    } catch {
      showSeedCopyToast(t("settings.copyFailed"));
    }
  }
  async function revealSeedPhrase() {
    const errEl = $2("seed-reveal-err");
    const btn = $2("btn-reveal-seed");
    if (errEl) errEl.textContent = "";
    const wid = $2("wallet-select").value;
    if (!wid) {
      if (errEl) errEl.textContent = t("settings.selectAccount");
      return;
    }
    const password = $2("seed-reveal-pass")?.value || "";
    const prevBtnText = btn?.textContent || t("settings.showSeed");
    try {
      if (btn) {
        btn.disabled = true;
        btn.textContent = t("settings.seedRevealLoading");
      }
      if (password) {
        await api2({ method: "unlock", params: { password } });
        await rememberUnlockPassword(password);
        $2("seed-reveal-pass").value = "";
      } else {
        await ensureUnlocked2();
      }
      const secrets = await api2({
        method: "getWalletSecrets",
        params: { walletId: wid }
      });
      revealedWalletSecrets = {
        mnemonic: String(secrets.mnemonic || "").trim(),
        alphanumeric: String(secrets.alphanumeric || "").trim()
      };
      renderMnemonicWordLists(
        revealedWalletSecrets.mnemonic,
        "seed-reveal-mnemonic-a",
        "seed-reveal-mnemonic-b"
      );
      const alphaEl = $2("seed-reveal-alpha");
      if (alphaEl) alphaEl.textContent = revealedWalletSecrets.alphanumeric;
      $2("seed-reveal-gate")?.classList.add("hidden");
      $2("seed-reveal-content")?.classList.remove("hidden");
      $2("seed-reveal-copied")?.classList.add("hidden");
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
    const list = await api2({ method: "listWallets" }).catch(() => []);
    if (list.length > 0) {
      await api2({ method: "openWalletPanel", params: {} });
      return;
    }
    const url = onboardingPageUrl(hash);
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
        await api2({ method: "openOnboarding", params: { hash } });
      } catch {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    }
  }
  var PANEL_IDS = [
    "panel-setup-required",
    "panel-unlock",
    "panel-main"
  ];
  function showPanel(id) {
    for (const panelId of PANEL_IDS) {
      const el = $2(panelId);
      if (el) el.classList.toggle("hidden", panelId !== id);
    }
  }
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
  var cachedUnlockPassword = null;
  async function rememberUnlockPassword(password) {
    if (password) cachedUnlockPassword = password;
  }
  async function ensureUnlocked2() {
    const r = await api2({ method: "isUnlocked" });
    if (r.unlocked) return;
    if (cachedUnlockPassword) {
      try {
        await api2({ method: "unlock", params: { password: cachedUnlockPassword } });
        const again = await api2({ method: "isUnlocked" });
        if (again.unlocked) return;
      } catch {
        cachedUnlockPassword = null;
      }
    }
    closeAccountPicker();
    await refreshUnlockState();
    throw new Error(t("settings.walletLocked"));
  }
  var layoutKey = randomLayoutSeed();
  var pinBusy = false;
  var pinAttemptGen = 0;
  function $2(id) {
    return document.getElementById(id);
  }
  function setUnlockFeedback(kind, text) {
    const el = $2("unlock-feedback");
    el.textContent = text;
    el.className = "unlock-feedback";
    if (kind === "warn") el.classList.add("unlock-feedback--warn");
    else if (kind === "err") el.classList.add("unlock-feedback--err");
  }
  function updatePinDots() {
    const el = $2("pin-dots");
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
    const mount = $2("pin-keypad");
    if (!mount) return;
    mount.querySelectorAll(".pin-key").forEach((btn) => {
      btn.disabled = busy;
    });
  }
  function renderPinKeypad() {
    const mount = $2("pin-keypad");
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
    back.textContent = t("pin.delete");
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
      const pwd = pinValue;
      await api2({ method: "unlock", params: { password: pwd } });
      await rememberUnlockPassword(pwd);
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
    const overlay = $2("site-auth-overlay");
    const originEl = $2("site-auth-origin");
    if (!overlay || !originEl) return;
    const p = await readSiteAuthPrompt();
    if (!p?.id) {
      overlay.classList.add("hidden");
      return;
    }
    try {
      const r = await api2({ method: "isUnlocked" });
      if (!r.unlocked) {
        overlay.classList.add("hidden");
        return;
      }
      const list = await api2({ method: "listWallets" });
      if (list.length > 0 && $2("panel-main")?.classList.contains("hidden")) {
        showPanel("panel-main");
      }
      originEl.textContent = String(p.origin || p.hostname || "");
      overlay.classList.remove("hidden");
    } catch {
      overlay.classList.add("hidden");
    }
  }
  async function updateUnlockSubtitle() {
    const sub = $2("unlock-subtitle");
    if (!sub) return;
    const pending = await readSiteAuthPrompt();
    let pendingHint = "";
    if (pending?.origin) {
      pendingHint = t("unlock.pendingSite", {
        site: pending.hostname || pending.origin
      });
    }
    sub.textContent = pendingHint + t("unlock.enterPin");
  }
  async function refreshLockoutBanner() {
    if ($2("panel-unlock").classList.contains("hidden")) return;
    const rem = await pinLockoutRemainingMs();
    if (rem > 0) {
      const sec = Math.ceil(rem / 1e3);
      setUnlockFeedback(
        "warn",
        `Try again in ${Math.floor(sec / 60)} min ${sec % 60} sec`
      );
    } else {
      const el = $2("unlock-feedback");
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
  async function getSelectedId2() {
    const { [SELECT_KEY]: id } = await chrome.storage.local.get(SELECT_KEY);
    return id || null;
  }
  async function setSelectedId2(id) {
    await chrome.storage.local.set({ [SELECT_KEY]: id });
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
    const rpc = $2("rpc-url").value.trim();
    $2("network-label").textContent = rpc ? shortHost(rpc) : t("wallet.network");
  }
  async function refreshHeroBalance() {
    await refreshHomePage2();
  }
  function formatBalanceDisplay(raw) {
    const plp = formatUplpAsPlp(parseBalanceValue(raw), 8);
    return plp === "0" || plp ? plp : ZERO_BALANCE2;
  }
  function showSetupRequired() {
    showPanel("panel-setup-required");
    const hint = $2("onboarding-url-hint");
    if (hint) {
      hint.textContent = `${chrome.runtime.getURL("home.html")}#/onboarding`;
    }
  }
  async function refreshUnlockState() {
    try {
      const r = await api2({ method: "isUnlocked" });
      const list = await api2({ method: "listWallets" });
      const hasWallets = list.length > 0;
      if (!hasWallets) {
        showSetupRequired();
        await maybeShowSiteAuthOverlay();
        return;
      }
      if (r.unlocked) {
        showPanel("panel-main");
        await loadRpcField();
        updateNetworkPill();
        await refreshWallets2();
        await refreshHeroBalance();
      } else {
        hideSeedReveal();
        showPanel("panel-unlock");
        initPinGate();
      }
      await maybeShowSiteAuthOverlay();
    } catch (e) {
      console.error("Platarium: refreshUnlockState failed", e);
      hideSeedReveal();
      showPanel("panel-unlock");
      initPinGate();
    }
  }
  async function loadRpcField() {
    const s = await api2({ method: "getSettings" });
    $2("rpc-url").value = s.rpcBaseUrl || "";
  }
  async function refreshWallets2() {
    const list = await api2({ method: "listWallets" });
    const sel = $2("wallet-select");
    sel.innerHTML = "";
    let cur = await getSelectedId2();
    if (cur && !list.some((w2) => w2.id === cur)) cur = null;
    for (const w2 of list) {
      const o = document.createElement("option");
      o.value = w2.id;
      o.textContent = `${w2.name}`;
      if (w2.id === cur) o.selected = true;
      sel.appendChild(o);
    }
    if (list.length && !sel.value) {
      await setSelectedId2(list[0].id);
      sel.value = list[0].id;
    }
    const wid = sel.value;
    const w = list.find((x) => x.id === wid);
    updateHomeProfile2(w);
  }
  function updateHomeProfile2(wallet) {
    const avatar = $2("home-avatar");
    const nameEl = $2("home-account-name");
    const addrShort = $2("home-addr-short");
    if (avatar) avatar.textContent = initialsFromName(wallet?.name);
    if (nameEl) nameEl.textContent = wallet?.name || t("wallet.noAccountSelected");
    if (addrShort) {
      addrShort.textContent = wallet?.address ? shortAddress(wallet.address) : "-";
    }
  }
  function renderHomePage(data, walletName) {
    homePageData = data;
    const balText = formatBalanceDisplay(data.balance);
    $2("balance-display").textContent = balText;
    const mir = $2("dash-asset-native-bal");
    if (mir) mir.textContent = balText;
    const change = compute24hChange(data.balance, data.transactions, data.address, "PLP");
    const changeEl = $2("home-balance-change");
    if (changeEl) {
      changeEl.classList.toggle("home-change-pill--down", !change.positive);
      const sign = change.positive ? "+" : "\u2212";
      changeEl.textContent = `${sign}${change.label}% ${t("home.last24h")}`;
    }
    const plpChange = $2("home-plp-change");
    if (plpChange) {
      const sign = change.positive ? "+" : "\u2212";
      plpChange.textContent = `${sign}${change.label}%`;
      plpChange.classList.toggle("home-asset-change--up", change.positive);
      plpChange.classList.toggle("home-asset-change--down", !change.positive);
    }
    renderSparkline($2("home-spark-plp"), getSparklinePoints(data.balance, data.transactions, data.address, "PLP"));
    renderHomeActivity($2("home-activity-list"), data.address, data.transactions, "PLP", t);
    updateHomeProfile2({ name: walletName, address: data.address });
    if (currentView === "assets") {
      const assets = collectWalletAssets(data.address, data.balance, data.transactions);
      renderAssetsList($2("assets-list"), assets, t);
    }
    if (currentView === "activity") {
      renderActivityList($2("activity-tx-list"), data.address, data.transactions, t, getLocale());
    }
  }
  async function refreshHomePage2() {
    const wid = $2("wallet-select").value;
    const wallets = await api2({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      renderHomePage({ address: "", balance: ZERO_BALANCE2, transactions: [] }, "");
      return;
    }
    try {
      const profile = await fetchAddressProfile(w.address);
      renderHomePage(profile, w.name);
    } catch {
      renderHomePage({ address: w.address, balance: ZERO_BALANCE2, transactions: [] }, w.name);
    }
  }
  var SETTINGS_STEPS = ["list", "security", "language", "appearance", "accounts", "network"];
  var settingsStep = "list";
  var selectedAsset = null;
  var currentView = "wallet";
  var NAV_TRANSITION_MS = 440;
  var slideTransitioning = false;
  var slideTransitionTimer = null;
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
    if (slideTransitionTimer !== null) {
      clearTimeout(slideTransitionTimer);
      slideTransitionTimer = null;
    }
    cleanupSlideTransitionClasses();
    slideTransitioning = false;
  }
  function resetReceivePanelState() {
    receivePanelOpen = false;
    $2("asset-hero-slider")?.classList.remove("asset-hero-slider--receive");
    $2("asset-page-follow")?.classList.remove("asset-page-follow--receive");
    $2("btn-asset-receive")?.classList.remove("home-quick-btn--active");
    $2("btn-asset-receive")?.setAttribute("aria-pressed", "false");
  }
  function resetAssetFlowState() {
    resetReceivePanelState();
    $2("send-err").textContent = "";
    resetSendFlowVisual();
    $2("tab-send")?.classList.add("hidden");
  }
  function primeAssetFlowShell(view, { forInnerTransition = false } = {}) {
    if (!isAssetFlowView(view)) return;
    const flow = assetSendFlowEl();
    const assetPanel = $2("tab-asset");
    const sendPanel = $2("tab-send");
    if (!flow || !assetPanel || !sendPanel) return;
    flow.classList.remove("hidden");
    resetSendFlowVisual();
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
  var VIEW_RANK = {
    wallet: 0,
    activity: 0,
    assets: 1,
    settings: 1,
    asset: 2,
    receive: 2,
    send: 3
  };
  var SETTINGS_STEP_RANK = {
    list: 0,
    security: 1,
    language: 1,
    appearance: 1,
    accounts: 1,
    network: 1
  };
  function assetSendFlowEl() {
    return $2("asset-send-flow");
  }
  function resetSendFlowVisual() {
    assetSendFlowEl()?.classList.remove("asset-send-flow--send");
  }
  function getNavIndex(view) {
    if (view === "assets") return 1;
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
    const fromTrigger = getSlideDirectionFromTrigger(triggerEl);
    if (fromTrigger) return fromTrigger;
    const fromNav = getNavIndex(fromView);
    const toNav = getNavIndex(toView);
    if (fromNav !== toNav) return toNav > fromNav ? "right" : "left";
    const fromRank = VIEW_RANK[fromView] ?? 0;
    const toRank = VIEW_RANK[toView] ?? 0;
    if (fromRank !== toRank) return toRank > fromRank ? "right" : "left";
    return null;
  }
  function getSettingsSlideDirection(prevStep, nextStep, triggerEl) {
    const fromTrigger = getSlideDirectionFromTrigger(triggerEl);
    if (fromTrigger) return fromTrigger;
    const fromRank = SETTINGS_STEP_RANK[prevStep] ?? 0;
    const toRank = SETTINGS_STEP_RANK[nextStep] ?? 0;
    if (fromRank === toRank) return null;
    return toRank > fromRank ? "right" : "left";
  }
  function isAssetFlowView(view) {
    return view === "asset" || view === "send";
  }
  function resolveViewPanelEl(view) {
    switch (view) {
      case "send":
        return $2("tab-send");
      case "asset":
        return $2("tab-asset");
      case "activity":
        return $2("tab-activity");
      case "assets":
        return $2("tab-assets");
      case "settings":
        return $2("tab-settings");
      default:
        return $2("tab-wallet");
    }
  }
  function resolveOuterPanelEl(view) {
    return isAssetFlowView(view) ? $2("asset-send-flow") : resolveViewPanelEl(view);
  }
  function settingsScreenEl(step) {
    return $2(`settings-screen-${step}`);
  }
  function applyViewMeta(view) {
    currentView = view;
    $2("panel-main")?.classList.toggle(
      "panel-main--home",
      view === "wallet" || view === "assets" || view === "activity" || view === "asset" || view === "send" || view === "settings"
    );
    if (view !== "settings" && settingsStep !== "list") {
      if (settingsStep === "security") hideSeedReveal();
      settingsStep = "list";
      $2("settings-screen-list")?.classList.remove("hidden");
      for (const id of ["security", "language", "appearance", "accounts", "network"]) {
        $2(`settings-screen-${id}`)?.classList.add("hidden");
      }
    }
    const navTab = view === "send" || view === "asset" || view === "activity" ? "wallet" : view;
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
    hideAllMainPanels();
    if (isAssetFlowView(view)) {
      showAssetSendFlow(view);
    } else if (view === "activity") {
      $2("tab-activity")?.classList.remove("hidden");
    } else {
      resetSendFlowVisual();
      $2(`tab-${view}`)?.classList.remove("hidden");
    }
    document.querySelector(".scroll-region")?.scrollTo({ top: 0, behavior: "instant" });
  }
  function runSlideTransition(containerEl, outgoingEl, incomingEl, direction, onComplete) {
    if (!containerEl || !outgoingEl || !incomingEl || !direction) {
      onComplete?.();
      return;
    }
    if (slideTransitioning) {
      cancelSlideTransition();
    }
    slideTransitioning = true;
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
    slideTransitionTimer = window.setTimeout(() => {
      slideTransitionTimer = null;
      outgoingEl.classList.remove("slide-panel--outgoing");
      incomingEl.classList.remove("slide-panel--incoming");
      containerEl.classList.remove(
        "slide-transition",
        "slide-transition--left",
        "slide-transition--right",
        "slide-transition--active"
      );
      slideTransitioning = false;
      onComplete?.();
    }, NAV_TRANSITION_MS);
  }
  function showAssetSendFlow(view) {
    const flow = assetSendFlowEl();
    const assetPanel = $2("tab-asset");
    const sendPanel = $2("tab-send");
    if (!flow || !assetPanel || !sendPanel) return;
    flow.classList.remove("hidden");
    resetSendFlowVisual();
    if (view === "send") {
      assetPanel.classList.add("hidden");
      sendPanel.classList.remove("hidden");
      return;
    }
    sendPanel.classList.add("hidden");
    assetPanel.classList.remove("hidden");
  }
  var chartRange = "7d";
  var receivePanelOpen = false;
  var assetPageData = null;
  var homePageData = null;
  function showSettingsStep(step, { trigger = null } = {}) {
    if (!SETTINGS_STEPS.includes(step)) step = "list";
    const prev = settingsStep;
    if (prev === step) return;
    const outgoing = settingsScreenEl(prev);
    const incoming = settingsScreenEl(step);
    const container = document.querySelector(".preferences-slide-stage");
    const direction = getSettingsSlideDirection(prev, step, trigger);
    const finish = () => {
      settingsStep = step;
      $2("settings-screen-list")?.classList.toggle("hidden", step !== "list");
      for (const id of ["security", "language", "appearance", "accounts", "network"]) {
        $2(`settings-screen-${id}`)?.classList.toggle("hidden", step !== id);
      }
      if (prev === "security" && step !== "security") hideSeedReveal();
      if (step === "security") void refreshSeedRevealGate();
      if (step !== "language") setLocaleDropdownOpen(false);
      if (step === "accounts") void prepareSettingsCreateForm();
      document.querySelector(".scroll-region")?.scrollTo({ top: 0, behavior: "instant" });
    };
    if (direction && outgoing && incoming && container) {
      runSlideTransition(container, outgoing, incoming, direction, finish);
      return;
    }
    finish();
  }
  function initSettingsNavigation() {
    document.querySelectorAll("[data-settings-step]").forEach((btn) => {
      btn.addEventListener("click", () => showSettingsStep(btn.dataset.settingsStep, { trigger: btn }));
    });
    document.querySelectorAll("[data-settings-back]").forEach((btn) => {
      btn.addEventListener("click", () => showSettingsStep("list", { trigger: btn }));
    });
  }
  function selectAsset(asset) {
    selectedAsset = asset || null;
    document.querySelectorAll(".home-asset-card, .asset-row-btn").forEach((btn) => {
      const isSelected = !!asset && btn.dataset.asset === asset;
      btn.classList.toggle("asset-row--selected", isSelected);
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
  }
  function setChartRange(range) {
    chartRange = range;
    document.querySelectorAll(".chart-range-btn").forEach((btn) => {
      const active = btn.dataset.range === range;
      btn.classList.toggle("active", active);
      if (btn.classList.contains("home-asset-tab")) {
        btn.setAttribute("aria-selected", active ? "true" : "false");
      }
    });
    if (assetPageData && selectedAsset) {
      renderAssetChart(assetPageData);
    }
  }
  function renderAssetChart(data) {
    const svg = $2("asset-chart-svg");
    if (!svg || !data || !selectedAsset) return;
    const points = buildChartPoints(
      data.balance,
      data.transactions,
      data.address,
      selectedAsset,
      chartRange,
      getLocale()
    );
    renderBalanceChart(svg, points, {
      asset: selectedAsset,
      tooltipEl: $2("asset-chart-tooltip"),
      hitsEl: $2("asset-chart-hits")
    });
  }
  function renderAssetTransactions(data) {
    const list = $2("asset-tx-list");
    const countEl = $2("asset-tx-count");
    if (!list || !data || !selectedAsset) return;
    const rows = filterAssetTransactions(data.transactions, selectedAsset);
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
        <span class="home-watch-price">${sign}${tx.value ?? ZERO_BALANCE2} ${selectedAsset}</span>
        <span class="home-watch-change home-watch-change--${changeClass}">${dir === "in" ? t("asset.received") : dir === "out" ? t("asset.sent") : t("asset.self")}</span>
      </div>
    `;
      list.appendChild(row);
    }
  }
  function renderAssetPage(data) {
    assetPageData = data;
    if (!selectedAsset) return;
    const balEl = $2("asset-page-balance");
    const symEl = $2("asset-page-symbol");
    const titleEl = $2("asset-page-title");
    if (symEl) symEl.textContent = selectedAsset;
    if (titleEl) titleEl.textContent = selectedAsset;
    if (balEl) balEl.textContent = formatBalanceDisplay(data.balance);
    const change = compute24hChange(data.balance, data.transactions, data.address, selectedAsset);
    const changeEl = $2("asset-page-change");
    if (changeEl) {
      changeEl.classList.toggle("home-change-pill--down", !change.positive);
      const sign = change.positive ? "+" : "\u2212";
      changeEl.textContent = `${sign}${change.label}% ${t("home.last24h")}`;
    }
    renderAssetChart(data);
    renderAssetTransactions(data);
    const addrEl = $2("asset-receive-address");
    if (addrEl) addrEl.textContent = data.address;
    if (receivePanelOpen) {
      renderReceiveQr($2("asset-receive-qr"), data.address);
    }
    requestAnimationFrame(() => {
      syncAssetHeroHeight({ animate: receivePanelOpen });
    });
  }
  function getActiveAssetHeroPanel() {
    const stage = $2("asset-hero-slider")?.querySelector(".asset-hero-stage");
    if (!stage) return null;
    return receivePanelOpen ? stage.querySelector(".asset-hero-panel--receive") : stage.querySelector(".asset-hero-panel--chart");
  }
  function syncAssetHeroHeight({ animate = true } = {}) {
    const slider = $2("asset-hero-slider");
    const panel = getActiveAssetHeroPanel();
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
    const slider = $2("asset-hero-slider");
    const follow = $2("asset-page-follow");
    const receiveBtn = $2("btn-asset-receive");
    if (open === receivePanelOpen) return;
    const direction = getSlideDirection(open ? "asset" : "receive", open ? "receive" : "asset", trigger) ?? "left";
    const finish = () => {
      receivePanelOpen = open;
      slider?.classList.toggle("asset-hero-slider--receive", open);
      follow?.classList.toggle("asset-page-follow--receive", open);
      receiveBtn?.classList.toggle("home-quick-btn--active", open);
      receiveBtn?.setAttribute("aria-pressed", open ? "true" : "false");
      if (open && assetPageData?.address) {
        renderReceiveQr($2("asset-receive-qr"), assetPageData.address);
      }
      $2("asset-receive-copied")?.classList.add("hidden");
      requestAnimationFrame(() => {
        syncAssetHeroHeight({ animate: true });
      });
    };
    if (stage && chartPanel && receivePanel && direction) {
      const outgoing = open ? chartPanel : receivePanel;
      const incoming = open ? receivePanel : chartPanel;
      runSlideTransition(stage, outgoing, incoming, direction, finish);
      return;
    }
    finish();
  }
  async function refreshAssetsPage() {
    const listEl = $2("assets-list");
    if (!listEl) return;
    let data = homePageData;
    if (!data?.address) {
      const wid = $2("wallet-select").value;
      const wallets = await api2({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (!w) {
        renderAssetsList(listEl, [], t);
        return;
      }
      try {
        data = await fetchAddressProfile(w.address);
        homePageData = data;
      } catch {
        data = { address: w.address, balance: ZERO_BALANCE2, transactions: [] };
      }
    }
    const assets = collectWalletAssets(data.address, data.balance, data.transactions);
    renderAssetsList(listEl, assets, t);
  }
  async function refreshActivityPage() {
    const listEl = $2("activity-tx-list");
    if (!listEl) return;
    let data = homePageData;
    if (!data?.address) {
      const wid = $2("wallet-select").value;
      const wallets = await api2({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (!w) {
        renderActivityList(listEl, "", [], t, getLocale());
        return;
      }
      try {
        data = await fetchAddressProfile(w.address);
        homePageData = data;
      } catch {
        data = { address: w.address, balance: ZERO_BALANCE2, transactions: [] };
      }
    }
    renderActivityList(listEl, data.address, data.transactions, t, getLocale());
  }
  async function openAssetsPage(trigger = null) {
    switchView("assets", { trigger });
    await refreshAssetsPage();
  }
  function closeAssetsPage(trigger = null) {
    switchView("wallet", { trigger: trigger ?? $2("btn-assets-back") });
  }
  async function openActivityPage(trigger = null) {
    switchView("activity", { trigger: trigger ?? $2("btn-home-see-activity") });
    await refreshActivityPage();
  }
  function closeActivityPage(trigger = null) {
    switchView("wallet", { trigger: trigger ?? $2("btn-activity-back") });
  }
  async function openAssetPage(asset, { openReceive = false, openSend = false, trigger = null } = {}) {
    selectAsset(asset);
    resetAssetFlowState();
    if (openSend) {
      const txAsset = $2("tx-asset");
      if (txAsset) txAsset.value = asset;
      const display = $2("send-asset-display");
      if (display) display.textContent = asset;
      updateMemoFieldVisibility();
      const wid2 = $2("wallet-select").value;
      const wallets2 = await api2({ method: "listWallets" });
      const w2 = wallets2.find((x) => x.id === wid2);
      if (w2) await syncSendAccountState(w2.address);
    }
    const targetView = openSend ? "send" : "asset";
    if (openReceive && homePageData?.address) {
      renderAssetPage(homePageData);
    } else {
      const balEl = $2("asset-page-balance");
      if (balEl) balEl.textContent = "\u2026";
      const txList = $2("asset-tx-list");
      if (txList) txList.innerHTML = `<p class="home-watch-empty">${t("asset.loading")}</p>`;
    }
    await switchViewSettled(targetView, { trigger });
    if (openReceive) {
      setReceivePanel(true, trigger);
    }
    const wid = $2("wallet-select").value;
    const wallets = await api2({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      renderAssetPage({ address: "", balance: ZERO_BALANCE2, transactions: [] });
      if (openReceive && !receivePanelOpen) setReceivePanel(true, trigger);
      return;
    }
    try {
      const profile = await fetchAddressProfile(w.address);
      renderAssetPage(profile);
      if (!openReceive) syncAssetHeroHeight({ animate: false });
      if (asset === "PLP") renderHomePage(profile, w.name);
    } catch {
      renderAssetPage({ address: w.address, balance: ZERO_BALANCE2, transactions: [] });
      if (!openReceive) syncAssetHeroHeight({ animate: false });
    }
  }
  function closeAssetPage(trigger = null) {
    selectAsset(null);
    resetAssetFlowState();
    assetPageData = null;
    $2("asset-hero-slider")?.style.removeProperty("height");
    switchView("wallet", { trigger: trigger ?? $2("btn-asset-back") });
    void refreshHomePage2();
  }
  function exitSendToWallet(trigger = null) {
    resetAssetFlowState();
    selectAsset(null);
    assetPageData = null;
    $2("asset-hero-slider")?.style.removeProperty("height");
    switchView("wallet", { trigger: trigger ?? document.querySelector('.nav-item[data-tab="wallet"]') });
    void refreshHomePage2();
  }
  async function openSendFlow(trigger = null) {
    if (!selectedAsset) return;
    if (receivePanelOpen) resetReceivePanelState();
    const txAsset = $2("tx-asset");
    if (txAsset) txAsset.value = selectedAsset;
    const display = $2("send-asset-display");
    if (display) display.textContent = selectedAsset;
    updateMemoFieldVisibility();
    const wid = $2("wallet-select").value;
    const wallets = await api2({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (w) await syncSendAccountState(w.address);
    switchView("send", { trigger: trigger ?? $2("btn-asset-send") });
  }
  function closeSendFlow(trigger = null) {
    exitSendToWallet(trigger);
  }
  function switchView(view, options = {}) {
    const { trigger = null, slideDirection: explicitDirection = null, onSettled = null } = options;
    if (!["wallet", "assets", "activity", "asset", "send", "settings"].includes(view)) view = "wallet";
    const prevView = currentView;
    const settle = () => {
      finalizePanelVisibility(view);
      onSettled?.();
    };
    if (prevView === view) {
      settle();
      return;
    }
    const slideDirection = explicitDirection ?? getSlideDirection(prevView, view, trigger);
    applyViewMeta(view);
    if (isAssetFlowView(prevView) && isAssetFlowView(view) && slideDirection) {
      primeAssetFlowShell(view, { forInnerTransition: true });
      const stage = document.querySelector(".asset-send-flow-stage");
      runSlideTransition(
        stage,
        resolveViewPanelEl(prevView),
        resolveViewPanelEl(view),
        slideDirection,
        settle
      );
      return;
    }
    if (isAssetFlowView(view)) {
      primeAssetFlowShell(view);
    }
    const outgoing = resolveOuterPanelEl(prevView);
    const incoming = resolveOuterPanelEl(view);
    if (slideDirection && outgoing && incoming && outgoing !== incoming) {
      runSlideTransition(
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
      switchView(view, { ...options, onSettled: resolve });
    });
  }
  function switchTab(tab, trigger = null) {
    const overlayView = currentView === "send" || currentView === "asset";
    const listView = currentView === "assets" || currentView === "activity";
    if (tab === "assets") {
      if (currentView === "assets") {
        void refreshAssetsPage();
        return;
      }
      if (overlayView) {
        resetAssetFlowState();
        selectAsset(null);
        assetPageData = null;
        $2("asset-hero-slider")?.style.removeProperty("height");
      }
      void openAssetsPage(trigger);
      return;
    }
    if (tab === "wallet" && (overlayView || listView)) {
      if (currentView === "send") {
        closeSendFlow(trigger);
      } else if (currentView === "asset") {
        closeAssetPage(trigger);
      } else if (currentView === "assets") {
        closeAssetsPage(trigger);
      } else {
        closeActivityPage(trigger);
      }
      return;
    }
    if (overlayView && tab !== "wallet") {
      resetAssetFlowState();
      selectAsset(null);
      assetPageData = null;
      $2("asset-hero-slider")?.style.removeProperty("height");
      switchView(tab, { trigger });
      return;
    }
    switchView(tab, { trigger });
    if (tab === "wallet") void refreshHomePage2();
  }
  $2("btn-unlock").onclick = async () => {
    setUnlockFeedback("", "");
    try {
      const password = $2("unlock-pass").value;
      await api2({
        method: "unlock",
        params: { password }
      });
      await rememberUnlockPassword(password);
      await pinLockoutRecordSuccess();
      $2("unlock-pass").value = "";
      await refreshUnlockState();
    } catch (e) {
      setUnlockFeedback("err", e.message || "Wrong password");
    }
  };
  $2("btn-lock").onclick = async () => {
    hideSeedReveal();
    await clearCreateBackup();
    cachedUnlockPassword = null;
    await api2({ method: "lock" });
    $2("balance-display").textContent = ZERO_BALANCE2;
    const mir = $2("dash-asset-native-bal");
    if (mir) mir.textContent = ZERO_BALANCE2;
    assetPageData = null;
    selectedAsset = null;
    await refreshUnlockState();
  };
  $2("btn-save-rpc").onclick = async () => {
    await api2({
      method: "setRpcUrl",
      params: { rpcBaseUrl: $2("rpc-url").value.trim() }
    });
    updateNetworkPill();
  };
  $2("rpc-url").addEventListener("change", updateNetworkPill);
  $2("rpc-url").addEventListener("input", updateNetworkPill);
  $2("wallet-select").onchange = async () => {
    await setSelectedId2($2("wallet-select").value);
    await refreshWallets2();
    await refreshHomePage2();
    if (currentView === "asset" && selectedAsset) {
      await openAssetPage(selectedAsset);
    }
    if (currentView === "send") {
      const wid = $2("wallet-select").value;
      const wallets = await api2({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (w) await syncSendAccountState(w.address);
    }
  };
  $2("btn-home-account")?.addEventListener("click", (e) => {
    e.stopPropagation();
    void openAccountPickerWithDefaults();
  });
  $2("home-profile-main")?.addEventListener("click", (e) => {
    if (e.target.closest("#btn-home-copy-addr")) return;
    void openAccountPickerWithDefaults();
  });
  async function openAccountPickerWithDefaults() {
    await openAccountPicker();
  }
  async function prepareSettingsCreateForm() {
    const nameInput = $2("new-name");
    if (nameInput && !nameInput.value.trim()) {
      nameInput.value = await suggestNextAccountName();
    }
    const seedInput = $2("new-seed");
    if (!seedInput) return;
    try {
      await ensureUnlocked2();
      const wallets = await api2({ method: "listWallets" });
      if (!wallets.length) {
        seedInput.value = "0";
        return;
      }
      const sourceWalletId = await getSelectedId2() || wallets[0].id;
      const r = await api2({ method: "getNextSeedIndex", params: { sourceWalletId } });
      seedInput.value = String(r.seedIndex);
    } catch {
      const wallets = await api2({ method: "listWallets" }).catch(() => []);
      seedInput.value = String(wallets.length);
    }
  }
  async function onAccountSwitched() {
    if (currentView === "asset" && selectedAsset) {
      await openAssetPage(selectedAsset);
    }
  }
  $2("btn-home-copy-addr")?.addEventListener("click", async () => {
    const wid = $2("wallet-select").value;
    const wallets = await api2({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    const text = w?.address;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const chip = $2("btn-home-copy-addr");
      const prev = $2("home-addr-short")?.textContent;
      if ($2("home-addr-short")) $2("home-addr-short").textContent = t("wallet.copied");
      setTimeout(() => {
        if ($2("home-addr-short") && prev) $2("home-addr-short").textContent = prev;
      }, 1600);
      void chip;
    } catch {
    }
  });
  $2("btn-home-refresh")?.addEventListener("click", () => void refreshHomePage2());
  $2("btn-home-receive")?.addEventListener(
    "click",
    (e) => void openAssetPage("PLP", { openReceive: true, trigger: e.currentTarget })
  );
  $2("btn-home-send")?.addEventListener("click", (e) => {
    void openAssetPage("PLP", { openSend: true, trigger: e.currentTarget });
  });
  $2("btn-home-more")?.addEventListener("click", (e) => switchTab("settings", e.currentTarget));
  $2("btn-home-qr")?.addEventListener(
    "click",
    (e) => void openAssetPage("PLP", { openReceive: true, trigger: e.currentTarget })
  );
  $2("btn-home-see-assets")?.addEventListener("click", (e) => void openAssetsPage(e.currentTarget));
  $2("btn-home-see-activity")?.addEventListener("click", (e) => void openActivityPage(e.currentTarget));
  $2("btn-activity-back")?.addEventListener("click", (e) => closeActivityPage(e.currentTarget));
  $2("btn-assets-back")?.addEventListener("click", (e) => closeAssetsPage(e.currentTarget));
  $2("assets-list")?.addEventListener("click", (e) => {
    const row = e.target.closest("[data-asset]");
    if (!row?.dataset.asset) return;
    void openAssetPage(row.dataset.asset, { trigger: row });
  });
  $2("btn-delete").onclick = async () => {
    const id = $2("wallet-select").value;
    if (!id || !confirm(t("settings.removeConfirm"))) {
      return;
    }
    await api2({ method: "deleteWallet", params: { id } });
    await setSelectedId2(null);
    await refreshWallets2();
    await refreshHeroBalance();
  };
  $2("btn-create").onclick = async () => {
    const errEl = $2("create-err");
    if (errEl) errEl.textContent = "";
    try {
      await ensureUnlocked2();
      const name = $2("new-name").value.trim() || "Account";
      const wallets = await api2({ method: "listWallets" });
      const sourceWalletId = await getSelectedId2() || wallets[0]?.id;
      const seedIndex = Number($2("new-seed").value);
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
        await saveCreateBackup2(r.wallet);
        const details = $2("create-backup-details");
        if (details) details.open = true;
      }
      await setSelectedId2(r.wallet.id);
      $2("wallet-select").value = r.wallet.id;
      await refreshCreateBackupPanel();
      $2("new-name").value = "";
      await prepareSettingsCreateForm();
      await refreshWallets2();
      await refreshHeroBalance();
    } catch (e) {
      if (errEl) errEl.textContent = e.message;
    }
  };
  $2("create-backup-details")?.addEventListener("toggle", (e) => {
    if (e.currentTarget.open) void refreshCreateBackupPanel();
  });
  $2("btn-restore").onclick = async () => {
    $2("restore-err").textContent = "";
    try {
      await ensureUnlocked2();
      const r = await api2({
        method: "restoreWallet",
        params: {
          name: $2("rest-name").value.trim() || "Imported",
          mnemonic: readMnemonicFromWordInputs("rest-mnemonic-a", "rest-mnemonic-b"),
          alphanumeric: $2("rest-alpha").value.trim(),
          seedIndex: Number($2("rest-seed").value) || 0
        }
      });
      clearMnemonicWordInputs("rest-mnemonic-a", "rest-mnemonic-b");
      $2("rest-alpha").value = "";
      await setSelectedId2(r.wallet.id);
      $2("wallet-select").value = r.wallet.id;
      await refreshWallets2();
      await refreshHeroBalance();
    } catch (e) {
      $2("restore-err").textContent = e.message;
    }
  };
  async function runDiagnosticsOutput(run) {
    const el = $2("network-out");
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
  $2("btn-balance").onclick = async () => {
    await runDiagnosticsOutput(async () => {
      const wid = $2("wallet-select").value;
      const wallets = await api2({ method: "listWallets" });
      const w = wallets.find((x) => x.id === wid);
      if (!w) return t("settings.diagSelectAccount");
      const bal = await api2({
        method: "rpc",
        params: { path: `/pg-bal/${encodeURIComponent(w.address)}` }
      });
      return JSON.stringify(bal, null, 2);
    });
  };
  $2("btn-status").onclick = async () => {
    await runDiagnosticsOutput(async () => {
      const st = await api2({
        method: "rpc",
        params: { path: "/rpc/status" }
      });
      return JSON.stringify(st, null, 2);
    });
  };
  $2("btn-sign-send").onclick = async () => {
    $2("send-err").textContent = "";
    $2("send-tx-details")?.classList.add("hidden");
    const wid = $2("wallet-select").value;
    const wallets = await api2({ method: "listWallets" });
    const w = wallets.find((x) => x.id === wid);
    if (!w) {
      $2("send-err").textContent = t("send.selectAccount");
      return;
    }
    const to = $2("tx-to").value.trim();
    if (!to) {
      $2("send-err").textContent = t("send.recipientRequired");
      return;
    }
    const asset = $2("tx-asset").value.trim() || "PLP";
    const memoInput = $2("tx-memo")?.value?.trim() || "";
    const writes = assetSupportsMemoTag(asset) ? memoToWrites(memoInput) : [];
    try {
      const { feeSpendable } = await syncSendAccountState(w.address);
      const nonce = Number($2("tx-nonce").value);
      if (!Number.isFinite(nonce) || nonce < 0) {
        $2("send-err").textContent = t("send.invalidNonce");
        return;
      }
      const feeUplp = Number($2("tx-fee").value.trim());
      if (!Number.isFinite(feeUplp) || feeUplp < 1) {
        $2("send-err").textContent = t("send.invalidFee");
        return;
      }
      if (feeUplp > feeSpendable) {
        $2("send-err").textContent = t("send.insufficientFee", {
          required: String(feeUplp),
          available: String(feeSpendable)
        });
        return;
      }
      const signed = await api2({
        method: "signGatewayTx",
        params: {
          walletId: wid,
          tx: {
            from: w.address,
            to,
            asset,
            amount: $2("tx-amount").value.trim(),
            amountIsPlp: !asset || asset === "PLP" || !String(asset).startsWith("Token:"),
            fee_uplp: $2("tx-fee").value.trim(),
            nonce,
            reads: [],
            writes
          }
        }
      });
      const body = { ...signed };
      delete body._dual;
      const out = await api2({
        method: "rpc",
        params: {
          path: "/pg-sendtx",
          method: "POST",
          body
        }
      });
      renderSendTransactionDetails(body, out);
      await refreshHeroBalance();
      if (currentView === "send" && selectedAsset && assetPageData) {
        try {
          const wid2 = $2("wallet-select").value;
          const wallets2 = await api2({ method: "listWallets" });
          const w2 = wallets2.find((x) => x.id === wid2);
          if (w2) {
            const profile = await fetchAddressProfile(w2.address);
            renderAssetPage(profile);
          }
        } catch {
        }
      }
    } catch (e) {
      $2("send-err").textContent = e.message;
    }
  };
  $2("btn-copy-memo")?.addEventListener("click", () => void copyMemoTag());
  $2("btn-reveal-seed")?.addEventListener("click", () => void revealSeedPhrase());
  $2("btn-hide-seed")?.addEventListener("click", hideSeedReveal);
  $2("btn-copy-seed")?.addEventListener("click", () => {
    void copySeedRevealText(revealedWalletSecrets?.mnemonic || "", t("settings.phraseCopied"));
  });
  $2("btn-copy-alpha")?.addEventListener("click", () => {
    void copySeedRevealText(revealedWalletSecrets?.alphanumeric || "", t("settings.alphaCopied"));
  });
  $2("seed-reveal-pass")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") void revealSeedPhrase();
  });
  $2("tx-asset")?.addEventListener("input", updateMemoFieldVisibility);
  $2("tx-asset")?.addEventListener("change", updateMemoFieldVisibility);
  updateMemoFieldVisibility();
  document.querySelectorAll(".home-asset-card, .asset-row-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const asset = btn.dataset.asset;
      if (!asset) return;
      void openAssetPage(asset, { trigger: btn });
    });
  });
  $2("btn-asset-back")?.addEventListener("click", (e) => closeAssetPage(e.currentTarget));
  $2("btn-asset-send")?.addEventListener("click", (e) => openSendFlow(e.currentTarget));
  $2("btn-asset-receive")?.addEventListener(
    "click",
    (e) => setReceivePanel(!receivePanelOpen, e.currentTarget)
  );
  $2("btn-receive-close")?.addEventListener("click", (e) => setReceivePanel(false, e.currentTarget));
  $2("btn-asset-copy-addr")?.addEventListener("click", async () => {
    const text = assetPageData?.address || $2("asset-receive-address")?.textContent?.trim();
    if (!text) return;
    const toast = $2("asset-receive-copied");
    try {
      await navigator.clipboard.writeText(text);
      if (toast) {
        toast.textContent = t("wallet.copied");
        toast.classList.remove("hidden");
        requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
        setTimeout(() => {
          toast.classList.add("hidden");
          requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
        }, 2e3);
      }
    } catch {
      if (toast) {
        toast.textContent = t("settings.copyFailed");
        toast.classList.remove("hidden");
        requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
        setTimeout(() => {
          toast.textContent = t("wallet.copied");
          toast.classList.add("hidden");
          requestAnimationFrame(() => syncAssetHeroHeight({ animate: true }));
        }, 2600);
      }
    }
  });
  document.querySelectorAll(".chart-range-btn").forEach((btn) => {
    btn.addEventListener("click", () => setChartRange(btn.dataset.range || "7d"));
  });
  $2("btn-send-back")?.addEventListener("click", (e) => closeSendFlow(e.currentTarget));
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.onclick = () => switchTab(btn.dataset.tab, btn);
  });
  initSettingsNavigation();
  initAccountPicker({
    $: $2,
    t,
    api: api2,
    setSelectedId: setSelectedId2,
    refreshWallets: refreshWallets2,
    refreshHomePage: refreshHomePage2,
    getSelectedId: getSelectedId2,
    saveCreateBackup: saveCreateBackup2,
    ensureUnlocked: ensureUnlocked2,
    updateHomeProfile: updateHomeProfile2,
    onAccountChanged: onAccountSwitched
  });
  mountMnemonicWordInputs("rest-mnemonic-a", "rest-mnemonic-b");
  var siteAuthAllow = $2("site-auth-allow");
  var siteAuthDeny = $2("site-auth-deny");
  if (siteAuthAllow) {
    siteAuthAllow.onclick = async () => {
      const p = await readSiteAuthPrompt();
      if (!p?.id) return;
      try {
        await api2({
          method: "respondMessengerSiteAuth",
          params: { id: p.id, approved: true }
        });
      } catch (e) {
        console.error(e);
      }
      $2("site-auth-overlay")?.classList.add("hidden");
    };
  }
  if (siteAuthDeny) {
    siteAuthDeny.onclick = async () => {
      const p = await readSiteAuthPrompt();
      if (!p?.id) return;
      try {
        await api2({
          method: "respondMessengerSiteAuth",
          params: { id: p.id, approved: false }
        });
      } catch (e) {
        console.error(e);
      }
      $2("site-auth-overlay")?.classList.add("hidden");
    };
  }
  chrome.storage.session.onChanged.addListener((changes, area) => {
    if (area !== "session") return;
    if (changes.messengerSiteAuthPrompt) {
      void maybeShowSiteAuthOverlay();
      void updateUnlockSubtitle();
    }
  });
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "platarium_site_auth_pending") {
      void maybeShowSiteAuthOverlay();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      void refreshUnlockState();
      void maybeShowSiteAuthOverlay();
    }
  });
  window.addEventListener("focus", () => void maybeShowSiteAuthOverlay());
  window.setInterval(() => void refreshLockoutBanner(), 500);
  $2("btn-open-onboarding")?.addEventListener("click", () => {
    void openOnboardingTab("#/onboarding");
  });
  function setLocaleDropdownOpen(open) {
    const trigger = $2("locale-select-trigger");
    const list = $2("locale-list");
    if (!trigger || !list) return;
    trigger.setAttribute("aria-expanded", open ? "true" : "false");
    list.classList.toggle("hidden", !open);
  }
  function syncLocaleListSelection(locale) {
    const list = $2("locale-list");
    const valueEl = $2("locale-select-value");
    if (valueEl) valueEl.textContent = LANGUAGE_LABELS[locale] ?? locale;
    if (!list) return;
    for (const btn of list.querySelectorAll(".locale-option")) {
      const active = btn.dataset.locale === locale;
      btn.classList.toggle("locale-option--active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    }
  }
  function renderLocaleList() {
    const list = $2("locale-list");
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
      btn.addEventListener("click", () => void selectLocale(code));
      li.appendChild(btn);
      list.appendChild(li);
    }
  }
  async function selectLocale(locale) {
    if (locale === getLocale()) {
      setLocaleDropdownOpen(false);
      return;
    }
    await api2({ method: "setLocale", params: { locale } });
    setLocale(locale);
    syncLocaleListSelection(locale);
    setLocaleDropdownOpen(false);
    void updateUnlockSubtitle();
    updateNetworkPill();
    if (!$2("panel-unlock").classList.contains("hidden")) {
      renderPinKeypad();
    }
  }
  async function initLocale() {
    renderLocaleList();
    const s = await api2({ method: "getSettings" });
    setLocale(s.locale || "en");
    syncLocaleListSelection(getLocale());
  }
  $2("locale-select-trigger")?.addEventListener("click", (e) => {
    e.stopPropagation();
    const trigger = $2("locale-select-trigger");
    const open = trigger?.getAttribute("aria-expanded") === "true";
    setLocaleDropdownOpen(!open);
  });
  document.addEventListener("click", (e) => {
    const root = $2("locale-select");
    if (!root || root.contains(e.target)) return;
    setLocaleDropdownOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setLocaleDropdownOpen(false);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.wallets) return;
    const newWallets = changes.wallets.newValue;
    if (Array.isArray(newWallets) && newWallets.length > 0) {
      chrome.storage.session.remove(ONBOARDING_OPENED_KEY).catch(() => {
      });
    }
    void refreshUnlockState();
  });
  void initLocale().then(() => refreshUnlockState());
})();
