import { useState, useEffect } from "react";
import { SCANS } from "../lib/scans";

const CAT_STYLE = {
  technical:     { bg: "#E6F1FB", color: "#185FA5" },
  "price/volume":{ bg: "#FAEEDA", color: "#854F0B" },
  fundamental:   { bg: "#EAF3DE", color: "#3B6D11" },
};

function Badge({ cat }) {
  const s = CAT_STYLE[cat] || { bg: "#F1EFE8", color: "#5F5E5A" };
  return (
    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: s.bg, color: s.color }}>
      {cat}
    </span>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button onClick={copy} style={{
      fontSize: 12, padding: "4px 12px", borderRadius: 6,
      border: "0.5px solid #ccc", background: "transparent",
      cursor: "pointer", color: copied ? "#3B6D11" : "#555"
    }}>
      {copied ? "Copied!" : "Copy list"}
    </button>
  );
}

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState("digest");

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/results");
      const json = await res.json();
      setData(json);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const runScans = async () => {
    setRunning(true);
    try {
      await fetch("/api/run-scans", { method: "POST" });
      await load();
    } catch {}
    setRunning(false);
  };

  const results = data?.results || {};
  const runAt = data?.runAt ? new Date(data.runAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : null;
  const runDate = data?.date;

  const digestMap = {};
  SCANS.forEach(s => {
    (results[s.id] || []).forEach(t => {
      if (!digestMap[t]) digestMap[t] = [];
      digestMap[t].push(s.name);
    });
  });
  const digestList = Object.entries(digestMap).sort((a, b) => b[1].length - a[1].length);
  const masterText = digestList.map(([t]) => t).join(", ");
  const totalUnique = digestList.length;
  const multiHit = digestList.filter(([, s]) => s.length > 1).length;
  const scansRun = SCANS.filter(s => (results[s.id] || []).length > 0).length;

  const nav = (label, key) => (
    <button onClick={() => setView(key)} style={{
      background: view === key ? "#f0f0f0" : "transparent",
      border: view === key ? "0.5px solid #ccc" : "0.5px solid transparent",
      borderRadius: 6, padding: "6px 14px", fontSize: 13,
      fontWeight: view === key ? 500 : 400, cursor: "pointer"
    }}>{label}</button>
  );

  return (
    <div style={{ maxWidth: 740, margin: "0 auto", padding: "1.5rem 1rem", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>AlphaScan</h1>
          <p style={{ fontSize: 13, color: "#888", margin: "2px 0 0" }}>
            {runAt && runDate ? `Last run: ${runDate} at ${runAt}` : "No results yet today"}
          </p>
        </div>
        <button onClick={runScans} disabled={running} style={{
          padding: "8px 18px", borderRadius: 8, border: "none",
          background: running ? "#ccc" : "#185FA5", color: "#fff",
          fontSize: 13, fontWeight: 500, cursor: running ? "not-allowed" : "pointer"
        }}>
          {running ? "Running..." : "Run Scans Now"}
        </button>
      </div>

      <div style={{ display: "flex", gap: 6, margin: "1.2rem 0" }}>
        {nav("4:05 Digest", "digest")}
        {nav("Per Scan", "perscan")}
      </div>

      {loading ? (
        <p style={{ color: "#888", fontSize: 14 }}>Loading results...</p>
      ) : (
        <>
          {view === "digest" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: "1.2rem" }}>
                {[["Scans Run", `${scansRun} / ${SCANS.length}`], ["Unique Tickers", totalUnique], ["High Conviction", multiHit]].map(([l, v]) => (
                  <div key={l} style={{ background: "#f7f7f7", borderRadius: 8, padding: "12px 14px" }}>
                    <p style={{ fontSize: 12, color: "#888", margin: "0 0 4px" }}>{l}</p>
                    <p style={{ fontSize: 22, fontWeight: 600, margin: 0 }}>{v}</p>
                  </div>
                ))}
              </div>

              {digestList.length > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <p style={{ fontSize: 12, fontWeight: 500, color: "#888", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>Master list</p>
                  <CopyButton text={masterText} />
                </div>
              )}

              {digestList.length === 0 ? (
                <div style={{ textAlign: "center", padding: "3rem", color: "#888", fontSize: 14 }}>
                  <p style={{ margin: "0 0 8px" }}>No results yet.</p>
                  <p style={{ margin: 0 }}>Scans run automatically at 4:05 PM EST, or click "Run Scans Now" above.</p>
                </div>
              ) : digestList.map(([ticker, scans]) => (
                <div key={ticker} style={{
                  display: "flex", alignItems: "center", gap: 12, padding: "9px 14px",
                  background: "#fff", marginBottom: 5, borderRadius: 8,
                  border: scans.length > 1 ? "0.5px solid #B5D4F4" : "0.5px solid #e5e5e5",
                  borderLeft: scans.length > 1 ? "3px solid #185FA5" : "0.5px solid #e5e5e5",
                }}>
                  <span style={{ fontWeight: 600, fontSize: 14, minWidth: 72, fontFamily: "monospace" }}>{ticker}</span>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap", flex: 1 }}>
                    {scans.map(s => (
                      <span key={s} style={{ fontSize: 11, padding: "2px 7px", borderRadius: 6, background: "#f0f0f0", color: "#555" }}>{s}</span>
                    ))}
                  </div>
                  {scans.length > 1 && <span style={{ fontSize: 12, fontWeight: 600, color: "#185FA5" }}>{scans.length}x</span>}
                </div>
              ))}
            </div>
          )}

          {view === "perscan" && (
            <div>
              {SCANS.map(scan => {
                const tickers = results[scan.id] || [];
                return (
                  <div key={scan.id} style={{
                    background: "#fff", border: "0.5px solid #e5e5e5",
                    borderRadius: 10, padding: "14px 16px", marginBottom: 10
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: tickers.length ? 10 : 0 }}>
                      <span style={{ fontWeight: 500, fontSize: 15, flex: 1 }}>{scan.name}</span>
                      <Badge cat={scan.category} />
                      {tickers.length > 0 && <CopyButton text={tickers.join(", ")} />}
                      <span style={{ fontSize: 12, color: tickers.length ? "#185FA5" : "#aaa", fontWeight: tickers.length ? 500 : 400 }}>
                        {tickers.length > 0 ? `${tickers.length} tickers` : "—"}
                      </span>
                    </div>
                    {tickers.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {tickers.map(t => (
                          <span key={t} style={{ fontSize: 12, padding: "3px 9px", borderRadius: 6, background: "#f5f5f5", fontFamily: "monospace" }}>{t}</span>
                        ))}
                      </div>
                    )}
                    <p style={{ fontSize: 11, color: "#aaa", margin: tickers.length ? "8px 0 0" : "4px 0 0" }}>{scan.description}</p>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}