const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

async function apiFetch(path) {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }
  return res.json();
}

export function getSessions() {
  return apiFetch("/events/sessions");
}

export function getSession(sessionId) {
  return apiFetch(`/events/sessions/${encodeURIComponent(sessionId)}`);
}

export function getHeatmap(pageUrl) {
  return apiFetch(`/events/heatmap?page_url=${encodeURIComponent(pageUrl)}`);
}

export function getPages() {
  return apiFetch("/events/pages");
}
