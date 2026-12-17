/** Panel entry. Each screen lives in its own module; this file only connects them. */
import { session } from './session.js';
import { $ } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';
import { mountMnemonicWordInputs, readMnemonicFromWordInputs, clearMnemonicWordInputs } from '../mnemonic-input.js';
import { initAccountPicker } from './account-picker.js';
import { createDealsController } from './deals.js';
import { mergeTracked } from './daily.js';
import './privacy.js';
import './account-data.js';
import './backup.js';
import './pin-gate.js';
import './site-auth.js';
import './portfolio.js';
import './activity-screen.js';
import './chain-feed.js';
import './navigation.js';
import './asset-screen.js';
import './send-screen.js';
import './accounts-ui.js';
import './locale-screen.js';
import './diagnostics.js';
import './auto-lock.js';

session.layoutKey = session.randomLayoutSeed();

$('btn-unlock').onclick = async () => {
  session.setUnlockFeedback('', '');
  try {
    const password = $('unlock-pass').value;
    await api({
      method: 'unlock',
      params: { password },
    });
    await session.rememberUnlockPassword(password);
    await session.pinLockoutRecordSuccess();
    $('unlock-pass').value = '';
    await session.refreshUnlockState('unlock');
  } catch (e) {
    session.setUnlockFeedback('err', e.message || 'Wrong password');
  }
};

$('btn-lock').onclick = () => void session.lockWallet();

$('btn-save-rpc').onclick = async () => {
  await api({
    method: 'setRpcUrl',
    params: { rpcBaseUrl: $('rpc-url').value.trim() },
  });
  await api({
    method: 'setSepoliaRpc',
    params: { sepoliaRpcUrl: $('sepolia-rpc-url')?.value.trim() ?? '' },
  });
  await api({
    method: 'setTonRpc',
    params: { tonRpcUrl: $('ton-rpc-url')?.value.trim() ?? '' },
  });
  session.updateNetworkPill();
  void session.refreshHomePage('rpc');
};

$('rpc-url').addEventListener('change', session.updateNetworkPill);

$('rpc-url').addEventListener('input', session.updateNetworkPill);

$('wallet-select').onchange = async () => {
  await session.setSelectedId($('wallet-select').value);
  await session.refreshWallets();
  await session.refreshHomePage('account');
  if (session.currentView === 'asset' && session.selectedAsset) {
    await session.openAssetPage(session.selectedAsset);
  }
  if (session.currentView === 'send') {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (w) await session.syncSendAccountState(w.address);
  }
};

$('btn-home-account')?.addEventListener('click', (e) => {
  e.stopPropagation();
  void session.openAccountPickerWithDefaults();
});

$('home-profile-main')?.addEventListener('click', (e) => {
  if (e.target.closest('#btn-home-copy-addr')) return;
  void session.openAccountPickerWithDefaults();
});

$('home-networks')?.addEventListener('click', async (e) => {
  const row = e.target.closest('.home-network-row');
  const text = row?.dataset.address;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const addr = row.querySelector('.home-network-addr');
    const prev = addr?.textContent;
    if (addr) addr.textContent = t('wallet.copied');
    setTimeout(() => {
      if (addr && prev) addr.textContent = prev;
    }, 1600);
  } catch {
    /* ignore */
  }
});

$('btn-home-copy-addr')?.addEventListener('click', async () => {
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  const text = w?.address;
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const chip = $('btn-home-copy-addr');
    const prev = $('home-addr-short')?.textContent;
    if ($('home-addr-short')) $('home-addr-short').textContent = t('wallet.copied');
    setTimeout(() => {
      if ($('home-addr-short') && prev) $('home-addr-short').textContent = prev;
    }, 1600);
    void chip;
  } catch {
    /* ignore */
  }
});

$('btn-home-refresh')?.addEventListener('click', () => void session.refreshHomePage('manual'));

$('btn-home-receive')?.addEventListener('click', (e) => void session.openAssetPick('receive', e.currentTarget));

$('btn-home-send')?.addEventListener('click', (e) => void session.openAssetPick('send', e.currentTarget));

$('btn-home-more')?.addEventListener('click', (e) => session.switchTab('settings', e.currentTarget));

