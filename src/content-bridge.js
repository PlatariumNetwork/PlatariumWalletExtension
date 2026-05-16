/**
 * Content script: injects window.platarium (page context) + bridges page ↔ extension API.
 * Wallet UI lives in Chrome Side Panel (manifest side_panel), not injected here.
 */
(function () {
  const G = globalThis;

  const CHANNEL = 'platarium_wallet_channel';

  if (!G.__PLATARIUM_INPAGE__) {
    G.__PLATARIUM_INPAGE__ = true;
    const tag = document.createElement('script');
    tag.src = chrome.runtime.getURL('inpage.js');
    tag.onload = () => tag.remove();
    (document.documentElement || document.head).appendChild(tag);
  }

  if (!G.__PLATARIUM_MSG_BRIDGE__) {
    G.__PLATARIUM_MSG_BRIDGE__ = true;
    window.addEventListener('message', (ev) => {
      if (ev.source !== window || ev.data?.channel !== CHANNEL || ev.data?.dir !== 'page') {
        return;
      }
      chrome.runtime.sendMessage(
        { type: 'platarium_api', payload: ev.data.payload },
        (resp) => {
          if (chrome.runtime.lastError) {
            window.postMessage(
              {
                channel: CHANNEL,
                dir: 'ext',
                id: ev.data.id,
                ok: false,
                error: chrome.runtime.lastError.message,
              },
              '*',
            );
            return;
          }
          window.postMessage(
            {
              channel: CHANNEL,
              dir: 'ext',
              id: ev.data.id,
              ok: resp?.ok,
              result: resp?.result,
              error: resp?.error,
            },
            '*',
          );
        },
      );
    });
  }
})();
