import { formatUplpAsPlp, plpToUplp, MICRO_PLP_PER_PLP } from '../lib/units.js';

const TERMS_PREFIX = 'terms:';

const BRACKETS = [
  { width: 100 * MICRO_PLP_PER_PLP, peacefulBps: 50, disputeBps: 100 },
  { width: 900 * MICRO_PLP_PER_PLP, peacefulBps: 100, disputeBps: 200 },
  { width: 9000 * MICRO_PLP_PER_PLP, peacefulBps: 150, disputeBps: 300 },
  { width: Number.POSITIVE_INFINITY, peacefulBps: 200, disputeBps: 400 },
];

/** Marginal node fee in μPLP. Dispute rate is double, capped at the last bracket. */
export function dealFeeUplp(amountUplp, disputed = false) {
  const amount = Math.floor(Number(amountUplp));
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  let left = amount;
  let fee = 0;
  for (const bracket of BRACKETS) {
    if (left <= 0) break;
    const slice = Math.min(left, bracket.width);
    const bps = disputed ? bracket.disputeBps : bracket.peacefulBps;
    fee += Math.floor((slice * bps) / 10_000);
    left -= slice;
  }
  if (fee < 1) fee = 1;
  return fee;
}

export function termsWrite(text) {
  return `${TERMS_PREFIX}${String(text || '').trim()}`;
}

export function termsFromWrites(writes) {
  const list = Array.isArray(writes) ? writes : [];
  for (const entry of list) {
    const s = String(entry);
    if (s.startsWith(TERMS_PREFIX)) return s.slice(TERMS_PREFIX.length);
  }
  return '';
}

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dealAmount(deal) {
  return Number(deal?.amount ?? deal?.amountUplp ?? deal?.amount_uplp ?? 0);
}

function sameAddr(a, b) {
  return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
}

/** Matching votes Core needs for a verdict. */
export const VOTE_QUORUM = 3;

/** Count the votes Core holds for the waiting stage. `winner` is empty until three agree. */
export function tallyCasts(casts) {
  const list = Array.isArray(casts) ? casts : [];
  const fulfilled = list.filter((c) => c.verdict === 'fulfilled').length;
  const notFulfilled = list.filter((c) => c.verdict === 'not-fulfilled').length;
  let winner = '';
  if (fulfilled >= VOTE_QUORUM) winner = 'fulfilled';
  else if (notFulfilled >= VOTE_QUORUM) winner = 'not-fulfilled';
  return { fulfilled, notFulfilled, winner };
}

/**
 * What a party can do next in a dispute, from what Core holds (`GET /api/deals/{id}/panel`).
 * Core checks every one of these again; this only decides which buttons to show.
 * `terms` marks the settles that must carry the exact terms text.
 */
export function disputeActions(panel, address) {
  if (!panel || !panel.signedVerdicts || panel.status !== 'Locked') return [];
  if (!sameAddr(address, panel.creator) && !sameAddr(address, panel.beneficiary)) return [];
  const now = Number(panel.serverTime) || Math.floor(Date.now() / 1000);
  if (panel.appealed) {
    if (!panel.active) return [];
    const { winner } = tallyCasts(panel.casts);
    if (!winner) return [];
    return [{
      key: 'appealVerdict',
      outcome: winner === 'fulfilled' ? 'appeal-fulfilled' : 'appeal-not-fulfilled',
    }];
  }
  if (panel.pendingOutcome) {
    return now <= Number(panel.pendingDeadline)
      ? [{ key: 'appeal', outcome: 'appeal', terms: true, premium: true }]
      : [];
  }
  if (!panel.complained) return [{ key: 'complaint', outcome: 'complaint', terms: true }];
  if (panel.panelNoResult) {
    return panel.secondSeated
      ? [{ key: 'unresolved', outcome: 'dispute-unresolved' }]
      : [{ key: 'seatSecond', outcome: 'seat-second-panel' }];
  }
  if (!panel.active) return [];
  const { winner } = tallyCasts(panel.casts);
  if (winner) {
    return [{
      key: 'verdict',
      outcome: winner === 'fulfilled' ? 'dispute-fulfilled' : 'dispute-not-fulfilled',
    }];
  }
  if (now > Number(panel.deadline)) return [{ key: 'silent', outcome: 'panel-no-result' }];
  return [];
}