$('btn-home-qr')?.addEventListener('click', (e) => void session.openAssetPick('receive', e.currentTarget));

session.dealsController = createDealsController({
  api,
  t,
  ensureUnlocked: session.ensureUnlocked,
  nextSigningNonce: session.nextSigningNonce,
  releaseSigningNonce: session.releaseSigningNonce,
});

session.dealsController.bind();

$('btn-hide-balances')?.addEventListener('click', () => {
  session.balancesHidden = !session.balancesHidden;
  chrome.storage.local.set({ [session.HIDE_BALANCES_KEY]: session.balancesHidden }).catch(() => {});
  session.syncBalancePrivacy();
  if (session.homePageData) session.renderHomePage(session.homePageData, $('home-account-name')?.textContent || '');
});

$('toggle-zero-assets')?.addEventListener('change', (e) => {
  session.showZeroAssets = e.currentTarget.checked;
  chrome.storage.local.set({ [session.SHOW_ZERO_KEY]: session.showZeroAssets }).catch(() => {});
  session.syncBalancePrivacy();
  if (session.homePageData) session.renderHomePage(session.homePageData, $('home-account-name')?.textContent || '');
});

$('btn-home-deals')?.addEventListener('click', (e) => void session.openDeals(e.currentTarget));

$('btn-home-see-activity')?.addEventListener('click', (e) => void session.openActivityPage(e.currentTarget));

for (const listId of ['home-activity-pending', 'activity-pending']) {
  $(listId)?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-pending-act="accept"]');
    if (!btn) return;
    const card = btn.closest('[data-payload]');
    let payload = null;
    try {
      payload = JSON.parse(card?.dataset.payload || '{}');
    } catch {
      payload = null;
    }
    if (!payload?.id) return;
    const errHome = $('home-activity-pending-err');
    const errAll = $('activity-pending-err');
    if (errHome) {
      errHome.textContent = '';
      errHome.classList.add('hidden');
    }
    if (errAll) {
      errAll.textContent = '';
      errAll.classList.add('hidden');
    }
    void session.acceptPendingConfirm(payload).catch((error) => {
      const message = error?.message || String(error);
      if (errHome) {
        errHome.textContent = message;
        errHome.classList.remove('hidden');
      }
      if (errAll) {
        errAll.textContent = message;
        errAll.classList.remove('hidden');
      }
    });
  });
}

$('btn-deals-back')?.addEventListener('click', (e) => session.switchView('wallet', { trigger: e.currentTarget }));

$('btn-assets-back')?.addEventListener('click', (e) => session.closeAssetsPage(e.currentTarget));

$('btn-split-back')?.addEventListener('click', (e) => {
  session.splitSymbol = '';
  session.switchView('wallet', { trigger: e.currentTarget });
});

for (const listId of ['home-activity-preview', 'activity-tx-list']) {
  $(listId)?.addEventListener('click', (e) => {
    const row = e.target.closest('[data-receipt]');
    if (!row?.dataset.receipt) return;
    session.openActivityReceipt(row.dataset.receipt);
  });
}
$('btn-activity-receipt-close')?.addEventListener('click', () => {
  session.activityReceiptWatch += 1;
  $('activity-receipt')?.classList.add('hidden');
});

$('activity-filters')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-filter]');
  if (!btn) return;
  session.activityAssetFilter = btn.dataset.filter || 'all';
  session.renderActivityScreen();
});

$('btn-activity-more')?.addEventListener('click', () => void session.loadOlderActivity());

$('token-add-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  void session.addTrackedToken($('token-add-input')?.value);
});

$('btn-hidden-tokens')?.addEventListener('click', () => {
  session.showHiddenTokens = !session.showHiddenTokens;
  if (session.homePageData) session.paintHomeAssets(session.homePageData);
});

