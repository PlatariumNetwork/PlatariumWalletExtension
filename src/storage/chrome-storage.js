/**
 * Chrome extension storage adapter for createWalletCore.
 * @param {{ onWalletsChanged?: (wallets: any[]) => void | Promise<void> }} [opts]
 */
export function createChromeStorage(opts = {}) {
  const { onWalletsChanged } = opts;

  return {
    async getState() {
      const { wallets = [], settings = {} } = await chrome.storage.local.get([
        'wallets',
        'settings',
      ]);
      return { wallets, settings };
    },

    async setWallets(wallets) {
      await chrome.storage.local.set({ wallets });
      if (typeof onWalletsChanged === 'function') {
        await onWalletsChanged(wallets);
      }
    },

    async getSettings() {
      const { settings = {} } = await chrome.storage.local.get('settings');
      return settings;
    },

    async setSettings(settings) {
      await chrome.storage.local.set({ settings });
    },
  };
}
