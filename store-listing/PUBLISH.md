# Publish checklist · Multi Pass 1.0.9

Live store card (as of Dec 2026):  
https://chromewebstore.google.com/detail/platarium-multi-pass/dohmlmallfencbdfcmnlibjlbggiaedk  
Version on the page: **1.0.9**. Extension id from the local `key`: `dohmlmallfencbdfcmnlibjlbggiaedk`.

## Local checks

```bash
cd PlatariumWalletExtension
npm run package:store    # rebuild dist, strip key, write store ZIP + sync store icon
npm run verify:store     # ZIP, key→id, screenshots, icon match
```

| Check | Expect |
| --- | --- |
| ZIP | `store-listing/platarium-multi-pass-1.0.9.zip`, no `key`, no `src/`, no stale `home/` |
| Key → id | Manifest `key` → `dohmlmallfencbdfcmnlibjlbggiaedk` (local unpacked loads keep `key` in `dist/`) |
| Screenshots | Five JPEG 1280×800 + promo tiles + store icon 128 PNG |
| Privacy | https://platarium.com/legal/privacy-policy includes the Chrome extension paragraph |
| Copy | Fields in `LISTING.md` |

## Chrome Web Store form

1. Developer Dashboard → Platarium Multi Pass → Package → upload the store ZIP.
2. Store listing language: English (United Kingdom) — paste from `LISTING.md`.
3. Graphics from `store-listing/images/`.
4. Privacy answers from `LISTING.md` (Remote code: No).
5. Visibility: Unlisted until review passes, then Public. Distribution: All regions.
6. Submit for review.

A fresh upload of the same `1.0.9` is only needed when the package bytes change after the live card. Bump `manifest.json` version before a content change that must ship as a new review.

## Ads and older wallets

Ads expects Multi Pass **1.0.9+** for connect (`authorizeMessengerSite`), public addresses, and `signGatewayTx` escrow. Older builds get an explicit update hint instead of a raw `Unknown method` error. Sign-in can still fall back to `getWalletSecrets` for public addresses when `publicAddresses` is missing; escrow cannot fall back.
