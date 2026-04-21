const BASE = "https://api.polygon.io";
const KEY = process.env.POLYGON_API_KEY;

async function get(path) {
  const url = `${BASE}${path}${path.includes("?") ? "&" : "?"}apiKey=${KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Polygon error ${res.status}: ${path}`);
  return res.json();
}

export async function getSnapshots() {
  const data = await get("/v2/snapshot/locale/us/markets/stocks/tickers?include_otc=false");
  return data.tickers || [];
}

export async function getTickerDetails(ticker) {
  try {
    const data = await get(`/v3/reference/tickers/${ticker}`);
    return data.results || {};
  } catch { return {}; }
}

export async function getFundamentals(ticker) {
  try {
    const data = await get(`/vX/reference/financials?ticker=${ticker}&limit=4&sort=period_of_report_date`);
    return data.results || [];
  } catch { return []; }
}

export async function getHistoricalPrices(ticker, from, to) {
  try {
    const data = await get(`/v2/aggs/ticker/${ticker}/range/1/day/${from}/${to}?adjusted=true&sort=asc&limit=50`);
    return data.results || [];
  } catch { return []; }
}

export async function getATR(ticker) {
  try {
    const data = await get(`/v1/indicators/atr/${ticker}?timespan=day&adjusted=true&window=14&series_type=close&order=desc&limit=1`);
    const val = data.results?.values?.[0]?.value;
    return val || null;
  } catch { return null; }
}

export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

export function today() {
  return new Date().toISOString().split("T")[0];
}