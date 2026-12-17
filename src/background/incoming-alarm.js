import { defaultRpc } from '../wallet-core.js';
import { setLocale, t } from '../i18n/index.js';
import { fetchSepoliaAssets, readSepoliaHistory } from '../networks/sepolia.js';
import { fetchTonJettons, fetchTonTestnetHistory } from '../networks/testnet-balances.js';
import { plpIncomingRows } from '../popup/daily.js';
import { takeFreshIncoming } from '../networks/incoming.js';

const NOTIFICATION_ICON = chrome.runtime.getURL('assets/platarium-wallet-logo.png');

async function notifyIncoming(row) {
  if (!chrome.notifications?.create) return;
  const amount = `${row.display || ''} ${row.unit || ''}`.trim();
  if (!amount) return;
  await chrome.notifications.create(`platarium-in-${crypto.randomUUID()}`, {
    type: 'basic',
    iconUrl: NOTIFICATION_ICON,
    title: t('incoming.title'),
    message: t('incoming.body', { amount }),
    priority: 1,
  });
}

async function announceScope(scope, rows) {
  const fresh = await takeFreshIncoming(scope, rows);
  for (const row of fresh) await notifyIncoming(row);
}

async function pollIncoming() {
  try {
    const stored = await chrome.storage.local.get(['platariumWatch', 'settings']);
    const watch = stored?.platariumWatch || {};
    const settings = stored?.settings || {};
    if (settings.locale) setLocale(settings.locale);
    if (watch.ethereum) {
      try {
        const history = await readSepoliaHistory(watch.ethereum, { endpoint: settings.sepoliaRpcUrl });
        const assets = await fetchSepoliaAssets(watch.ethereum);
        await announceScope(`eth:${watch.ethereum}`, [...(history.rows || []), ...(assets.rows || [])]);
      } catch {
        /* the next alarm tries again */
      }
    }
    if (watch.ton) {
      try {
        const native = await fetchTonTestnetHistory(watch.ton, { endpoint: settings.tonRpcUrl });
        const jettons = await fetchTonJettons(watch.ton, { endpoint: settings.tonRpcUrl });
        await announceScope(`gram:${watch.ton}`, [...(native || []), ...(jettons.rows || [])]);
      } catch {
        /* the next alarm tries again */
      }
    }
    if (watch.platarium) {
      try {
        const base = String(settings.rpcBaseUrl || defaultRpc()).replace(/\/$/, '');
        const res = await fetch(`${base}/pg-alltx/${encodeURIComponent(watch.platarium)}`);
        if (res.ok) {
          const body = await res.json();
          const txs = Array.isArray(body) ? body : body?.transactions || [];
          await announceScope(`plp:${watch.platarium}`, plpIncomingRows(watch.platarium, txs));
        }
      } catch {
        /* the gateway can be down without hiding chain receipts */
      }
    }
  } catch {
    /* a storage failure must not kill the service worker */
  }
}

/** Poll incoming transfers. A missing alarms permission must not kill the worker. */
export function armIncomingWatch() {
  try {
    const alarms = chrome.alarms;
    if (!alarms?.create || !alarms?.onAlarm?.addListener) return;
    if (!globalThis.__platariumIncomingHook) {
      globalThis.__platariumIncomingHook = true;
      alarms.onAlarm.addListener((alarm) => {
        if (alarm?.name !== 'platarium-incoming') return;
        void pollIncoming();
      });
    }
    const created = alarms.create('platarium-incoming', { periodInMinutes: 3 });
    if (created && typeof created.catch === 'function') created.catch(() => {});
  } catch {
    /* incoming checks stay off when the alarms permission is missing */
  }
}
