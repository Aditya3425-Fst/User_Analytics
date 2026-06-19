import { useState, useEffect, useCallback } from "react";
import Layout from "../components/Layout";
import Heatmap from "../components/Heatmap";
import { getHeatmap, getPages } from "../lib/api";
import { formatDate } from "../lib/utils";

function pageName(url) {
  if (!url) return url;
  try {
    const path = new URL(url).pathname;
    const file = path.split("/").pop() || "index.html";
    return file;
  } catch {
    return url;
  }
}

export default function HeatmapPage() {
  const [pages, setPages]           = useState([]);
  const [selectedPage, setSelected] = useState("");
  const [heatmapData, setHeatmap]   = useState(null);
  const [loading, setLoading]       = useState(false);
  const [pagesLoading, setPagesLoading] = useState(true);
  const [error, setError]           = useState(null);

  // Load tracked pages on mount + auto-refresh list every 15 s
  const loadPages = useCallback(async () => {
    try {
      const data = await getPages();
      const p = data.pages || [];
      setPages(p);
      // Auto-select first if nothing selected yet
      setSelected((prev) => (!prev && p.length > 0 ? p[0] : prev));
    } catch (e) {
      setError(e.message);
    } finally {
      setPagesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPages();
    const t = setInterval(loadPages, 15000);
    return () => clearInterval(t);
  }, [loadPages]);

  const fetchHeatmap = useCallback(async (url) => {
    if (!url) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getHeatmap(url);
      setHeatmap(data);
    } catch (e) {
      setError(e.message);
      setHeatmap(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-load whenever selected page changes
  useEffect(() => {
    if (selectedPage) fetchHeatmap(selectedPage);
  }, [selectedPage, fetchHeatmap]);

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Click Heatmap</h2>
          <p className="text-slate-500 text-sm mt-1">
            See exactly where users click on each tracked page
          </p>
        </div>
        <button
          onClick={() => { loadPages(); if (selectedPage) fetchHeatmap(selectedPage); }}
          className="flex items-center gap-2 px-4 py-2 bg-brand-800 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Hint */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 text-sm text-blue-800 flex items-start gap-3">
        <span className="text-lg">💡</span>
        <div>
          <strong>How it works:</strong> Every page in the tracker records click coordinates. Select any tracked page from the dropdown below — the heatmap shows where users clicked with a page wireframe as the background so you can see exactly which section was clicked.
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Page selector */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Select Tracked Page
        </label>

        {pagesLoading ? (
          <div className="text-slate-400 text-sm">Loading tracked pages…</div>
        ) : pages.length === 0 ? (
          <div className="text-slate-500 text-sm bg-slate-50 rounded-lg p-4 border border-slate-200">
            No pages tracked yet. Open{" "}
            <a href="http://localhost:8080" target="_blank" rel="noreferrer" className="text-blue-600 underline font-medium">
              http://localhost:8080
            </a>{" "}
            and browse the demo shop — each page you visit will appear here.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {pages.map((p) => (
              <button
                key={p}
                onClick={() => setSelected(p)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                  selectedPage === p
                    ? "bg-brand-800 text-white border-brand-800 shadow-md"
                    : "bg-white text-slate-600 border-slate-200 hover:border-brand-400 hover:text-brand-700"
                }`}
              >
                📄 {pageName(p)}
              </button>
            ))}
          </div>
        )}

        {selectedPage && (
          <p className="mt-3 text-xs text-slate-400 font-mono">
            {selectedPage}
          </p>
        )}
      </div>

      {/* Stats row */}
      {heatmapData && !loading && (
        <div className="flex gap-4 mb-5 flex-wrap">
          <div className="bg-orange-50 border border-orange-100 rounded-xl px-5 py-3 text-center min-w-[120px]">
            <p className="text-3xl font-bold text-orange-600">{heatmapData.click_count}</p>
            <p className="text-xs text-orange-500 mt-0.5 font-medium">Total Clicks</p>
          </div>
          {heatmapData.clicks?.length > 0 && (
            <>
              <div className="bg-slate-50 border border-slate-100 rounded-xl px-5 py-3 text-center min-w-[160px]">
                <p className="text-sm font-semibold text-slate-700">
                  {new Set(heatmapData.clicks.map((c) => c.session_id)).size}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Unique Sessions</p>
              </div>
              <div className="bg-slate-50 border border-slate-100 rounded-xl px-5 py-3 text-center min-w-[200px]">
                <p className="text-sm font-semibold text-slate-700">
                  {formatDate(heatmapData.clicks[0].timestamp)}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">Most Recent Click</p>
              </div>
            </>
          )}
        </div>
      )}

      {/* Heatmap */}
      {loading && (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-400">
          <div className="text-4xl mb-3">⏳</div>
          Loading heatmap data…
        </div>
      )}

      {!loading && heatmapData && heatmapData.click_count === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-400 space-y-2">
          <div className="text-4xl">🖱️</div>
          <p className="font-medium">No clicks recorded for this page yet</p>
          <p className="text-sm">
            Open <a href="http://localhost:8080" target="_blank" rel="noreferrer" className="text-blue-600 underline">
              http://localhost:8080
            </a> and click around to generate data.
          </p>
        </div>
      )}

      {!loading && heatmapData && heatmapData.click_count > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h3 className="font-semibold text-slate-700">
                Click Distribution — <span className="text-brand-800">{pageName(selectedPage)}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Page wireframe shown in background — coloured regions indicate click density
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" /> High
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-yellow-400 inline-block" /> Medium
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-blue-400 inline-block" /> Low
              </span>
            </div>
          </div>

          <Heatmap clicks={heatmapData.clicks} pageUrl={selectedPage} />

          {/* Raw data table */}
          <details>
            <summary className="cursor-pointer text-sm text-slate-500 hover:text-slate-700 select-none py-1">
              📋 Raw click data ({heatmapData.click_count} records)
            </summary>
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-100 max-h-72">
              <table className="w-full text-xs">
                <thead className="sticky top-0">
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-3 py-2 text-left text-slate-500 font-semibold">#</th>
                    <th className="px-3 py-2 text-left text-slate-500 font-semibold">Session</th>
                    <th className="px-3 py-2 text-right text-slate-500 font-semibold">X (px)</th>
                    <th className="px-3 py-2 text-right text-slate-500 font-semibold">Y (px)</th>
                    <th className="px-3 py-2 text-right text-slate-500 font-semibold">Viewport</th>
                    <th className="px-3 py-2 text-right text-slate-500 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {heatmapData.clicks.map((c, i) => (
                    <tr key={i} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                      <td className="px-3 py-2 font-mono text-slate-600">{c.session_id?.slice(-12)}</td>
                      <td className="px-3 py-2 text-right">{Math.round(c.x)}</td>
                      <td className="px-3 py-2 text-right">{Math.round(c.y)}</td>
                      <td className="px-3 py-2 text-right text-slate-400">
                        {c.viewport_width}×{c.viewport_height}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-400">{formatDate(c.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      )}

      {!loading && !heatmapData && !error && pages.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center text-slate-400">
          Select a page above to view its click heatmap.
        </div>
      )}
    </Layout>
  );
}
