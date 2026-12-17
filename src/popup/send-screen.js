/** Send form, fee quote, address check, and the receipt after broadcast. */
import { session } from './session.js';
import { $, escapeHtml } from './dom.js';
import { api } from './api.js';
import { t } from '../i18n/index.js';
import { formatUplpAsPlp } from '../lib/units.js';
import { readGramReceipt } from '../networks/testnet-balances.js';
import { quoteSepoliaMaxFee, readSepoliaReceipt } from '../networks/sepolia.js';
import { GRAM_JETTON_FEE, GRAM_NATIVE_FEE, chainExplorer, describeRecipient } from './send-guard.js';
import { assetIconMarkup, shortAddress } from './wallet-home.js';

const SEND_SUCCESS_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SEND_FAIL_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" stroke-linecap="round"/></svg>`;

function sendStepEl(step) {
  return $(`send-step-${step}`);
}

export function setSendStep(step) {
  session.sendStep = step;
  const tab = $('tab-send');
  tab?.classList.toggle('send-screen--submitting', step === 'submitting');
  tab?.classList.toggle('send-screen--result', step === 'result');
  for (const name of ['compose', 'review', 'submitting', 'result']) {
    const el = sendStepEl(name);
    if (!el) continue;
    const on = name === step;
    el.classList.toggle('hidden', !on);
    el.hidden = !on;
  }
  const title = $('send-screen-title');
  if (title) {
    if (step === 'review') title.textContent = t('send.reviewTitle');
    else title.textContent = t('send.heading');
  }
  if (step === 'compose') {
    $('send-tx-details')?.classList.add('hidden');
    $('btn-send-toggle-details')?.classList.add('hidden');
    session.sendDetailsOpen = false;
  }
}

export function resetSendStep() {
  session.sendResultOk = false;
  session.sendDetailsOpen = false;
  if ($('send-review-err')) $('send-review-err').textContent = '';
  setSendStep('compose');
}

export function handleSendBack(trigger) {
  if (session.sendStep === 'review') {
    setSendStep('compose');
    return;
  }
  if (session.sendStep === 'submitting') return;
  session.closeSendFlow(trigger);
}

export function toggleSendResultDetails() {
  const panel = $('send-tx-details');
  const btn = $('btn-send-toggle-details');
  if (!panel || !btn) return;
  session.sendDetailsOpen = !session.sendDetailsOpen;
  panel.classList.toggle('hidden', !session.sendDetailsOpen);
  btn.textContent = t(session.sendDetailsOpen ? 'send.hideDetails' : 'send.showDetails');
}

export function updateMemoFieldVisibility() {
  const wrap = $('tx-memo-wrap');
  if (!wrap) return;
  wrap.classList.toggle('hidden', !session.assetSupportsMemoTag($('tx-asset')?.value));
}

export function formatTxStatus(response) {
  if (response == null) return t('send.statusSubmitted');
  if (typeof response === 'object') {
    if (response.error) return String(response.error);
    if (response.status) return String(response.status);
    if (response.ok === false) return t('send.statusFailed');
    if (response.ok === true || response.hash || response.tx_hash) return t('send.statusConfirmed');
  }
  return t('send.statusSubmitted');
}

export function renderSendTransactionDetails(signed, response) {
  const panel = $('send-tx-details');
  if (!panel) return;

  const set = (id, text) => {
    const el = $(id);
    if (el) el.textContent = text ?? '-';
  };

  set('send-tx-from', signed.from);
  set('send-tx-to', signed.to);
  set(
    'send-tx-amount',
    signed.displayAmount
      ? signed.displayAmount
      : signed.amount != null
        ? `${formatUplpAsPlp(signed.amount, 8)} PLP (${signed.amount} μPLP)`
        : '-',
  );
  set('send-tx-asset', signed.asset);
  set('send-tx-fee', signed.feeLabel || (signed.fee_uplp != null ? `${signed.fee_uplp} μPLP` : '-'));
  const feeDt = $('send-tx-fee')?.previousElementSibling;
  if (feeDt) feeDt.textContent = signed.feeLabel ? t('send.feePreview') : t('send.fee');
  set('send-tx-nonce', String(signed.nonce ?? '-'));
  set('send-tx-hash', signed.hash);
  set('send-tx-status', session.formatTxStatus(response));

  const memo = session.extractMemoFromWrites(signed.writes);
  const memoRow = $('send-tx-memo-row');
  const memoCopied = $('send-tx-memo-copied');
  if (memo && memoRow) {
    memoRow.classList.remove('hidden');
    set('send-tx-memo-value', memo);
  } else if (memoRow) {
    memoRow.classList.add('hidden');
  }
  memoCopied?.classList.add('hidden');

  const link = $('send-tx-explorer');
  const explorerRow = $('send-tx-explorer-row');
  const url = chainExplorer(signed.kind, signed.hash);
  if (link && explorerRow) {
    if (url) {
      explorerRow.classList.remove('hidden');
      link.href = url;
      link.textContent = t('send.openExplorer');
    } else {
      explorerRow.classList.add('hidden');
      link.removeAttribute('href');
      link.textContent = '';
    }
  }

  const raw = $('send-out');
  if (raw) raw.textContent = JSON.stringify({ signed, response }, null, 2);
  if (session.sendStep === 'result') {
    panel.classList.toggle('hidden', !session.sendDetailsOpen);
    $('btn-send-toggle-details')?.classList.remove('hidden');
  } else {
    panel.classList.remove('hidden');
  }
}

