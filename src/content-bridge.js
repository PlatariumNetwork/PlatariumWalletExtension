/**
 * Content script: injects window.platarium (page context) + bridges page ↔ extension API.
 * Wallet UI lives in Chrome Side Panel (manifest side_panel), not injected here.
 */
(function () {
  const G = globalThis;

  const CHANNEL = 'platarium_wallet_channel';

  document.documentElement.dataset.platariumExtensionId = chrome.runtime.id;

  if (!G.__PLATARIUM_INPAGE__) {
    G.__PLATARIUM_INPAGE__ = true;
    const tag = document.createElement('script');
    tag.src = chrome.runtime.getURL('inpage.js');
    tag.onload = () => tag.remove();
    (document.documentElement || document.head).appendChild(tag);
  }

  function reply(id, resp, transportError) {
    window.postMessage(
      {
        channel: CHANNEL,
        dir: 'ext',
        id,
        ok: transportError ? false : Boolean(resp?.ok),
        result: resp?.result,
        error: transportError || resp?.error,
      },
      '*',
    );
  }

  function forwardPageRequest(id, payload) {
    chrome.runtime.sendMessage({ type: 'platarium_api', payload }, (resp) => {
      const last = chrome.runtime.lastError;
      if (last) {
        reply(id, null, last.message);
        return;
      }
      reply(id, resp);
    });
  }

  if (!G.__PLATARIUM_MSG_BRIDGE__) {
    G.__PLATARIUM_MSG_BRIDGE__ = true;
    window.addEventListener('platarium-wallet-open', () => {
      chrome.runtime.sendMessage(
        { type: 'platarium_api', payload: { method: 'openWalletPanel', params: {} } },
        () => {
          void chrome.runtime.lastError;
        },
      );
    });

    window.addEventListener('message', (ev) => {
      if (ev.source !== window || ev.data?.channel !== CHANNEL || ev.data?.dir !== 'page') {
        return;
      }
      forwardPageRequest(ev.data.id, ev.data.payload);
    });
  }
})();
