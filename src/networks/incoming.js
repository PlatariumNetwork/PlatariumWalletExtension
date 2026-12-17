/**
 * Remembers which incoming transfers were already announced.
 * The first observation of an address is stored and not notified.
 */
import { freshIncoming } from '../popup/daily.js';

const SEEN_KEY = 'platariumSeenIncoming';

export async function takeFreshIncoming(scope, rows) {
  const stored = await chrome.storage.local.get(SEEN_KEY);
  const book = stored?.[SEEN_KEY] && typeof stored[SEEN_KEY] === 'object' ? { ...stored[SEEN_KEY] } : {};
  const prior = Object.prototype.hasOwnProperty.call(book, scope) ? book[scope] : null;
  const { fresh, seen } = freshIncoming(rows, prior);
  book[scope] = seen;
  await chrome.storage.local.set({ [SEEN_KEY]: book });
  return fresh.slice(0, 3);
}
