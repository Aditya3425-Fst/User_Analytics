import { useState, useEffect, useCallback } from "react";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import EventTimeline from "../components/EventTimeline";
import { getSessions, getSession } from "../lib/api";
import { formatDate, formatDuration } from "../lib/utils";

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionDetail, setSessionDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(null);

  const fetchSessions = useCallback(async () => {
    try {
      const data = await getSessions();
      setSessions(data.sessions || []);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 10000);
    return () => clearInterval(interval);
  }, [fetchSessions]);

  const handleSelectSession = async (sessionId) => {
    if (selectedSession === sessionId) {
      setSelectedSession(null);
      setSessionDetail(null);
      return;
    }
    setSelectedSession(sessionId);
    setDetailLoading(true);
    try {
      const data = await getSession(sessionId);
      setSessionDetail(data);
    } catch (e) {
      setSessionDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const copySession = (e, sid) => {
    e.stopPropagation();
    navigator.clipboard?.writeText(sid);
    setCopied(sid);
    setTimeout(() => setCopied(null), 1500);
  };

  const totalEvents = sessions.reduce((s, x) => s + x.event_count, 0);
  const totalClicks = sessions.reduce((s, x) => s + (x.click_count || 0), 0);

  // Search across full session_id and short tail
  const filtered = sessions.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return s.session_id.toLowerCase().includes(q);
  });

  return (
    <Layout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Sessions</h2>
          <p className="text-slate-500 text-sm mt-1">
            Live user sessions from the tracker — click any row to see the full journey
          </p>
        </div>
        <button
          onClick={fetchSessions}
          className="flex items-center gap-2 px-4 py-2 bg-brand-800 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          🔄 Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Sessions" value={sessions.length} icon="👥" color="blue" />
        <StatCard label="Total Events"   value={totalEvents}     icon="⚡" color="purple" />
        <StatCard label="Total Clicks"   value={totalClicks}     icon="🖱️" color="orange" />
        <StatCard
          label="Avg Events / Session"
          value={sessions.length ? Math.round(totalEvents / sessions.length) : 0}
          icon="📈"
          color="green"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-6 text-sm">
          ⚠️ Could not connect to backend: <code>{error}</code>
          <br />
          <span className="opacity-75">Make sure the backend is running on http://localhost:4000</span>
        </div>
      )}

      {/* How it works hint */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 mb-6 text-sm text-blue-800 flex items-start gap-3">
        <span className="text-lg">💡</span>
        <div>
          <strong>How to link a tracker session:</strong> Open the demo shop at{" "}
          <a href="http://localhost:8080" target="_blank" rel="noreferrer" className="underline font-semibold">
            http://localhost:8080
          </a>
          , browse around, then come back here and click <strong>Refresh</strong>. Your session will appear in the table below.
          Click any row to see the full event journey. Copy the session ID using the 📋 button to look up a specific session.
        </div>
      </div>

      {/* Session list + detail pane */}
      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Session list */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
              <h3 className="font-semibold text-slate-700">
                All Sessions{" "}
                <span className="text-slate-400 font-normal text-sm">({filtered.length})</span>
              </h3>
              <input
                type="text"
                placeholder="Paste or type session ID to search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>

            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading sessions…</div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center text-slate-400 space-y-2">
                {sessions.length === 0 ? (
                  <>
                    <p className="text-3xl">🌐</p>
                    <p className="font-medium">No sessions tracked yet</p>
                    <p className="text-xs">
                      Open{" "}
                      <a href="http://localhost:8080" target="_blank" rel="noreferrer" className="text-blue-600 underline">
                        http://localhost:8080
                      </a>{" "}
                      and browse around to generate your first session.
                    </p>
                  </>
                ) : (
                  <p>No sessions match your search.</p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="text-left px-4 py-3 font-semibold text-slate-500">Session ID</th>
                      <th className="text-right px-4 py-3 font-semibold text-slate-500">Events</th>
                      <th className="text-right px-4 py-3 font-semibold text-slate-500">Clicks</th>
                      <th className="text-right px-4 py-3 font-semibold text-slate-500 hidden md:table-cell">Pages</th>
                      <th className="text-right px-4 py-3 font-semibold text-slate-500 hidden md:table-cell">Duration</th>
                      <th className="text-right px-4 py-3 font-semibold text-slate-500">Last Seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((s) => {
                      const active = selectedSession === s.session_id;
                      return (
                        <tr
                          key={s.session_id}
                          onClick={() => handleSelectSession(s.session_id)}
                          className={`border-b border-slate-50 cursor-pointer transition-colors ${
                            active ? "bg-blue-50 border-blue-100" : "hover:bg-slate-50"
                          }`}
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${active ? "bg-blue-500" : "bg-slate-300"}`} />
                              {/* Show full session ID so users can recognise it */}
                              <span className="font-mono text-xs text-slate-700 max-w-[220px] truncate" title={s.session_id}>
                                {s.session_id}
                              </span>
                              <button
                                onClick={(e) => copySession(e, s.session_id)}
                                className="text-slate-300 hover:text-blue-500 text-xs flex-shrink-0"
                                title="Copy session ID"
                              >
                                {copied === s.session_id ? "✅" : "📋"}
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold">{s.event_count}</td>
                          <td className="px-4 py-3 text-right text-orange-600 font-medium">{s.click_count || 0}</td>
                          <td className="px-4 py-3 text-right text-slate-500 hidden md:table-cell">{s.page_count || 0}</td>
                          <td className="px-4 py-3 text-right text-slate-500 hidden md:table-cell">{formatDuration(s.duration_seconds)}</td>
                          <td className="px-4 py-3 text-right text-slate-400 text-xs whitespace-nowrap">
                            {formatDate(s.last_seen)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Detail pane */}
        {selectedSession && (
          <div className="w-full lg:w-[500px] flex-shrink-0">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-4">
              <div className="p-4 border-b border-slate-100 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-700">Session Journey</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5 break-all">{selectedSession}</p>
                </div>
                <button
                  onClick={() => { setSelectedSession(null); setSessionDetail(null); }}
                  className="text-slate-400 hover:text-slate-600 text-lg leading-none flex-shrink-0 mt-0.5"
                >✕</button>
              </div>

              <div className="p-4 max-h-[75vh] overflow-y-auto">
                {detailLoading ? (
                  <div className="py-8 text-center text-slate-400">Loading events…</div>
                ) : sessionDetail ? (
                  <>
                    <div className="flex gap-2 mb-5 flex-wrap">
                      <span className="text-xs bg-blue-50 text-blue-700 border border-blue-100 rounded-full px-3 py-1 font-medium">
                        {sessionDetail.event_count} events
                      </span>
                      <span className="text-xs bg-orange-50 text-orange-700 border border-orange-100 rounded-full px-3 py-1 font-medium">
                        {sessionDetail.events?.filter(e => e.event_type === "click").length || 0} clicks
                      </span>
                      {sessionDetail.events?.[0] && (
                        <span className="text-xs bg-slate-50 text-slate-600 border border-slate-200 rounded-full px-3 py-1">
                          {formatDate(sessionDetail.events[0].timestamp)}
                        </span>
                      )}
                    </div>
                    <EventTimeline events={sessionDetail.events} />
                  </>
                ) : (
                  <div className="py-8 text-center text-slate-400">Failed to load events.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
