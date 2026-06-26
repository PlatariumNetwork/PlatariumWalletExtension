# PlatariumWalletExtension

Platarium Wallet — Chromium extension (Manifest V3). Keys stay local; UI opens in Chrome’s side panel. Source: **`PlatariumWalletChrome`**.

**Requirements:** Chrome **114+**, Node.js **18+** (only to build).

## Build

```bash
cd PlatariumWalletChrome
npm install
npm run build
```

Load the **`dist/`** folder in Chrome (not the repo root).

## Install (unpacked)

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. **Load unpacked** → select `PlatariumWalletChrome/dist`
4. After changes: `npm run build`, then **Reload** on the extension card

## License

MIT — see [LICENSE](LICENSE).

---

Built with ❤️ by the Platarium team
