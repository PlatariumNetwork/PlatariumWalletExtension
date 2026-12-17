const CHANNEL = 'platarium_wallet_channel';

function call(payload) {
  return new Promise((resolve, reject) => {
    const id = crypto.randomUUID();

    function onMsg(ev) {
      if (ev.source !== window || ev.data?.channel !== CHANNEL) return;
      if (ev.data?.dir !== 'ext' || ev.data?.id !== id) return;
      window.removeEventListener('message', onMsg);
      if (ev.data.ok) resolve(ev.data.result);
      else reject(new Error(ev.data.error || 'Platarium wallet error'));
    }
    window.addEventListener('message', onMsg);

    const method = payload && payload.method;
    if (method === 'openWalletPanel' || method === 'authorizeMessengerSite') {
      // Sync event stays on the click, so the panel can open. The API itself goes by postMessage.
      window.dispatchEvent(new CustomEvent('platarium-wallet-open'));
    }
    window.postMessage({ channel: CHANNEL, dir: 'page', id, payload }, '*');
  });
}

window.platarium = {
  isPlatarium: true,
  request: (req) => call(req),
};