export async function copyMemoTag() {
  const text = $('send-tx-memo-value')?.textContent?.trim();
  if (!text) return;
  const toast = $('send-tx-memo-copied');
  const btn = $('btn-copy-memo');
  try {
    await navigator.clipboard.writeText(text);
    toast?.classList.remove('hidden');
    if (btn) {
      const prev = btn.textContent;
      btn.textContent = t('wallet.copied');
      setTimeout(() => {
        btn.textContent = prev;
        toast?.classList.add('hidden');
      }, 2000);
    }
  } catch {
    if (toast) {
      toast.textContent = t('settings.copyFailed');
      toast.classList.remove('hidden');
    }
  }
}

export function chainAsset(asset) {
  if (asset === 'PLP') return { kind: 'plp', symbol: 'PLP' };
  if (asset === 'ETH') return { kind: 'eth', symbol: 'ETH', decimals: 18 };
  if (asset === 'GRAM') return { kind: 'gram', symbol: 'GRAM', decimals: 9 };
  const jetton = (session.networkAssets.jettons || []).find((item) => item.contract === asset || item.symbol === asset);
  if (jetton) {
    return {
      kind: 'jetton',
      symbol: jetton.symbol,
      decimals: Number.isInteger(jetton.decimals) ? jetton.decimals : 9,
      contract: jetton.contract,
      jettonWallet: jetton.wallet || '',
    };
  }
  const token = (session.networkAssets.tokens || []).find((item) => item.contract === asset || item.symbol === asset);
  if (token) {
    return {
      kind: 'token',
      symbol: token.symbol,
      decimals: Number.isInteger(token.decimals) ? token.decimals : 18,
      contract: token.contract,
    };
  }
  return null;
}

export function savedEndpoint(id) {
  const value = $(id)?.value.trim();
  return value || undefined;
}

export function sendChainName(kind) {
  if (kind === 'eth' || kind === 'token') return 'eth';
  if (kind === 'gram' || kind === 'jetton') return 'gram';
  return 'plp';
}

export function ownAddresses(chain) {
  if (chain === 'eth') return [session.networkAssets.ethereum.address];
  if (chain === 'gram') return [session.networkAssets.ton.address, session.networkAssets.ton.nonBounceable];
  return [session.homePageData?.address];
}

export function previousRecipients(chain) {
  const rows =
    chain === 'eth' ? session.ethereumHistory.rows : chain === 'gram' ? session.tonHistory.rows : session.homePageData?.transactions;
  return (rows || []).filter((row) => row?.direction === 'out' && row.to).map((row) => row.to);
}

export function paintAddressCheck() {
  const el = $('send-address-check');
  if (!el) return;
  const kind = $('tx-asset')?.dataset.kind || 'plp';
  const chain = session.sendChainName(kind);
  const address = $('tx-to')?.value.trim() || '';
  el.className = 'send-address-check';
  if (!address) {
    el.textContent = '';
    return;
  }
  const result = describeRecipient({
    chain,
    address,
    own: session.ownAddresses(chain),
    previous: session.previousRecipients(chain),
  });
  el.textContent = result.key ? t(result.key) : '';
  if (result.tone && result.tone !== 'idle') el.classList.add(`send-address-check--${result.tone}`);
}

