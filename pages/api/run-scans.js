import { getSnapshots, getTickerDetails, getFundamentals, getHistoricalPrices, getATR, daysAgo, today } from "../../lib/polygon";
import { SCANS } from "../../lib/scans";
import fs from "fs";
import path from "path";

const ETF_TYPES = ["ETF", "ETV", "ETN", "FUND"];

export default async function handler(req, res) {
  if (req.method !== "POST" && req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const snapshots = await getSnapshots();
    const candidates = snapshots.filter(s =>
      s.day?.c >= 15 &&
      s.day?.v >= 100000
    );

    const BATCH = 50;
    const enriched = [];
    const dateToday = today();
    const date1M = daysAgo(30);
    const date3M = daysAgo(90);
    const dateYTD = `${new Date().getFullYear()}-01-01`;

    for (let i = 0; i < Math.min(candidates.length, 2000); i += BATCH) {
      const batch = candidates.slice(i, i + BATCH);
      const batchResults = await Promise.all(
        batch.map(async (snap) => {
          const ticker = snap.ticker;
          try {
            const [details, fundamentals, hist1M, hist3M, histYTD, atr] = await Promise.all([
              getTickerDetails(ticker),
              getFundamentals(ticker),
              getHistoricalPrices(ticker, date1M, dateToday),
              getHistoricalPrices(ticker, date3M, dateToday),
              getHistoricalPrices(ticker, dateYTD, dateToday),
              getATR(ticker),
            ]);

            const price = snap.day?.c || 0;
            const prevClose = snap.prevDay?.c || price;
            const volume = snap.day?.v || 0;
            const avgVolume = snap.day?.v && snap.prevDay?.v
              ? (snap.day.v + snap.prevDay.v) / 2
              : volume;

            const perf = (arr) => {
              if (!arr || arr.length < 2) return 0;
              const start = arr[0].c;
              const end = arr[arr.length - 1].c;
              return ((end - start) / start) * 100;
            };

            const hist2M = hist3M.slice(Math.max(0, hist3M.length - 45));
            const atrPercent = atr && price > 0 ? (atr / price) * 100 : 0;
            const gap = prevClose > 0 ? ((snap.day?.o - prevClose) / prevClose) * 100 : 0;
            const relVolume = avgVolume > 0 ? volume / avgVolume : 0;

            const fins = fundamentals || [];
            const latest = fins[fins.length - 1]?.financials;
            const prev = fins[fins.length - 2]?.financials;

            const epsLatest = latest?.income_statement?.basic_earnings_per_share?.value || 0;
            const epsPrev = prev?.income_statement?.basic_earnings_per_share?.value || 1;
            const epsGrowthQoQ = epsPrev !== 0 ? ((epsLatest - epsPrev) / Math.abs(epsPrev)) * 100 : 0;

            const salesLatest = latest?.income_statement?.revenues?.value || 0;
            const salesPrev = prev?.income_statement?.revenues?.value || 1;
            const salesGrowthQoQ = salesPrev !== 0 ? ((salesLatest - salesPrev) / Math.abs(salesPrev)) * 100 : 0;

            const equity = latest?.balance_sheet?.equity?.value || 1;
            const netIncome = latest?.income_statement?.net_income_loss?.value || 0;
            const roe = equity !== 0 ? (netIncome / Math.abs(equity)) * 100 : 0;

            const grossProfit = latest?.income_statement?.gross_profit?.value || 0;
            const revenue = latest?.income_statement?.revenues?.value || 1;
            const grossMargin = revenue !== 0 ? (grossProfit / Math.abs(revenue)) * 100 : 0;

            return {
              ticker,
              price,
              changePercent: snap.todaysChangePerc || 0,
              volume,
              avgVolume,
              relVolume,
              gap,
              beta: details.beta || 0,
              week52High: details.market_data?.fifty_two_week_high || snap.day?.h || 0,
              isETF: ETF_TYPES.includes(details.type),
              atrPercent,
              perf1W: perf(hist1M.slice(-7)),
              perf1M: perf(hist1M),
              perf2M: perf(hist2M),
              perf3M: perf(hist3M),
              perfYTD: perf(histYTD),
              epsGrowthQoQ,
              salesGrowthQoQ,
              roe,
              grossMargin,
            };
          } catch (e) {
            return null;
          }
        })
      );
      enriched.push(...batchResults.filter(Boolean));
      if (i + BATCH < candidates.length) {
        await new Promise(r => setTimeout(r, 500));
      }
    }

    const results = {};
    for (const scan of SCANS) {
      const matches = enriched.filter(scan.filter).map(t => t.ticker);
      results[scan.id] = matches;
    }

    const output = {
      date: dateToday,
      runAt: new Date().toISOString(),
      results,
    };

    const filePath = path.join("/tmp", "alphascan-results.json");
    fs.writeFileSync(filePath, JSON.stringify(output, null, 2));

    return res.status(200).json({ success: true, date: dateToday });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}