/** Gateway status and balance probes on the network screen. */
import { session } from './session.js';
import { $ } from './dom.js';

export async function runDiagnosticsOutput(run) {
  const el = $('network-out');
  if (!el) return;
  const isFirstShow = el.classList.contains('hidden');
  if (!isFirstShow) {
    el.classList.add('code-block--loading');
    el.setAttribute('aria-busy', 'true');
  }
  try {
    el.textContent = await run();
    el.classList.remove('hidden');
  } catch (e) {
    el.textContent = e.message || String(e);
    el.classList.remove('hidden');
  } finally {
    el.classList.remove('code-block--loading');
    el.setAttribute('aria-busy', 'false');
  }
}
Object.assign(session, {
  runDiagnosticsOutput,
});