export async function refreshSendFee() {
  const fee = $('send-fee-preview');
  if (!fee) return;
  const kind = $('tx-asset')?.dataset.kind || 'plp';
  const gen = ++session.feeQuoteGen;
  if (kind === 'gram') {
    fee.textContent = t('send.feeAbout', { fee: GRAM_NATIVE_FEE });
    return;
  }
  if (kind === 'jetton') {
    fee.textContent = t('send.feeExact', { fee: GRAM_JETTON_FEE });
    return;
  }
  if (kind !== 'eth' && kind !== 'token') {
    const value = $('tx-fee')?.value.trim();
    fee.textContent = value ? `${value} μPLP` : '-';
    return;
  }
  fee.textContent = t('send.feeLoading');
  try {
    const quote = await quoteSepoliaMaxFee({
      token: kind === 'token',
      from: session.networkAssets.ethereum.address || '',
      to: $('tx-to')?.value.trim() || '',
      endpoint: session.savedEndpoint('sepolia-rpc-url'),
    });
    if (gen !== session.feeQuoteGen) return;
    fee.textContent = t('send.feeUpTo', { fee: quote.display });
    fee.dataset.quote = quote.display;
  } catch {
    if (gen !== session.feeQuoteGen) return;
    fee.textContent = t('send.networkFeeEth');
    delete fee.dataset.quote;
  }
}

export function applyReceipt(receipt) {
  if (!receipt) return;
  const status = $('send-tx-status');
  if (status) status.textContent = receipt.status === 'failed' ? t('send.statusFailed') : t('send.statusConfirmed');
  const fee = $('send-tx-fee');
  if (fee && receipt.display) fee.textContent = receipt.display;
  const feeDt = fee?.previousElementSibling;
  if (feeDt && receipt.display) feeDt.textContent = t('send.feePaid');
  if (session.sendStep === 'result' && session.sendResultOk && receipt.status !== 'failed') {
    const sub = $('send-outcome-sub');
    if (sub) sub.textContent = t('send.successConfirmed');
  }
  if (session.sendStep === 'result' && receipt.status === 'failed') {
    showSendResult({ ok: false, message: t('send.statusFailed') });
  }
}

export async function watchChainReceipt(kind, hash) {
  const watch = ++session.receiptWatch;
  const endpoint = kind === 'eth' || kind === 'token' ? session.savedEndpoint('sepolia-rpc-url') : session.savedEndpoint('ton-rpc-url');
  for (let attempt = 0; attempt < 8; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    if (watch !== session.receiptWatch) return;
    try {
      const receipt =
        kind === 'eth' || kind === 'token'
          ? await readSepoliaReceipt(hash, endpoint)
          : await readGramReceipt(hash, endpoint);
      if (watch !== session.receiptWatch) return;
      if (!receipt) continue;
      session.applyReceipt(receipt);
      return;
    } catch {
      /* The transfer stays submitted until a receipt exists. */
    }
  }
}

export function prepareSendScreen(spec) {
  const chain = spec.kind !== 'plp';
  $('tab-send')?.classList.toggle('send-screen--chain', chain);
  const txAsset = $('tx-asset');
  if (txAsset) {
    txAsset.value = spec.symbol;
    txAsset.dataset.kind = spec.kind;
    txAsset.dataset.symbol = spec.symbol;
    txAsset.dataset.decimals = spec.decimals == null ? '' : String(spec.decimals);
    txAsset.dataset.contract = spec.contract || '';
    txAsset.dataset.jettonWallet = spec.jettonWallet || '';
  }
  const display = $('send-asset-display');
  if (display) display.textContent = spec.symbol;
  const amountLabel = $('send-amount-label');
  if (amountLabel) amountLabel.textContent = chain ? t('send.amountOf', { symbol: spec.symbol }) : t('send.amount');
  const hint = $('send-chain-hint');
  if (hint) {
    hint.textContent = chain ? t('send.chainHint') : '';
    hint.classList.toggle('hidden', !chain);
  }
  const to = $('tx-to');
  if (to) to.placeholder = spec.kind === 'eth' || spec.kind === 'token' ? '0x…' : spec.kind === 'plp' ? 'Px…' : 'UQ…';
  const amount = $('tx-amount');
  if (amount) {
    if (chain) amount.value = '';
    else if (!amount.value.trim()) amount.value = '0.001';
  }
  const fee = $('send-fee-preview');
  if (fee) fee.textContent = '-';
  void session.refreshSendFee();
  session.paintAddressCheck();
  const icon = document.querySelector('.send-hero-icon');
  if (icon) icon.innerHTML = assetIconMarkup(spec.symbol, { logo: spec.logo });
  if ($('send-err')) $('send-err').textContent = '';
  $('send-tx-details')?.classList.add('hidden');
  session.updateMemoFieldVisibility();
  resetSendStep();
}

