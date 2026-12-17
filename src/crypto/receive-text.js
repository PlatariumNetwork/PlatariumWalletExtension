/** Address string encoded by the receive QR for the selected asset. */
export function receiveText(asset, accounts) {
  if (asset === 'ETH') return accounts.ethereum;
  if (asset === 'GRAM' || asset === 'TON') return accounts.ton;
  return accounts.platarium;
}
