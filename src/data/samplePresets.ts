import { SampleChartPreset } from '../types';

export const SAMPLE_PRESETS: SampleChartPreset[] = [
  {
    id: 'preset-eurusd-fakeout',
    title: 'EUR/USD M15 Resistance Fakeout',
    platform: 'TradingView',
    pair: 'EUR/USD',
    timeframe: 'M15',
    description: 'Price spiked above 1.0850 key level but instantly rejected with heavy upper wick. Potential liquidity trap.',
    imageUrl: '',
    expectedDecision: 'NO TRADE'
  },
  {
    id: 'preset-xauusd-sweep',
    title: 'XAU/USD (Gold) H1 Liquidity Sweep & ChoCh',
    platform: 'MT5',
    pair: 'XAU/USD',
    timeframe: 'H1',
    description: 'Gold swept previous session lows into a 1H bullish Demand Zone with strong displacement upward.',
    imageUrl: '',
    expectedDecision: 'BUY'
  },
  {
    id: 'preset-btcusdt-fvg',
    title: 'BTC/USDT 15m Fair Value Gap Retest',
    platform: 'Binance',
    pair: 'BTC/USDT',
    timeframe: 'M15',
    description: 'Strong bullish Break of Structure (BOS) leaving an unfilled 15m FVG below current price.',
    imageUrl: '',
    expectedDecision: 'WAIT'
  },
  {
    id: 'preset-gbpjpy-chop',
    title: 'GBP/JPY H4 Asian Session Consolidating Chop',
    platform: 'TradingView',
    pair: 'GBP/JPY',
    timeframe: 'H4',
    description: 'Low volume range with overlapping candles and no clear market structure direction.',
    imageUrl: '',
    expectedDecision: 'NO TRADE'
  }
];