/** The volunteer's own bond from `GET /api/volunteers/roster`, with what it can do now. */
export function bondStatus(roster, address) {
  const bonds = Array.isArray(roster?.bonds) ? roster.bonds : [];
  const mine = bonds.find((b) => sameAddr(b.address, address));
  const terms = roster?.terms || {};
  if (!mine) return { state: 'none', bond: null, terms };
  if (mine.seats) return { state: 'active', bond: mine, terms };
  if (mine.seatsAt) return { state: 'maturing', bond: mine, terms };
  return { state: 'cut', bond: mine, terms };
}

export function dealTxKind(tx) {
  return String(tx?.type || tx?.tx_kind || '').toLowerCase();
}

export function isDealLock(tx) {
  const kind = dealTxKind(tx);
  if (kind === 'escrow_settle' || kind === 'escrow_cancel' || kind === 'escrow_refund') return false;
  const purpose = String(tx?.purpose || '').toLowerCase();
  const writes = Array.isArray(tx?.writes) ? tx.writes : [];
  const terms = writes.some((entry) => String(entry).startsWith(TERMS_PREFIX));
  return kind === 'escrow_lock' || purpose === 'deal' || terms;
}

export function dealRole(address, tx) {
  if (sameAddr(address, tx?.from)) return 'creator';
  if (sameAddr(address, tx?.settle_payee) || sameAddr(address, tx?.to)) return 'beneficiary';
  return '';
}

function settledIds(txs) {
  const ids = new Set();
  for (const tx of txs || []) {
    const kind = dealTxKind(tx);
    if (kind === 'escrow_settle' || kind === 'escrow_cancel' || kind === 'escrow_refund') {
      const id = tx.escrow_id || tx.escrowId || '';
      if (id) ids.add(id);
    }
  }
  return ids;
}

export function holdsFromTransactions(address, txs) {
  const closed = settledIds(txs);
  let locked = 0;
  let receivable = 0;
  for (const tx of txs || []) {
    if (!isDealLock(tx)) continue;
    const id = tx.escrow_id || tx.escrowId || '';
    if (id && closed.has(id)) continue;
    const amount = Number(tx.amount ?? tx.amount_uplp ?? tx.value ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) continue;
    const role = dealRole(address, tx);
    if (role === 'creator') locked += amount;
    else if (role === 'beneficiary') receivable += amount;
  }
  return { locked, receivable };
}

function dealsFromTransactions(address, txs) {
  const closed = settledIds(txs);
  const out = [];
  for (const tx of txs || []) {
    if (!isDealLock(tx)) continue;
    const id = tx.escrow_id || tx.escrowId || tx.hash || '';
    if (id && closed.has(id)) continue;
    const role = dealRole(address, tx);
    if (!role) continue;
    out.push({
      escrow_id: id,
      status: 'Locked',
      amount: Number(tx.amount ?? tx.amount_uplp ?? tx.value ?? 0),
      creator: tx.from || '',
      beneficiary: tx.settle_payee || tx.to || '',
      node: tx.settle_node || tx.node || '',
      terms: termsFromWrites(tx.writes),
    });
  }
  return out;
}

/** Locked deals where this wallet is the beneficiary and can Accept (settle). */
export function pendingAcceptDeals(address, txs) {
  return dealsFromTransactions(address, txs).filter((deal) => sameAddr(address, deal.beneficiary));
}

export function mergePendingAcceptDeals(address, apiDeals, txDeals) {
  const locked = [];
  for (const deal of apiDeals || []) {
    const status = String(deal.status || '').toLowerCase();
    const isLocked = status === 'locked' || deal.status === 1 || deal.status === '1';
    if (!isLocked) continue;
    const beneficiary = deal.beneficiary || deal.settle_payee || '';
    if (!sameAddr(address, beneficiary)) continue;
    locked.push({
      escrow_id: deal.escrow_id || deal.escrowId || deal.id || '',
      status: deal.status || 'Locked',
      amount: dealAmount(deal),
      creator: deal.creator || '',
      beneficiary,
      node: deal.node || deal.settle_node || '',
      terms: deal.terms || termsFromWrites(deal.writes) || '',
    });
  }
  const seen = new Set(locked.map((deal) => deal.escrow_id).filter(Boolean));
  for (const deal of txDeals || []) {
    if (!deal.escrow_id || seen.has(deal.escrow_id)) continue;
    locked.push(deal);
  }
  return locked;
}