function feePreviewLabel(kind) {
  if (kind === 'eth' || kind === 'token') {
    return $('send-fee-preview')?.textContent || t('send.networkFeeEth');
  }
  if (kind === 'jetton') return t('send.feeExact', { fee: GRAM_JETTON_FEE });
  if (kind === 'gram') return t('send.feeAbout', { fee: GRAM_NATIVE_FEE });
  const value = $('tx-fee')?.value.trim();
  return value ? `${value} μPLP` : '-';
}

function renderSendReviewPanel(draft) {
  const symbol = draft.symbol || 'PLP';
  $('send-review-amount').textContent = `${draft.amount} ${symbol}`;
  $('send-review-to').textContent = shortAddress(draft.to, 8, 6);
  $('send-review-to').title = draft.to;
  $('send-review-from').textContent = shortAddress(draft.from, 8, 6);
  $('send-review-from').title = draft.from;
  $('send-review-asset').textContent = symbol;
  $('send-review-fee').textContent = draft.feeLabel;
  const memoRow = $('send-review-memo-row');
  if (draft.memo) {
    memoRow?.classList.remove('hidden');
    if ($('send-review-memo')) $('send-review-memo').textContent = draft.memo;
  } else {
    memoRow?.classList.add('hidden');
  }
}

export async function validateSendCompose() {
  const wid = $('wallet-select').value;
  const wallets = await api({ method: 'listWallets' });
  const w = wallets.find((x) => x.id === wid);
  if (!w) return { ok: false, error: t('send.selectAccount') };

  const to = $('tx-to').value.trim();
  if (!to) return { ok: false, error: t('send.recipientRequired') };

  const txAsset = $('tx-asset');
  const kind = txAsset?.dataset.kind || 'plp';
  const symbol = txAsset?.dataset.symbol || txAsset?.value || 'PLP';
  const amount = $('tx-amount').value.trim();
  if (!/^\d+([.,]\d+)?$/.test(amount) || Number(amount.replace(',', '.')) <= 0) {
    return { ok: false, error: t('send.invalidAmount') };
  }

  const chain = sendChainName(kind);
  const check = describeRecipient({
    chain,
    address: to,
    own: ownAddresses(chain),
    previous: previousRecipients(chain),
  });
  paintAddressCheck();
  if (!check.ok) return { ok: false, error: t(check.key || 'send.recipientRequired') };

  let from = w.address;
  if (kind === 'eth' || kind === 'token') from = session.networkAssets.ethereum.address || from;
  if (kind === 'gram' || kind === 'jetton') from = session.networkAssets.ton.address || from;

  if (kind === 'plp') {
    const { feeSpendable } = await session.syncSendAccountState(w.address);
    const feeUplp = Number($('tx-fee').value.trim());
    if (!Number.isFinite(feeUplp) || feeUplp < 1) {
      return { ok: false, error: t('send.invalidFee') };
    }
    if (feeUplp > feeSpendable) {
      return {
        ok: false,
        error: t('send.insufficientFee', {
          required: String(feeUplp),
          available: String(feeSpendable),
        }),
      };
    }
    const nonce = await session.nextSigningNonce(w.address);
    if ($('tx-nonce')) $('tx-nonce').value = String(nonce);
    if (!Number.isFinite(nonce) || nonce < 0) {
      return { ok: false, error: t('send.invalidNonce') };
    }
  }

  const asset = txAsset?.value.trim() || 'PLP';
  const memoInput = $('tx-memo')?.value?.trim() || '';
  const memo = session.assetSupportsMemoTag(asset) && memoInput ? memoInput : '';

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
    feeLabel: feePreviewLabel(kind),
  };
}

export async function beginSendReview() {
  $('send-err').textContent = '';
  $('send-review-err').textContent = '';
  session.receiptWatch += 1;
  $('send-tx-details')?.classList.add('hidden');

  const validated = await validateSendCompose();
  if (!validated.ok) {
    $('send-err').textContent = validated.error;
    return;
  }

  session.sendDraft = validated;
  renderSendReviewPanel(validated);
  setSendStep('review');
}

export function showSendResult({ ok, message }) {
  session.sendResultOk = ok;
  setSendStep('result');
  const root = $('send-outcome');
  root?.classList.toggle('send-outcome--success', ok);
  root?.classList.toggle('send-outcome--fail', !ok);
  root?.classList.remove('send-outcome--pending');
  const icon = $('send-outcome-icon');
  if (icon) icon.innerHTML = ok ? SEND_SUCCESS_ICON : SEND_FAIL_ICON;
  if ($('send-outcome-title')) {
    $('send-outcome-title').textContent = ok ? t('send.successTitle') : t('send.failTitle');
  }
  if ($('send-outcome-sub')) {
    $('send-outcome-sub').textContent = message || (ok ? t('send.successSub') : t('send.failSub'));
  }
  $('btn-send-retry')?.classList.toggle('hidden', ok);
  const detailsBtn = $('btn-send-toggle-details');
  if (detailsBtn) {
    detailsBtn.classList.toggle('hidden', !ok);
    detailsBtn.textContent = t('send.showDetails');
  }
  session.sendDetailsOpen = false;
  $('send-tx-details')?.classList.add('hidden');
}

