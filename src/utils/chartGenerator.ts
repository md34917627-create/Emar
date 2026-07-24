/**
 * Utility to generate realistic trading chart snapshots on an HTML5 canvas.
 * Renders TradingView, MT5, and Binance UI aesthetics with candles, S&R zones,
 * FVG boxes, and order blocks for instant testing and demonstration.
 */

export interface ChartGenConfig {
  pair: string;
  timeframe: string;
  theme: 'TradingViewDark' | 'MT5Dark' | 'BinanceDark' | 'TradingViewLight';
  scenario: 'liquidity_sweep' | 'fake_breakout' | 'clean_bullish_bos' | 'ranging_chop';
}

export function drawSampleChart(canvas: HTMLCanvasElement, config: ChartGenConfig): string {
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const width = canvas.width;
  const height = canvas.height;

  // Backgrounds based on theme
  let bg = '#131722';
  let gridColor = '#1f2434';
  let textColor = '#d1d4dc';
  let bullColor = '#089981';
  let bearColor = '#f23645';

  if (config.theme === 'MT5Dark') {
    bg = '#000000';
    gridColor = '#112211';
    textColor = '#00ff00';
    bullColor = '#00ff00';
    bearColor = '#ff0000';
  } else if (config.theme === 'BinanceDark') {
    bg = '#181a20';
    gridColor = '#2b313a';
    textColor = '#848e9c';
    bullColor = '#0ecb81';
    bearColor = '#f6465d';
  } else if (config.theme === 'TradingViewLight') {
    bg = '#ffffff';
    gridColor = '#f0f3fa';
    textColor = '#131722';
    bullColor = '#26a69a';
    bearColor = '#ef5350';
  }

  // Draw background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Draw Grid
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  const gridSpacingX = width / 12;
  const gridSpacingY = height / 8;

  for (let x = 0; x < width; x += gridSpacingX) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }

  for (let y = 0; y < height; y += gridSpacingY) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Header Bar (Platform Simulation)
  ctx.fillStyle = config.theme === 'TradingViewLight' ? '#f8f9fd' : '#1e222d';
  ctx.fillRect(0, 0, width, 44);

  ctx.fillStyle = textColor;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`${config.pair} · ${config.timeframe} · ${config.theme.replace('Dark', '').replace('Light', '')}`, 16, 28);

  ctx.font = '12px sans-serif';
  ctx.fillStyle = bullColor;
  ctx.fillText('● LIVE FEED', width - 110, 28);

  // Generate Candlestick Data based on scenario
  const candleCount = 28;
  const candleWidth = (width - 80) / candleCount;
  const startX = 20;

  // Price bounds
  let basePrice = config.pair.includes('BTC') ? 68500 : config.pair.includes('XAU') ? 2410 : 1.0850;
  let priceRange = basePrice * 0.025;

  interface Candle {
    open: number;
    high: number;
    low: number;
    close: number;
    isBull: boolean;
  }

  const candles: Candle[] = [];
  let currPrice = basePrice;

  for (let i = 0; i < candleCount; i++) {
    let change = (Math.sin(i * 0.4) + (Math.random() - 0.48)) * (priceRange * 0.08);

    // Scenario custom price behavior
    if (config.scenario === 'fake_breakout' && i >= candleCount - 5) {
      if (i === candleCount - 4) change = priceRange * 0.15; // Spike up above resistance
      else change = -priceRange * 0.12; // Sharp reversal back down
    } else if (config.scenario === 'liquidity_sweep' && i === candleCount - 3) {
      change = -priceRange * 0.18; // Sweep low
    } else if (config.scenario === 'clean_bullish_bos' && i >= candleCount - 6) {
      change = Math.abs(change) + priceRange * 0.05; // Clean uptrend breakout
    }

    const open = currPrice;
    const close = open + change;
    const high = Math.max(open, close) + Math.random() * (priceRange * 0.03);
    const low = Math.min(open, close) - Math.random() * (priceRange * 0.03);
    currPrice = close;

    candles.push({ open, high, low, close, isBull: close >= open });
  }

  // Calculate Price scale to Y coordinates
  const minP = Math.min(...candles.map((c) => c.low)) * 0.998;
  const maxP = Math.max(...candles.map((c) => c.high)) * 1.002;

  const getY = (p: number) => {
    const chartHeight = height - 100;
    return height - 50 - ((p - minP) / (maxP - minP)) * chartHeight;
  };

  // Draw Support & Resistance Lines or FVG Zones
  if (config.scenario === 'fake_breakout') {
    // Resistance line
    const resY = getY(maxP - (maxP - minP) * 0.25);
    ctx.strokeStyle = '#f23645';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(10, resY);
    ctx.lineTo(width - 70, resY);
    ctx.stroke();

    ctx.fillStyle = '#f23645';
    ctx.font = '11px sans-serif';
    ctx.fillText('MAJOR RESISTANCE (FAKE BREAKOUT ZONE)', 20, resY - 6);
    ctx.setLineDash([]);
  } else if (config.scenario === 'liquidity_sweep') {
    // Support Line & Liquidity Box
    const supY = getY(minP + (maxP - minP) * 0.2);
    ctx.fillStyle = 'rgba(234, 179, 8, 0.15)';
    ctx.fillRect(10, supY, width - 80, 24);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, supY, width - 80, 24);

    ctx.fillStyle = '#eab308';
    ctx.font = '11px sans-serif';
    ctx.fillText('LIQUIDITY SWEEP ZONE / DEMAND (BSL/SSL)', 20, supY + 16);
  } else if (config.scenario === 'clean_bullish_bos') {
    // FVG Box
    const fvgTop = getY(maxP - (maxP - minP) * 0.4);
    const fvgBottom = getY(maxP - (maxP - minP) * 0.55);
    ctx.fillStyle = 'rgba(8, 153, 129, 0.2)';
    ctx.fillRect(width * 0.4, fvgTop, width * 0.45, fvgBottom - fvgTop);
    ctx.strokeStyle = '#089981';
    ctx.lineWidth = 1;
    ctx.strokeRect(width * 0.4, fvgTop, width * 0.45, fvgBottom - fvgTop);

    ctx.fillStyle = '#089981';
    ctx.font = '11px sans-serif';
    ctx.fillText('BULLISH FVG / UNFILLED ORDER BLOCK', width * 0.42, fvgTop + 14);
  }

  // Draw Candlesticks
  candles.forEach((c, idx) => {
    const x = startX + idx * candleWidth + candleWidth / 2;
    const openY = getY(c.open);
    const closeY = getY(c.close);
    const highY = getY(c.high);
    const lowY = getY(c.low);

    const bodyY = Math.min(openY, closeY);
    const bodyHeight = Math.max(2, Math.abs(closeY - openY));

    // Wick
    ctx.strokeStyle = c.isBull ? bullColor : bearColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, highY);
    ctx.lineTo(x, lowY);
    ctx.stroke();

    // Candle Body
    ctx.fillStyle = c.isBull ? bullColor : bearColor;
    ctx.fillRect(x - candleWidth * 0.35, bodyY, candleWidth * 0.7, bodyHeight);
  });

  // Draw Right Price Scale Axis
  ctx.fillStyle = config.theme === 'TradingViewLight' ? '#f0f3fa' : '#1e222d';
  ctx.fillRect(width - 65, 44, 65, height - 44);

  ctx.fillStyle = textColor;
  ctx.font = '10px monospace';
  for (let i = 0; i <= 6; i++) {
    const pVal = minP + (i / 6) * (maxP - minP);
    const yPos = getY(pVal);
    ctx.fillText(pVal.toFixed(config.pair.includes('BTC') ? 1 : config.pair.includes('XAU') ? 2 : 4), width - 60, yPos + 3);
  }

  // Current Price Badge
  const lastCandle = candles[candles.length - 1];
  const lastY = getY(lastCandle.close);
  ctx.fillStyle = lastCandle.isBull ? bullColor : bearColor;
  ctx.fillRect(width - 65, lastY - 10, 65, 20);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 10px monospace';
  ctx.fillText(lastCandle.close.toFixed(config.pair.includes('BTC') ? 1 : config.pair.includes('XAU') ? 2 : 4), width - 62, lastY + 3);

  return canvas.toDataURL('image/png');
}