for (const listId of ['assets-list', 'home-assets-list', 'asset-split-list']) {
  $(listId)?.addEventListener('click', async (e) => {
    const hide = e.target.closest('[data-hide-token]');
    if (hide) {
      e.preventDefault();
      e.stopPropagation();
      const id = String(hide.dataset.hideToken || '').toLowerCase();
      if (!id) return;
      if (hide.dataset.hideMode === 'unhide') session.hiddenTokenIds.delete(id);
      else session.hiddenTokenIds.add(id);
      if (session.hiddenTokenIds.size === 0) session.showHiddenTokens = false;
      session.persistTokenBook().catch(() => {});
      if (session.homePageData) session.paintHomeAssets(session.homePageData);
      return;
    }
    const row = e.target.closest('[data-asset]');
    if (!row?.dataset.asset) return;
    if (listId === 'home-assets-list' && row.dataset.asset.startsWith('group:')) {
      session.openAssetSplit(row.dataset.asset.slice(6), row);
      return;
    }
    if (listId === 'home-assets-list') session.splitSymbol = '';
    if (listId === 'asset-split-list') {
      void session.openAssetPage(row.dataset.asset, { trigger: row });
      return;
    }
    if (listId === 'assets-list' && session.pickAction) {
      const asset = row.dataset.asset;
      session.selectedHomeAsset = asset === 'ETH' || asset === 'GRAM' || asset === 'PLP' ? asset : session.selectedHomeAsset;
      if (session.pickAction === 'receive') {
        void session.openAssetPage(asset, { openReceive: true, trigger: row });
      } else {
        void session.openAssetPage(asset, { openSend: true, trigger: row });
      }
      return;
    }
    const contract = e.target.closest('[data-contract]')?.dataset.contract;
    if (contract) {
      try {
        await navigator.clipboard.writeText(contract);
      } catch {
        /* ignore */
      }
      return;
    }
    session.selectedHomeAsset = row.dataset.asset;
    void session.openAssetPage(row.dataset.asset, { trigger: row });
  });
}

$('btn-delete').onclick = async () => {
  const id = $('wallet-select').value;
  if (
    !id ||
    !confirm(t('settings.removeConfirm'))
  ) {
    return;
  }
  await api({ method: 'deleteWallet', params: { id } });
  await session.setSelectedId(null);
  await session.refreshWallets();
  await session.refreshHeroBalance('account');
};

$('btn-create').onclick = async () => {
  const errEl = $('create-err');
  if (errEl) errEl.textContent = '';
  try {
    await session.ensureUnlocked();
    const name = $('new-name').value.trim() || 'Account';
    const wallets = await api({ method: 'listWallets' });
    const sourceWalletId = (await session.getSelectedId()) || wallets[0]?.id;
    const seedIndex = Number($('new-seed').value);
    const params = {
      name,
      seedIndex: Number.isFinite(seedIndex) ? seedIndex : undefined,
      sourceWalletId,
    };
    const r =
      wallets.length > 0
        ? await api({ method: 'addAccount', params })
        : await api({
            method: 'createWallet',
            params: { name, seedIndex: params.seedIndex ?? 0 },
          });
    if (wallets.length === 0) {
      await session.saveCreateBackup(r.wallet);
      const details = $('create-backup-details');
      if (details) details.open = true;
    }
    await session.setSelectedId(r.wallet.id);
    $('wallet-select').value = r.wallet.id;
    await session.refreshCreateBackupPanel();
    $('new-name').value = '';
    await session.prepareSettingsCreateForm();
    await session.refreshWallets();
    await session.refreshHeroBalance('account');
  } catch (e) {
    if (errEl) errEl.textContent = e.message;
  }
};

$('create-backup-details')?.addEventListener('toggle', (e) => {
  if (e.currentTarget.open) void session.refreshCreateBackupPanel();
});

$('btn-restore').onclick = async () => {
  $('restore-err').textContent = '';
  try {
    await session.ensureUnlocked();
    const r = await api({
      method: 'restoreWallet',
      params: {
        name: $('rest-name').value.trim() || 'Imported',
        mnemonic: readMnemonicFromWordInputs('rest-mnemonic-a', 'rest-mnemonic-b'),
        alphanumeric: $('rest-alpha').value.trim(),
        seedIndex: Number($('rest-seed').value) || 0,
      },
    });
    clearMnemonicWordInputs('rest-mnemonic-a', 'rest-mnemonic-b');
    $('rest-alpha').value = '';
    await session.setSelectedId(r.wallet.id);
    $('wallet-select').value = r.wallet.id;
    await session.refreshWallets();
    await session.refreshHeroBalance('account');
  } catch (e) {
    $('restore-err').textContent = e.message;
  }
};

