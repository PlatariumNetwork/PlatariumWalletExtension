/** When a balance may hit the network. Passive hooks reuse a fresh snapshot. */

export const BALANCE_HOOKS = {
  manual: { force: true },
  account: { force: true },
  rpc: { force: true },
  send: { force: true },
  unlock: { maxAgeMs: 120_000 },
  visible: { maxAgeMs: 120_000 },
  navigate: { maxAgeMs: null },
};

export function shouldFetchBalance(hook, savedAt, now = Date.now()) {
  const rule = BALANCE_HOOKS[hook] || BALANCE_HOOKS.visible;
  if (rule.force) return true;
  if (rule.maxAgeMs == null) return false;
  if (!savedAt) return true;
  return now - savedAt >= rule.maxAgeMs;
}
