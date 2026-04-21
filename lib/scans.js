export const SCANS = [
  {
    id: "gappers",
    name: "Gappers",
    category: "technical",
    description: "Gap Up 3%+, Avg Vol >500K, Price >$15, Beta >1, No ETFs",
    filter: (t) =>
      t.gap >= 3 &&
      t.avgVolume >= 500000 &&
      t.price >= 15 &&
      t.beta > 1 &&
      !t.isETF,
  },
  {
    id: "bull_snorts",
    name: "Bull Snorts",
    category: "price/volume",
    description: "Today Up, Rel Vol >2, Avg Vol >500K, Price >$15, Beta >1, No ETFs",
    filter: (t) =>
      t.changePercent > 0 &&
      t.relVolume >= 2 &&
      t.avgVolume >= 500000 &&
      t.price >= 15 &&
      t.beta > 1 &&
      !t.isETF,
  },
  {
    id: "week_52_highs",
    name: "52 Week Highs",
    category: "technical",
    description: "52W New High, Avg Vol >1M, Price >$15, Beta >1, No ETFs",
    filter: (t) =>
      t.price >= t.week52High * 0.999 &&
      t.avgVolume >= 1000000 &&
      t.price >= 15 &&
      t.beta > 1 &&
      !t.isETF,
  },
  {
    id: "mark_henry",
    name: "Mark Henry Finder",
    category: "technical",
    description: "Vol >15M, Price >$15, ATR(14)% >3.5%, Perf YTD >25%, Perf 1W ≠0%, No ETFs",
    filter: (t) =>
      t.volume >= 15000000 &&
      t.price >= 15 &&
      t.atrPercent >= 3.5 &&
      t.perfYTD >= 25 &&
      t.perf1W !== 0 &&
      !t.isETF,
  },
  {
    id: "ricky_bobby",
    name: "Ricky Bobby Finder",
    category: "technical",
    description: "Vol >15M, Price >$15, ATR(14)% >3.5%, Perf 1W ≠0%, Perf 1M >20%, Perf YTD <25%, No ETFs",
    filter: (t) =>
      t.volume >= 15000000 &&
      t.price >= 15 &&
      t.atrPercent >= 3.5 &&
      t.perf1W !== 0 &&
      t.perf1M >= 20 &&
      t.perfYTD < 25 &&
      !t.isETF,
  },
  {
    id: "gainers_1m",
    name: "1 Month Gainers",
    category: "price/volume",
    description: "Perf 1M >20%, Beta >1, Price >$15, Avg Vol >500K, No ETFs",
    filter: (t) =>
      t.perf1M >= 20 &&
      t.beta > 1 &&
      t.price >= 15 &&
      t.avgVolume >= 500000 &&
      !t.isETF,
  },
  {
    id: "gainers_2m",
    name: "2 Month Gainers",
    category: "price/volume",
    description: "Perf 2M >20%, Beta >1, Price >$15, Avg Vol >500K, No ETFs",
    filter: (t) =>
      t.perf2M >= 20 &&
      t.beta > 1 &&
      t.price >= 15 &&
      t.avgVolume >= 500000 &&
      !t.isETF,
  },
  {
    id: "gainers_3m",
    name: "3 Month Gainers",
    category: "price/volume",
    description: "Perf 3M >20%, Beta >1, Price >$15, Avg Vol >500K, No ETFs",
    filter: (t) =>
      t.perf3M >= 20 &&
      t.beta > 1 &&
      t.price >= 15 &&
      t.avgVolume >= 500000 &&
      !t.isETF,
  },
  {
    id: "twentyers",
    name: "20%ers",
    category: "fundamental",
    description: "EPS Growth QoQ >20%, Sales Growth QoQ >20%, ROE >20%, Gross Margin >20%, Avg Vol >750K, Price >$15, Beta >1, No ETFs",
    filter: (t) =>
      t.epsGrowthQoQ >= 20 &&
      t.salesGrowthQoQ >= 20 &&
      t.roe >= 20 &&
      t.grossMargin >= 20 &&
      t.avgVolume >= 750000 &&
      t.price >= 15 &&
      t.beta > 1 &&
      !t.isETF,
  },
  {
    id: "strength",
    name: "Strength",
    category: "technical",
    description: "Today Up, Avg Vol >1M, Price >$15, Beta >1, No ETFs",
    filter: (t) =>
      t.changePercent > 0 &&
      t.avgVolume >= 1000000 &&
      t.price >= 15 &&
      t.beta > 1 &&
      !t.isETF,
  },
  {
    id: "fundies",
    name: "Fundies",
    category: "fundamental",
    description: "EPS Growth QoQ >20%, Sales Growth QoQ >20%, ROE >15%, 0-10% below 52W High, Avg Vol >500K, Price >$15, USA, Beta >1, No ETFs",
    filter: (t) =>
      t.epsGrowthQoQ >= 20 &&
      t.salesGrowthQoQ >= 20 &&
      t.roe >= 15 &&
      t.price >= t.week52High * 0.9 &&
      t.avgVolume >= 500000 &&
      t.price >= 15 &&
      t.beta > 1 &&
      !t.isETF,
  },
];