$('btn-balance').onclick = async () => {
  await session.runDiagnosticsOutput(async () => {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (!w) return t('settings.diagSelectAccount');
    const bal = await api({
      method: 'rpc',
      params: { path: `/pg-bal/${encodeURIComponent(w.address)}` },
    });
    return JSON.stringify(bal, null, 2);
  });
};

$('btn-status').onclick = async () => {
  await session.runDiagnosticsOutput(async () => {
    const st = await api({
      method: 'rpc',
      params: { path: '/rpc/status' },
    });
    return JSON.stringify(st, null, 2);
  });
};

$('tx-to')?.addEventListener('input', () => {
  session.paintAddressCheck();
  const kind = $('tx-asset')?.dataset.kind || '';
  if (kind !== 'eth' && kind !== 'token') return;
  clearTimeout(session.feeTimer);
  session.feeTimer = setTimeout(() => {
    void session.refreshSendFee();
  }, 400);
});

$('tx-fee')?.addEventListener('input', () => {
  if (($('tx-asset')?.dataset.kind || 'plp') === 'plp') void session.refreshSendFee();
});

$('btn-sign-send')?.addEventListener('click', () => void session.beginSendReview());
$('btn-send-confirm')?.addEventListener('click', () => void session.confirmSendTransfer());
$('btn-send-review-edit')?.addEventListener('click', () => session.setSendStep('compose'));
$('btn-send-done')?.addEventListener('click', (e) => session.closeSendFlow(e.currentTarget));
$('btn-send-retry')?.addEventListener('click', () => session.setSendStep('compose'));
$('btn-send-toggle-details')?.addEventListener('click', () => session.toggleSendResultDetails());

$('btn-copy-memo')?.addEventListener('click', () => void session.copyMemoTag());

$('btn-reveal-seed')?.addEventListener('click', () => void session.revealSeedPhrase());

$('btn-hide-seed')?.addEventListener('click', session.hideSeedReveal);

$('btn-copy-seed')?.addEventListener('click', () => {
  void session.copySeedRevealText(session.revealedWalletSecrets?.mnemonic || '', t('settings.phraseCopied'));
});

$('btn-copy-alpha')?.addEventListener('click', () => {
  void session.copySeedRevealText(session.revealedWalletSecrets?.alphanumeric || '', t('settings.alphaCopied'));
});

$('btn-copy-gram')?.addEventListener('click', () => {
  void session.copySeedRevealText(session.revealedWalletSecrets?.gramMnemonic || '', t('settings.gramCopied'));
});

$('seed-reveal-pass')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') void session.revealSeedPhrase();
});

$('tx-asset')?.addEventListener('input', session.updateMemoFieldVisibility);

$('tx-asset')?.addEventListener('change', session.updateMemoFieldVisibility);

session.updateMemoFieldVisibility();

document.querySelectorAll('.asset-row-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const asset = btn.dataset.asset;
    if (!asset) return;
    void session.openAssetPage(asset, { trigger: btn });
  });
});

$('btn-asset-back')?.addEventListener('click', (e) => session.closeAssetPage(e.currentTarget));

$('btn-asset-send')?.addEventListener('click', (e) => session.openSendFlow(e.currentTarget));

$('btn-asset-receive')?.addEventListener('click', (e) =>
  session.setReceivePanel(!session.receivePanelOpen, e.currentTarget),
);

$('btn-receive-close')?.addEventListener('click', (e) => session.setReceivePanel(false, e.currentTarget));

$('btn-asset-copy-addr')?.addEventListener('click', async () => {
  const text = session.assetPageData?.address || $('asset-receive-address')?.textContent?.trim();
  if (!text) return;
  const toast = $('asset-receive-copied');
  try {
    await navigator.clipboard.writeText(text);
    if (toast) {
      toast.textContent = t('wallet.copied');
      toast.classList.remove('hidden');
      requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
      setTimeout(() => {
        toast.classList.add('hidden');
        requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
      }, 2000);
    }
  } catch {
    if (toast) {
      toast.textContent = t('settings.copyFailed');
      toast.classList.remove('hidden');
      requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
      setTimeout(() => {
        toast.textContent = t('wallet.copied');
        toast.classList.add('hidden');
        requestAnimationFrame(() => session.syncAssetHeroHeight({ animate: true }));
      }, 2600);
    }
  }
});

