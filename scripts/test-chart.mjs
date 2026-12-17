import { buildChartPoints, chainChartSeries } from '../src/popup/asset-page.js';

const address = '0xA515474fE149a81DDBF15d3bEe71f2a007989Ca1';
const now = Date.now();
const data = {
  address,
  displayBalance: '0.095',
  chainRows: [
    {
      kind: 'eth',
      unit: 'ETH',
      direction: 'in',
      display: '0.105',
      timestamp: now - 3_600_000,
      status: 'success',
      value: '105000000000000000',
    },
    {
      kind: 'eth',
      unit: 'ETH',
      direction: 'out',
      display: '0.01',
      timestamp: now - 1_800_000,
      status: 'success',
      value: '10000000000000000',
    },
    { kind: 'token', unit: 'USDT', direction: 'in', display: '100', timestamp: now, status: 'success' },
    { kind: 'eth', unit: 'ETH', direction: 'out', display: '1', timestamp: now, status: 'failed' },
  ],
};

const series = chainChartSeries(data, 'ETH');
if (!series || series.txs.length !== 2 || series.asset !== 'ETH') {
  throw new Error(`series ${JSON.stringify(series)}`);
}
const points = buildChartPoints(series.balance, series.txs, address, 'ETH', '7d', 'en');
const values = points.map((point) => point.v);
if (!values.some((value) => Math.abs(value - values[0]) > 0.0001)) {
  throw new Error(`flat chart ${values.join(',')}`);
}
const flow = points.find((point) => point.incoming > 0 && point.outgoing > 0);
if (!flow || flow.incoming !== 0.105 || flow.outgoing !== 0.01) {
  throw new Error(`flow ${JSON.stringify(points.map((point) => [point.incoming, point.outgoing]))}`);
}
if (Math.abs(points[points.length - 1].v - 0.095) > 1e-9) throw new Error('end balance');
if (points[points.length - 1].incoming !== 0.105 || points[points.length - 1].outgoing !== 0.01) {
  throw new Error('today is not on the last point');
}

const morning = new Date();
morning.setHours(10, 0, 0, 0);
const usdt = chainChartSeries({
  address: '',
  displayBalance: '100',
  assetKind: 'jetton',
  assetSymbol: 'USDT',
  chainRows: [{
    kind: 'jetton',
    unit: 'USDT',
    direction: 'in',
    display: '100',
    timestamp: morning.getTime(),
    status: 'success',
    contract: 'kQusdt',
  }],
}, 'kQusdt');
const usdtPoints = buildChartPoints(usdt.balance, usdt.txs, usdt.address, usdt.asset, '7d', 'en');
const last = usdtPoints[usdtPoints.length - 1];
if (last.incoming !== 100 || last.outgoing !== 0) throw new Error(`usdt day ${last.incoming}/${last.outgoing}`);
if (new Date(last.t).getDate() !== morning.getDate()) throw new Error('usdt landed on another day');

console.log('chart tests ok');
