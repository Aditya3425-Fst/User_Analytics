export function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(dateStr));
}

export function formatDuration(seconds) {
  if (seconds == null || isNaN(seconds)) return "< 1s";
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}m ${s}s`;
}

export function shortSession(sessionId) {
  if (!sessionId) return "";
  // e.g. sess_xxxx-xxxx-... → show last 8 chars
  const parts = sessionId.split("_");
  const id = parts[parts.length - 1];
  return id.slice(-8).toUpperCase();
}
