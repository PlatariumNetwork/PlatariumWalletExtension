/** Hidden balances and the zero-balance switch. */
import { session } from './session.js';
import { $ } from './dom.js';
import { t } from '../i18n/index.js';

export function rowAmountText(row) {
  if (row?.display != null && row.display !== '') return String(row.display);
  if (typeof row?.balance === 'number') return String(row.balance);
  return '';
}

export function isZeroAmount(value) {
  const text = String(value ?? '').replace(/,/g, '').trim();
  if (!/^-?\d+(\.\d+)?$/.test(text)) return false;
  return Number(text) === 0;
}

export function maskAssetBalances(rows) {
  if (!session.balancesHidden) return rows;
  return rows.map((row) => ({
    ...row,
    display: '****',
    fiat: row.fiat ? '****' : undefined,
  }));
}

export function syncBalancePrivacy() {
  const btn = $('btn-hide-balances');
  if (btn) {
    const key = session.balancesHidden ? 'home.showBalances' : 'home.hideBalances';
    btn.setAttribute('aria-pressed', session.balancesHidden ? 'true' : 'false');
    btn.setAttribute('data-i18n-aria', key);
    btn.setAttribute('aria-label', t(key));
    btn.title = t(key);
  }
  const zero = $('toggle-zero-assets');
  if (zero) {
    zero.checked = session.showZeroAssets;
    const key = session.showZeroAssets ? 'home.hideZero' : 'home.showZero';
    zero.setAttribute('aria-label', t(key));
    zero.title = t(key);
  }
}
Object.assign(session, {
  rowAmountText,
  isZeroAmount,
  maskAssetBalances,
  syncBalancePrivacy,
});