document.querySelectorAll('.chart-range-btn').forEach((btn) => {
  btn.addEventListener('click', () => session.setChartRange(btn.dataset.range || '7d'));
});

$('btn-send-back')?.addEventListener('click', (e) => session.handleSendBack(e.currentTarget));

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.onclick = () => session.switchTab(btn.dataset.tab, btn);
});

session.initSettingsNavigation();

initAccountPicker({
  $,
  t,
  api,
  setSelectedId: session.setSelectedId,
  refreshWallets: session.refreshWallets,
  refreshHomePage: () => session.refreshHomePage('account'),
  getSelectedId: session.getSelectedId,
  saveCreateBackup: session.saveCreateBackup,
  ensureUnlocked: session.ensureUnlocked,
  updateHomeProfile: session.updateHomeProfile,
  onAccountChanged: session.onAccountSwitched,
});

mountMnemonicWordInputs('rest-mnemonic-a', 'rest-mnemonic-b');

const siteAuthAllow = $('site-auth-allow');

const siteAuthDeny = $('site-auth-deny');

if (siteAuthAllow) {
  siteAuthAllow.onclick = async () => {
    const p = await session.readSiteAuthPrompt();
    if (!p?.id) return;
    try {
      const walletId = await session.getSelectedId?.();
      await api({
        method: 'respondMessengerSiteAuth',
        params: { id: p.id, approved: true, walletId: walletId || '' },
      });
    } catch (e) {
      console.error(e);
    }
    $('site-auth-overlay')?.classList.add('hidden');
  };
}
if (siteAuthDeny) {
  siteAuthDeny.onclick = async () => {
    const p = await session.readSiteAuthPrompt();
    if (!p?.id) return;
    try {
      await api({
        method: 'respondMessengerSiteAuth',
        params: { id: p.id, approved: false },
      });
    } catch (e) {
      console.error(e);
    }
    $('site-auth-overlay')?.classList.add('hidden');
  };
}

chrome.storage.session.onChanged.addListener((changes, area) => {
  if (area !== 'session') return;
  if (changes.messengerSiteAuthPrompt) {
    void session.maybeShowSiteAuthOverlay();
    void session.updateUnlockSubtitle();
  }
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.selectedWalletId) return;
  void session.maybeShowSiteAuthOverlay();
});

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === 'platarium_site_auth_pending') {
    void session.maybeShowSiteAuthOverlay();
  }
});

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    void session.refreshUnlockState();
    void session.maybeShowSiteAuthOverlay();
  }
});

window.addEventListener('focus', () => void session.maybeShowSiteAuthOverlay());

window.setInterval(() => void session.refreshLockoutBanner(), 500);

$('btn-open-onboarding')?.addEventListener('click', () => {
  void session.openOnboardingTab('#/onboarding');
});

$('locale-select-trigger')?.addEventListener('click', (e) => {
  e.stopPropagation();
  const trigger = $('locale-select-trigger');
  const open = trigger?.getAttribute('aria-expanded') === 'true';
  session.setLocaleDropdownOpen(!open);
});

document.addEventListener('click', (e) => {
  const root = $('locale-select');
  if (!root || root.contains(e.target)) return;
  session.setLocaleDropdownOpen(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') session.setLocaleDropdownOpen(false);
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'local' || !changes.wallets) return;
  const newWallets = changes.wallets.newValue;
  if (Array.isArray(newWallets) && newWallets.length > 0) {
    chrome.storage.session.remove(session.ONBOARDING_OPENED_KEY).catch(() => {});
  }
  void session.refreshUnlockState('account');
});

void session.initLocale().then(async () => {
  try {
    const manifest = chrome.runtime.getManifest();
    const verEl = $('extension-version');
    if (verEl && manifest?.version) {
      verEl.textContent = `Platarium Multi Pass v${manifest.version}`;
      verEl.hidden = false;
    }
  } catch {
    /* ignore */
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
  await session.refreshUnlockState('unlock');
});