async function broadcastPlpTransfer(draft) {
  const w = draft.wallet;
  const writes = session.assetSupportsMemoTag(draft.asset) ? session.memoToWrites(draft.memo) : [];
  await session.ensureUnlocked();
  const signed = await api({
    method: 'signGatewayTx',
    params: {
      walletId: draft.wid,
      tx: {
        from: w.address,
        to: draft.to,
        asset: draft.asset,
        amount: draft.amount,
        amountIsPlp: !draft.asset || draft.asset === 'PLP' || !String(draft.asset).startsWith('Token:'),
        fee_uplp: $('tx-fee').value.trim(),
        nonce: Number($('tx-nonce')?.value),
        reads: [],
        writes,
      },
    },
  });
  const body = { ...signed };
  delete body._dual;
  const out = await api({
    method: 'rpc',
    params: {
      path: '/pg-sendtx',
      method: 'POST',
      body,
    },
  });
  if (out?.error || out?.ok === false) {
    const errText = out?.error ? String(out.error) : t('send.statusFailed');
    throw new Error(errText);
  }
  renderSendTransactionDetails(body, out);
  return { signed: body, response: out };
}

async function broadcastChainTransfer(draft) {
  const txAsset = $('tx-asset');
  const kind = draft.kind;
  await session.ensureUnlocked();
  const method = kind === 'eth' || kind === 'token' ? 'sendSepolia' : 'sendGram';
  const params = {
    walletId: draft.wid,
    to: draft.to,
    amount: draft.amount,
    symbol: txAsset?.dataset.symbol || '',
    decimals: Number(txAsset?.dataset.decimals),
  };
  if (kind === 'token') params.token = txAsset?.dataset.contract || '';
  if (kind === 'jetton') {
    params.jettonMaster = txAsset?.dataset.contract || '';
    params.jettonWallet = txAsset?.dataset.jettonWallet || '';
  }
  const out = await api({ method, params });
  const signed = {
    from: out.from,
    to: out.to,
    displayAmount: `${out.amount} ${out.asset}`,
    asset: out.asset,
    feeLabel: draft.feeLabel,
    hash: out.hash,
    kind,
  };
  renderSendTransactionDetails(signed, { status: t('send.statusSubmitted') });
  void watchChainReceipt(kind, out.hash);
  return { signed, response: out };
}

export async function confirmSendTransfer() {
  $('send-review-err').textContent = '';
  let active = session.sendDraft;
  if (!active?.wallet) {
    const validated = await validateSendCompose();
    if (!validated.ok) {
      $('send-review-err').textContent = validated.error;
      return;
    }
    session.sendDraft = validated;
    active = validated;
  }
  setSendStep('submitting');
  const confirmBtn = $('btn-send-confirm');
  if (confirmBtn) confirmBtn.disabled = true;

  try {
    if (active.kind === 'eth' || active.kind === 'token' || active.kind === 'gram' || active.kind === 'jetton') {
      await broadcastChainTransfer(active);
    } else {
      await broadcastPlpTransfer(active);
    }
    showSendResult({ ok: true });
    await session.refreshHeroBalance('send');
    if (session.currentView === 'send' && session.selectedAsset && session.assetPageData) {
      try {
        const wid2 = $('wallet-select').value;
        const wallets2 = await api({ method: 'listWallets' });
        const w2 = wallets2.find((x) => x.id === wid2);
        if (w2) {
          const profile = await session.fetchAddressProfile(w2.address);
          session.renderAssetPage(profile);
        }
      } catch {
        /* ignore refresh errors */
      }
    }
  } catch (e) {
    if (active.kind === 'plp') {
      await session.releaseSigningNonce(active.wallet.address, Number($('tx-nonce')?.value));
    }
    const message = e?.message || String(e);
    const friendly = message === 'Invalid amount' ? t('send.invalidAmount') : message;
    showSendResult({ ok: false, message: friendly });
  } finally {
    if (confirmBtn) confirmBtn.disabled = false;
  }
}

/** @deprecated use confirmSendTransfer */
export async function sendChainTransfer(wid) {
  const validated = await validateSendCompose();
  if (!validated.ok) {
    $('send-err').textContent = validated.error;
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
  validateSendCompose,
});