export function createDealsController({ api, t, ensureUnlocked, nextSigningNonce, releaseSigningNonce }) {
  let address = '';
  let walletId = '';
  let mode = 'mine';
  let guarantor = '';

  function $(id) {
    return document.getElementById(id);
  }

  function setErr(msg) {
    const el = $('deals-err');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('hidden', !msg);
  }

  function setFeePreview() {
    const el = $('deal-fee-preview');
    if (!el) return;
    const raw = $('deal-amount')?.value?.trim();
    if (!raw) {
      el.textContent = '';
      return;
    }
    try {
      const uplp = plpToUplp(raw);
      const peaceful = dealFeeUplp(uplp, false);
      const dispute = dealFeeUplp(uplp, true);
      el.textContent = t('deals.feePreview', {
        peaceful: formatUplpAsPlp(peaceful),
        dispute: formatUplpAsPlp(dispute),
      });
    } catch {
      el.textContent = '';
    }
  }

  async function postSigned(tx) {
    if (ensureUnlocked) await ensureUnlocked();
    const signed = await api({
      method: 'signGatewayTx',
      params: { walletId, tx },
    });
    const body = { ...signed };
    delete body._dual;
    try {
      return await api({
        method: 'rpc',
        params: { path: '/pg-sendtx', method: 'POST', body },
      });
    } catch (e) {
      if (releaseSigningNonce) await releaseSigningNonce(tx.from, tx.nonce);
      throw e;
    }
  }

  async function accountNonce(addr) {
    if (nextSigningNonce) return nextSigningNonce(addr);
    const bal = await api({
      method: 'rpc',
      params: { path: `/pg-bal/${encodeURIComponent(addr)}` },
    });
    const n = Number(bal?.nonce);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  }

  async function loadGuarantor() {
    const el = $('deal-node');
    guarantor = '';
    try {
      const stats = await api({
        method: 'rpc',
        params: { path: '/api/stats' },
      });
      guarantor = String(stats?.operatorWallet || '').trim();
    } catch {
      guarantor = '';
    }
    if (el) el.textContent = guarantor || t('deals.noGuarantor');
  }

  async function loadMine() {
    const list = $('deals-list');
    if (!list || !address) return;
    list.innerHTML = `<p class="home-watch-empty">${esc(t('deals.loading'))}</p>`;
    let apiDeals = [];
    let txDeals = [];
    try {
      const data = await api({
        method: 'rpc',
        params: { path: `/api/deals?address=${encodeURIComponent(address)}` },
      });
      apiDeals = Array.isArray(data) ? data : data?.deals || data?.escrows || [];
    } catch {
      apiDeals = [];
    }
    try {
      const txRes = await api({
        method: 'rpc',
        params: { path: `/pg-alltx/${encodeURIComponent(address)}` },
      });
      const txs = Array.isArray(txRes) ? txRes : txRes?.transactions || [];
      txDeals = dealsFromTransactions(address, txs);
    } catch {
      txDeals = [];
    }
    const seen = new Set(apiDeals.map((deal) => deal.escrow_id || deal.escrowId || deal.id || ''));
    const deals = apiDeals.concat(txDeals.filter((deal) => deal.escrow_id && !seen.has(deal.escrow_id)));
    renderMine(list, deals);
  }

  function renderMine(list, deals) {
    if (!deals.length) {
      list.innerHTML = `<p class="home-watch-empty">${esc(t('deals.empty'))}</p>`;
      return;
    }
    list.innerHTML = '';
    for (const deal of deals) {
      const id = deal.escrow_id || deal.escrowId || deal.id || '';
      const status = deal.status || '';
      const amount = dealAmount(deal);
      const creator = deal.creator || '';
      const beneficiary = deal.beneficiary || deal.settle_payee || '';
      const node = deal.node || deal.settle_node || '';
      const terms = deal.terms || termsFromWrites(deal.writes) || '';
      const locked = String(status).toLowerCase() === 'locked' || status === 1 || status === '1';
      const row = document.createElement('article');
      row.className = 'card-solid deal-card';
      const actions = [];
      const party = sameAddr(address, beneficiary) || sameAddr(address, creator);
      if (locked && sameAddr(address, beneficiary)) {
        actions.push(`<button type="button" class="btn btn-primary" data-deal-act="accept" data-deal-id="${esc(id)}">${esc(t('deals.accept'))}</button>`);
      }
      row.innerHTML = `
        <p class="deal-card-status">${esc(status || t('deals.unknownStatus'))}</p>
        <p class="deal-card-amount mono">${esc(formatUplpAsPlp(amount))} PLP</p>
        <p class="deal-card-terms">${esc(terms || t('deals.noTerms'))}</p>
        ${locked ? `<p class="deal-card-note">${esc(t('deals.lockedHint'))}</p>` : ''}
        <p class="deal-card-meta mono">${esc(id)}</p>
        <div class="btn-row">${actions.join('')}</div>
        ${locked && party ? '<div data-dispute></div>' : ''}
      `;
      row.dataset.payload = JSON.stringify({
        id,
        amount,
        creator,
        beneficiary,
        node,
        terms,
      });
      list.appendChild(row);
      if (locked && party && id) void hydrateDispute(row, id);
    }
  }

  function fmtTime(unix) {
    const n = Number(unix);
    if (!Number.isFinite(n) || n <= 0) return '';
    return new Date(n * 1000).toLocaleString();
  }

  async function getJson(path) {
    return api({ method: 'rpc', params: { path } });
  }

  async function loadVolunteer() {
    const status = $('vol-status');
    const list = $('deals-volunteer-list');
    if (!list || !status || !address) return;
    list.innerHTML = `<p class="home-watch-empty">${esc(t('deals.loading'))}</p>`;
    let roster = null;
    try {
      roster = await getJson('/api/volunteers/roster');
    } catch (e) {
      status.innerHTML = `<p class="home-watch-empty">${esc(e.message || t('deals.unavailable'))}</p>`;
      list.innerHTML = '';
      return;
    }
    renderBond(status, bondStatus(roster, address));
    try {
      const data = await getJson(`/api/deals/assigned?address=${encodeURIComponent(address)}`);
      renderAssigned(list, Array.isArray(data?.deals) ? data.deals : [], data?.serverTime);
    } catch (e) {
      list.innerHTML = `<p class="home-watch-empty">${esc(e.message || t('deals.unavailable'))}</p>`;
    }
  }

  function renderBond(el, st) {
    const bondPlp = formatUplpAsPlp(st.terms.bondUplp || 0);
    const slashPlp = formatUplpAsPlp(st.terms.slashUplp || 0);
    const days = Math.round((st.terms.voteWindow || 0) / 86400);
    const rules = `<p class="deal-card-note">${esc(t('deals.bondRules', { slash: slashPlp, days: String(days) }))}</p>`;
    let body = '';
    if (st.state === 'none') {
      body = `
        <p class="deal-card-status">${esc(t('deals.bondNone'))}</p>
        ${rules}
        <div class="btn-row"><button type="button" class="btn btn-primary" data-vol-act="bond">${esc(t('deals.bondLock', { amount: bondPlp }))}</button></div>`;
    } else {
      const left = formatUplpAsPlp(st.bond.amount);
      const stateLine =
        st.state === 'active'
          ? t('deals.bondActive', { amount: left })
          : st.state === 'maturing'
            ? t('deals.bondMaturing', { amount: left, when: fmtTime(st.bond.seatsAt) })
            : t('deals.bondCut', { amount: left });
      body = `
        <p class="deal-card-status">${esc(stateLine)}</p>
        ${rules}
        <div class="btn-row"><button type="button" class="btn btn-secondary" data-vol-act="unbond" data-bond-id="${esc(st.bond.escrowId)}" data-bond-amount="${esc(String(st.bond.amount))}">${esc(t('deals.bondWithdraw'))}</button></div>`;
    }
    el.innerHTML = body;
  }

  function renderAssigned(list, items, serverTime) {
    if (!items.length) {
      list.innerHTML = `<p class="home-watch-empty">${esc(t('deals.noCases'))}</p>`;
      return;
    }
    list.innerHTML = '';
    for (const item of items) {
      const card = document.createElement('article');
      card.className = 'card-solid deal-card';
      const closed = Number(serverTime) > Number(item.deadline);
      const voted = item.voted
        ? `<p class="deal-card-note">${esc(t('deals.youVoted', { verdict: verdictLabel(item.voted) }))}</p>`
        : closed
          ? `<p class="deal-card-note">${esc(t('deals.votingClosed'))}</p>`
          : `<div class="btn-row">
              <button type="button" class="btn btn-primary" data-vol="fulfilled">${esc(t('deals.fulfilled'))}</button>
              <button type="button" class="btn btn-secondary" data-vol="not-fulfilled">${esc(t('deals.notFulfilled'))}</button>
            </div>`;
      card.innerHTML = `
        <p class="deal-card-meta mono">${esc(item.escrowId)}</p>
        <p class="deal-card-terms">${esc(item.terms || t('deals.noTerms'))}</p>
        <p class="deal-card-note">${esc(t('deals.voteUntil', { when: fmtTime(item.deadline) }))}</p>
        ${voted}
      `;
      card.dataset.payload = JSON.stringify({
        escrowId: item.escrowId,
        stage: item.stage,
        termsHash: item.termsHash,
      });
      list.appendChild(card);
    }
  }

  function verdictLabel(v) {
    return v === 'fulfilled' ? t('deals.fulfilled') : t('deals.notFulfilled');
  }

  /** A volunteer's vote is one signed tx. It names no amount and no party. */
  async function castVote(payload, verdict) {
    setErr('');
    if (ensureUnlocked) await ensureUnlocked();
    const signed = await api({
      method: 'signDealVote',
      params: {
        walletId,
        vote: {
          escrowId: payload.escrowId,
          stage: payload.stage,
          termsHash: payload.termsHash,
          verdict,
        },
      },
    });
    const nonce = await accountNonce(address);
    await postSigned({
      from: address,
      to: address,
      asset: 'PLP',
      amount: 1,
      amountIsPlp: false,
      fee_uplp: 1,
      nonce,
      reads: [],
      writes: [signed.write],
      escrow: {
        tx_kind: 'escrow_settle',
        escrow_id: payload.escrowId,
        purpose: 'deal',
        settle_outcome_key: 'cast',
      },
    });
  }

  async function postVolunteerTx(path, tx) {
    if (ensureUnlocked) await ensureUnlocked();
    const signed = await api({ method: 'signGatewayTx', params: { walletId, tx } });
    const body = { transaction: { ...signed } };
    delete body.transaction._dual;
    try {
      return await api({ method: 'rpc', params: { path, method: 'POST', body } });
    } catch (e) {
      if (releaseSigningNonce) await releaseSigningNonce(tx.from, tx.nonce);
      throw e;
    }
  }

  async function bondVolunteer() {
    setErr('');
    const roster = await getJson('/api/volunteers/roster');
    const bondUplp = Number(roster?.terms?.bondUplp);
    if (!Number.isFinite(bondUplp) || bondUplp <= 0) throw new Error(t('deals.unavailable'));
    const nonce = await accountNonce(address);
    const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 12);
    await postVolunteerTx('/api/volunteers/lock', {
      from: address,
      to: address,
      asset: 'PLP',
      amount: bondUplp,
      amountIsPlp: false,
      fee_uplp: 1,
      nonce,
      reads: [],
      writes: [],
      escrow: {
        tx_kind: 'escrow_lock',
        escrow_id: `volunteer-bond:${address}:${suffix}`,
        purpose: 'volunteer',
        settle_payee: address,
      },
    });
  }

  async function unbondVolunteer(bondId, amountUplp) {
    setErr('');
    const nonce = await accountNonce(address);
    await postVolunteerTx('/api/volunteers/unbond', {
      from: address,
      to: address,
      asset: 'PLP',
      amount: Number(amountUplp),
      amountIsPlp: false,
      fee_uplp: 1,
      nonce,
      reads: [],
      writes: [],
      escrow: {
        tx_kind: 'escrow_settle',
        escrow_id: bondId,
        purpose: 'volunteer',
        settle_payee: address,
        settle_outcome_key: 'unbond',
      },
    });
  }

  /** Dispute buttons for one deal, from what Core holds. Legacy deals have none. */
  async function hydrateDispute(row, id) {
    const box = row.querySelector('[data-dispute]');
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
    if (panel.appealed) lines.push(t('deals.stateAppeal'));
    else if (panel.pendingOutcome) {
      lines.push(t('deals.statePending', {
        verdict: panel.pendingOutcome === 'dispute-fulfilled' ? t('deals.fulfilled') : t('deals.notFulfilled'),
        when: fmtTime(panel.pendingDeadline),
      }));
    } else if (panel.panelNoResult) lines.push(t('deals.stateSilent'));
    else if (panel.complained) lines.push(t('deals.stateVoting', {
      voted: String(tally.fulfilled + tally.notFulfilled),
      when: fmtTime(panel.deadline),
    }));
    const buttons = actions.map(
      (a) => `<button type="button" class="btn btn-secondary" data-dispute-act="${esc(a.outcome)}" data-dispute-terms="${a.terms ? '1' : ''}" data-dispute-premium="${a.premium ? '1' : ''}">${esc(t(`deals.act.${a.key}`))}</button>`,
    );
    box.innerHTML = `${lines.map((l) => `<p class="deal-card-note">${esc(l)}</p>`).join('')}<div class="btn-row">${buttons.join('')}</div>`;
    box.dataset.panel = JSON.stringify({
      id,
      amount: panel.amount,
      creator: panel.creator,
      beneficiary: panel.beneficiary,
      node: panel.node,
      terms: panel.terms,
    });
  }

  async function submitDisputeAction(outcome, withTerms, payload) {
    setErr('');
    const nonce = await accountNonce(address);
    await postSigned({
      from: address,
      to: sameAddr(address, payload.creator) ? payload.beneficiary : payload.creator,
      asset: 'PLP',
      amount: Number(payload.amount),
      amountIsPlp: false,
      fee_uplp: 1,
      nonce,
      reads: [],
      writes: withTerms ? [termsWrite(payload.terms)] : [],
      escrow: {
        tx_kind: 'escrow_settle',
        escrow_id: payload.id,
        purpose: 'deal',
        settle_payee: payload.beneficiary,
        settle_node: payload.node,
        settle_outcome_key: outcome,
      },
    });
  }

  async function submitDealAction(act, payload) {
    if (act === 'cancel') throw new Error(t('deals.lockedHint'));
    const nonce = await accountNonce(address);
    const common = {
      from: address,
      asset: 'PLP',
      amount: payload.amount,
      amountIsPlp: false,
      fee_uplp: 1,
      nonce,
      reads: [],
      writes: [],
      escrow: {
        tx_kind: act === 'lock' ? 'escrow_lock' : 'escrow_settle',
        escrow_id: payload.id,
        purpose: 'deal',
        settle_payee: payload.beneficiary,
        settle_node: payload.node,
      },
    };
    if (act === 'accept') common.escrow.settle_outcome_key = 'accept';
    common.to = act === 'accept' ? payload.creator || payload.beneficiary : payload.beneficiary || payload.creator;
    await postSigned(common);
  }

  async function createDeal() {
    setErr('');
    const beneficiary = $('deal-beneficiary')?.value?.trim();
    const node = guarantor;
    const terms = $('deal-terms')?.value?.trim();
    const days = Number($('deal-days')?.value || 7);
    let amountUplp;
    try {
      amountUplp = plpToUplp($('deal-amount')?.value?.trim());
    } catch (e) {
      setErr(e.message);
      return;
    }
    if (!node) {
      setErr(t('deals.noGuarantor'));
      return;
    }
    if (!beneficiary || !terms) {
      setErr(t('deals.required'));
      return;
    }
    if (!Number.isFinite(days) || days < 1) {
      setErr(t('deals.badDays'));
      return;
    }
    const id = crypto.randomUUID().replace(/-/g, '');
    const expiresAt = Math.floor(Date.now() / 1000) + Math.floor(days * 86400);
    const nonce = await accountNonce(address);
    await postSigned({
      from: address,
      to: beneficiary,
      asset: 'PLP',
      amount: amountUplp,
      amountIsPlp: false,
      fee_uplp: 1,
      nonce,
      reads: [],
      writes: [termsWrite(terms)],
      escrow: {
        tx_kind: 'escrow_lock',
        escrow_id: id,
        purpose: 'deal',
        expires_at: expiresAt,
        settle_payee: beneficiary,
        settle_node: node,
      },
    });
    $('deal-terms').value = '';
    $('deal-amount').value = '';
    setFeePreview();
    await loadMine();
  }

  function showMode(next) {
    mode = next;
    $('deals-pane-mine')?.classList.toggle('hidden', mode !== 'mine');
    $('deals-pane-volunteer')?.classList.toggle('hidden', mode !== 'volunteer');
    document.querySelectorAll('[data-deals-mode]').forEach((btn) => {
      const on = btn.dataset.dealsMode === mode;
      btn.classList.toggle('home-asset-tab', true);
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function bind() {
    $('deal-amount')?.addEventListener('input', setFeePreview);
    $('btn-deal-create')?.addEventListener('click', () => {
      void createDeal().catch((e) => setErr(e.message || String(e)));
    });
    document.querySelectorAll('[data-deals-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        showMode(btn.dataset.dealsMode);
        if (btn.dataset.dealsMode === 'volunteer') void loadVolunteer();
        else void loadMine();
      });
    });
    $('deals-list')?.addEventListener('click', (e) => {
      const dispute = e.target.closest('[data-dispute-act]');
      if (dispute) {
        const box = dispute.closest('[data-dispute]');
        const payload = JSON.parse(box?.dataset.panel || '{}');
        const premium = dispute.dataset.disputePremium
          ? ` ${t('deals.appealCost', {
              amount: formatUplpAsPlp(dealFeeUplp(payload.amount, true) - dealFeeUplp(payload.amount, false)),
            })}`
          : '';
        if (!window.confirm(`${dispute.textContent.trim()}?${premium}`)) return;
        void submitDisputeAction(dispute.dataset.disputeAct, Boolean(dispute.dataset.disputeTerms), payload)
          .then(() => loadMine())
          .catch((err) => setErr(err.message || String(err)));
        return;
      }
      const btn = e.target.closest('[data-deal-act]');
      if (!btn) return;
      const card = btn.closest('[data-payload]');
      const payload = JSON.parse(card?.dataset.payload || '{}');
      void submitDealAction(btn.dataset.dealAct, payload)
        .then(() => loadMine())
        .catch((err) => setErr(err.message || String(err)));
    });
    $('deals-pane-volunteer')?.addEventListener('click', (e) => {
      const vote = e.target.closest('[data-vol]');
      if (vote) {
        const payload = JSON.parse(vote.closest('[data-payload]')?.dataset.payload || '{}');
        void castVote(payload, vote.dataset.vol)
          .then(() => loadVolunteer())
          .catch((err) => setErr(err.message || String(err)));
        return;
      }
      const act = e.target.closest('[data-vol-act]');
      if (!act) return;
      const run =
        act.dataset.volAct === 'bond'
          ? bondVolunteer()
          : unbondVolunteer(act.dataset.bondId, act.dataset.bondAmount);
      void run.then(() => loadVolunteer()).catch((err) => setErr(err.message || String(err)));
    });
  }

  return {
    bind,
    setAccount(nextAddress, nextWalletId) {
      address = nextAddress || '';
      walletId = nextWalletId || '';
    },
    refresh() {
      const nodeReady = loadGuarantor();
      if (mode === 'volunteer') return nodeReady.then(() => loadVolunteer());
      return nodeReady.then(() => loadMine());
    },
    async acceptPending(payload) {
      setErr('');
      await submitDealAction('accept', payload);
      await loadMine();
    },
    async listPendingAccept() {
      if (!address) return [];
      let apiDeals = [];
      try {
        const data = await api({
          method: 'rpc',
          params: { path: `/api/deals?address=${encodeURIComponent(address)}` },
        });
        apiDeals = Array.isArray(data) ? data : data?.deals || data?.escrows || [];
      } catch {
        apiDeals = [];
      }
      let txDeals = [];
      try {
        const txRes = await api({
          method: 'rpc',
          params: { path: `/pg-alltx/${encodeURIComponent(address)}` },
        });
        const txs = Array.isArray(txRes) ? txRes : txRes?.transactions || [];
        txDeals = pendingAcceptDeals(address, txs);
      } catch {
        txDeals = pendingAcceptDeals(address, []);
      }
      return mergePendingAcceptDeals(address, apiDeals, txDeals);
    },
  };
}
