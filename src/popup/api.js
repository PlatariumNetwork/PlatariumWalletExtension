/** Messages between the panel and the service worker. */


export function api(payload) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: 'platarium_api', payload }, (r) => {
      const err = chrome.runtime.lastError;
      if (err) {
        reject(new Error(err.message));
        return;
      }
      if (r?.ok) resolve(r.result);
      else reject(new Error(r?.error || 'Unknown error'));
    });
  });
}