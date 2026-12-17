/** Asset page, chart, receive panel, and the path into send. */
import { session } from './session.js';
import { $, escapeHtml } from './dom.js';
import { api } from './api.js';
import { t, getLocale } from '../i18n/index.js';
import { formatUplpAsPlp } from '../lib/units.js';
import { buildChartPoints, chainChartSeries, filterAssetTransactions, formatTxAge, renderBalanceChart, renderReceiveQr, shortHash, txDirection } from './asset-page.js';
import { compute24hChange, amountUnitHtml } from './wallet-home.js';
import { formatUsd, quoteUsd } from '../networks/usd-prices.js';

export function selectAsset(asset) {
  session.selectedAsset = asset || null;
  document.querySelectorAll('.home-asset-card, .asset-row-btn').forEach((btn) => {
    const isSelected = !!asset && btn.dataset.asset === asset;
    btn.classList.toggle('asset-row--selected', isSelected);
    btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
  });
}

export function setChartRange(range) {
  session.chartRange = range;
  document.querySelectorAll('.chart-range-btn').forEach((btn) => {
    const active = btn.dataset.range === range;
    btn.classList.toggle('active', active);
    if (btn.classList.contains('home-asset-tab')) {
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  });
  if (session.assetPageData && session.selectedAsset) {
    session.renderAssetChart(session.assetPageData);
  }
}

export function renderAssetChart(data) {
  const svg = $('asset-chart-svg');
  if (!svg || !data || !session.selectedAsset) return;
  const chain = chainChartSeries(data, session.selectedAsset);
  const points = buildChartPoints(
    chain ? chain.balance : data.balance,
    chain ? chain.txs : data.transactions,
    chain ? chain.address : data.address,
    chain ? chain.asset : session.selectedAsset,
    session.chartRange,
    getLocale(),
  );
  renderBalanceChart(svg, points, {
    asset: chain ? chain.asset : session.selectedAsset,
    amountMode: chain ? chain.amountMode : 'uplp',
    tooltipEl: $('asset-chart-tooltip'),
    hitsEl: $('asset-chart-hits'),
  });
}

export function renderAssetTransactions(data) {
  const list = $('asset-tx-list');
  const countEl = $('asset-tx-count');
  if (!list || !data || !session.selectedAsset) return;

  if (data.assetKind === 'jetton' || data.assetKind === 'token' || session.selectedAsset === 'ETH' || session.selectedAsset === 'GRAM') {
    if (data.historyPending) {
      if (countEl) countEl.textContent = '0';
      list.innerHTML = `<p class="home-watch-empty">${t('asset.loading')}</p>`;
      return;
    }
    if (data.historyError) {
      if (countEl) countEl.textContent = '0';
      list.innerHTML = `<p class="home-watch-empty">${escapeHtml(data.historyError)}</p>`;
      return;
    }
    const chainRows = data.chainRows || data.ethereumRows || [];
    if (countEl) countEl.textContent = String(chainRows.length);
    if (!chainRows.length) {
      list.innerHTML = `<p class="home-watch-empty">${t('asset.noTransactions')}</p>`;
      return;
    }
    list.innerHTML = '';
    for (const tx of chainRows.slice(0, 30)) {
      const sign = tx.direction === 'in' ? '+' : tx.direction === 'out' ? '−' : '';
      const label = tx.direction === 'in' ? t('asset.received') : tx.direction === 'out' ? t('asset.sent') : t('asset.self');
      const row = document.createElement('div');
      row.className = 'home-watch-row';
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
    list.innerHTML = `<p class="home-watch-empty">${t('asset.noTransactions')}</p>`;
    return;
  }

  list.innerHTML = '';
  for (const tx of rows.slice(0, 30)) {
    const dir = txDirection(data.address, tx);
    const sign = dir === 'in' ? '+' : dir === 'out' ? '−' : '';
    const changeClass = dir === 'in' ? 'up' : dir === 'out' ? 'down' : 'flat';
    const row = document.createElement('div');
    row.className = 'home-watch-row';
    row.innerHTML = `
      <div class="home-watch-icon">
        <img src="https://prevedere.platarium.com/logo/PlatariumWalletCLI.png" alt="" width="22" height="22" />
      </div>
      <div class="home-watch-main">
        <span class="home-watch-name mono" title="${tx.hash || ''}">${shortHash(tx.hash)}</span>
        <span class="home-watch-sub">${formatTxAge(tx.timestamp, t)}</span>
      </div>
      <div class="home-watch-right">
        <span class="home-watch-price">${amountUnitHtml(`${sign}${formatUplpAsPlp(tx.value ?? session.ZERO_BALANCE, 8)}`, session.selectedAsset)}</span>
        <span class="home-watch-change home-watch-change--${changeClass}">${
          dir === 'in' ? t('asset.received') : dir === 'out' ? t('asset.sent') : t('asset.self')
        }</span>
      </div>
    `;
    list.appendChild(row);
  }
}

export function renderAssetPage(data) {
  session.assetPageData = data;
  if (!session.selectedAsset) return;

  const balEl = $('asset-page-balance');
  const symEl = $('asset-page-symbol');
  const titleEl = $('asset-page-title');
  const assetLabel = data.assetSymbol || session.selectedAsset;
  if (symEl) symEl.textContent = assetLabel;
  if (titleEl) titleEl.textContent = assetLabel;
  if (balEl) {
    balEl.textContent =
      data.displayBalance != null ? data.displayBalance : session.formatBalanceDisplay(data.balance);
  }

  const fiatEl = $('asset-page-fiat');
  if (fiatEl) {
    const price = session.usdPrices[String(assetLabel).toUpperCase()];
    const usd = price == null ? null : quoteUsd(data.displayBalance ?? data.balance, price);
    fiatEl.textContent = usd == null ? '' : formatUsd(usd);
    fiatEl.classList.toggle('hidden', usd == null);
  }

  const change = compute24hChange(data.balance, data.transactions, data.address, session.selectedAsset);
  const changeEl = $('asset-page-change');
  if (changeEl && data.networkLabel) {
    changeEl.classList.remove('home-change-pill--down');
    changeEl.textContent = data.networkLabel;
  } else if (changeEl) {
    changeEl.classList.toggle('home-change-pill--down', !change.positive);
    const sign = change.positive ? '+' : '−';
    changeEl.textContent = `${sign}${change.label}% ${t('home.last24h')}`;
  }

  session.renderAssetChart(data);
  session.renderAssetTransactions(data);

  const addrEl = $('asset-receive-address');
  if (addrEl) addrEl.textContent = data.address;
  if (session.receivePanelOpen) {
    renderReceiveQr($('asset-receive-qr'), data.address);
  }

  requestAnimationFrame(() => {
    session.syncAssetHeroHeight({ animate: session.receivePanelOpen });
  });
}

export function getActiveAssetHeroPanel() {
  const stage = $('asset-hero-slider')?.querySelector('.asset-hero-stage');
  if (!stage) return null;
  return session.receivePanelOpen
    ? stage.querySelector('.asset-hero-panel--receive')
    : stage.querySelector('.asset-hero-panel--chart');
}

export function syncAssetHeroHeight({ animate = true } = {}) {
  const slider = $('asset-hero-slider');
  const panel = session.getActiveAssetHeroPanel();
  if (!slider || !panel) return;

  if (!animate) {
    slider.style.transition = 'none';
  }

  slider.style.height = `${panel.scrollHeight}px`;

  if (!animate) {
    slider.offsetHeight;
    slider.style.transition = '';
  }
}

export function setReceivePanel(open, trigger = null) {
  const stage = document.querySelector('.asset-hero-stage');
  const chartPanel = stage?.querySelector('.asset-hero-panel--chart');
  const receivePanel = stage?.querySelector('.asset-hero-panel--receive');
  const slider = $('asset-hero-slider');
  const follow = $('asset-page-follow');
  const receiveBtn = $('btn-asset-receive');

  if (open === session.receivePanelOpen) return;

  const direction =
    session.getSlideDirection(open ? 'asset' : 'receive', open ? 'receive' : 'asset', trigger) ?? 'left';

  const finish = () => {
    session.receivePanelOpen = open;
    slider?.classList.toggle('asset-hero-slider--receive', open);
    follow?.classList.toggle('asset-page-follow--receive', open);
    receiveBtn?.classList.toggle('home-quick-btn--active', open);
    receiveBtn?.setAttribute('aria-pressed', open ? 'true' : 'false');
    if (open && session.assetPageData?.address) {
      renderReceiveQr($('asset-receive-qr'), session.assetPageData.address);
    }
    $('asset-receive-copied')?.classList.add('hidden');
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

export async function openAssetPage(asset, { openReceive = false, openSend = false, trigger = null } = {}) {
  const spec = session.chainAsset(asset);
  const sendBtn = $('btn-asset-send');
  if (sendBtn) sendBtn.disabled = !spec;
  if (openSend && spec && spec.kind !== 'plp') {
    session.selectAsset(spec.contract || asset);
    session.resetAssetFlowState();
    session.prepareSendScreen(spec);
    session.switchView('send', { trigger });
    return;
  }
  let sendThis = openSend && asset === 'PLP';
  if (asset === 'ETH' || asset === 'GRAM') {
    session.selectedHomeAsset = asset;
    session.selectAsset(asset);
    session.resetAssetFlowState();
    if (!session.networkAssets.ethereum.address || !session.networkAssets.ton.address) {
      const wid = $('wallet-select').value;
      try {
        const nets = await api({ method: 'networkAccounts', params: { walletId: wid } });
        session.networkAssets.ethereum = { ...session.networkAssets.ethereum, address: nets.ethereum };
        session.networkAssets.ton = { ...session.networkAssets.ton, address: nets.ton, nonBounceable: nets.tonNonBounceable || '' };
      } catch {
        /* receive stays empty until the account is unlocked */
      }
    }
    await session.switchViewSettled('asset', { trigger });
    session.renderAssetPage(asset === 'ETH' ? session.ethPageData() : session.tonPageData());
    if (openReceive) session.setReceivePanel(true, trigger);
    return;
  }
  const jetton = (session.networkAssets.jettons || []).find((item) => item.contract === asset || item.symbol === asset);
  if (jetton) {
    session.selectAsset(jetton.contract);
    session.resetAssetFlowState();
    await session.switchViewSettled('asset', { trigger });
    session.renderAssetPage(session.jettonPageData(jetton));
    if (openReceive) session.setReceivePanel(true, trigger);
    return;
  }
  const token = (session.networkAssets.tokens || []).find((item) => item.contract === asset || item.symbol === asset);
  if (token) {
    session.selectAsset(token.contract);
    session.resetAssetFlowState();
    await session.switchViewSettled('asset', { trigger });
    session.renderAssetPage(session.tokenPageData(token));
    if (openReceive) session.setReceivePanel(true, trigger);
    return;
  }
  session.selectAsset(asset);
  session.resetAssetFlowState();

  if (sendThis) {
    session.prepareSendScreen({ kind: 'plp', symbol: 'PLP' });
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (w) await session.syncSendAccountState(w.address);
  }

  const targetView = sendThis ? 'send' : 'asset';

  if (openReceive && session.homePageData?.address) {
    session.renderAssetPage(session.homePageData);
  } else {
    const balEl = $('asset-page-balance');
    if (balEl) balEl.textContent = '…';
    const txList = $('asset-tx-list');
    if (txList) txList.innerHTML = `<p class="home-watch-empty">${t('asset.loading')}</p>`;
  }

  await session.switchViewSettled(targetView, { trigger });

  if (openReceive) {
    session.setReceivePanel(true, trigger);
  }

  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  if (!w) {
    session.renderAssetPage({ address: '', balance: session.ZERO_BALANCE, transactions: [] });
    if (openReceive && !session.receivePanelOpen) session.setReceivePanel(true, trigger);
    return;
  }

  try {
    const profile = await session.fetchAddressProfile(w.address);
    session.renderAssetPage(profile);
    if (!openReceive) session.syncAssetHeroHeight({ animate: false });
    if (asset === 'PLP') session.renderHomePage(profile, w.name);
  } catch {
    session.renderAssetPage({ address: w.address, balance: session.ZERO_BALANCE, transactions: [] });
    if (!openReceive) session.syncAssetHeroHeight({ animate: false });
  }
}

export function closeAssetPage(trigger = null, { home = false } = {}) {
  session.selectAsset(null);
  session.resetAssetFlowState();
  session.assetPageData = null;
  $('asset-hero-slider')?.style.removeProperty('height');
  if (session.pickAction && !home) {
    session.switchView('assets', { trigger: trigger ?? $('btn-asset-back') });
    session.syncPickTitle();
    return;
  }
  if (session.splitSymbol && !home && (session.assetGroups.get(session.splitSymbol.toUpperCase()) || []).length > 1) {
    session.openAssetSplit(session.splitSymbol, trigger ?? $('btn-asset-back'));
    return;
  }
  session.splitSymbol = '';
  session.pickAction = null;
  session.splitSymbol = '';
  session.switchView('wallet', { trigger: trigger ?? $('btn-asset-back') });
  void session.refreshHomePage('navigate');
}

export function exitSendToWallet(trigger = null, { home = false } = {}) {
  session.resetAssetFlowState();
  session.selectAsset(null);
  session.assetPageData = null;
  $('asset-hero-slider')?.style.removeProperty('height');
  if (session.pickAction && !home) {
    session.switchView('assets', { trigger: trigger ?? $('btn-send-back') });
    session.syncPickTitle();
    return;
  }
  session.pickAction = null;
  session.switchView('wallet', { trigger: trigger ?? document.querySelector('.nav-item[data-tab="wallet"]') });
  void session.refreshHomePage('navigate');
}

export async function openSendFlow(trigger = null) {
  const spec = session.chainAsset(session.selectedAsset);
  if (!spec) return;
  if (session.receivePanelOpen) session.resetReceivePanelState();
  session.prepareSendScreen(spec);
  if (spec.kind === 'plp') {
    const wid = $('wallet-select').value;
    const wallets = await api({ method: 'listWallets' });
    const w = wallets.find((x) => x.id === wid);
    if (w) await session.syncSendAccountState(w.address);
  }
  session.switchView('send', { trigger: trigger ?? $('btn-asset-send') });
}

export function closeSendFlow(trigger = null, options = {}) {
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
  closeSendFlow,
});
