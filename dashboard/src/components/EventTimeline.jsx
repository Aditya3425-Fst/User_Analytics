import { formatDate } from "../lib/utils";

const EVENT_META = {
  page_view: { icon: "📄", label: "Page View", color: "bg-blue-100 text-blue-700 border-blue-200" },
  click:     { icon: "🖱️",  label: "Click",     color: "bg-orange-100 text-orange-700 border-orange-200" },
};

export default function EventTimeline({ events }) {
  if (!events || events.length === 0) {
    return (
      <div className="text-center py-12 text-slate-400">
        No events in this session.
      </div>
    );
  }

  return (
    <ol className="relative border-l-2 border-slate-200 ml-4 space-y-4">
      {events.map((evt, idx) => {
        const meta = EVENT_META[evt.event_type] || { icon: "•", label: evt.event_type, color: "bg-slate-100 text-slate-700" };
        return (
          <li key={evt._id || idx} className="ml-6">
            {/* Dot */}
            <span className="absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full bg-white border-2 border-slate-300 text-xs">
              {meta.icon}
            </span>

            <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${meta.color}`}>
                    {meta.label}
                  </span>
                  <span className="text-xs text-slate-400">#{idx + 1}</span>
                </div>
                <time className="text-xs text-slate-400 whitespace-nowrap">{formatDate(evt.timestamp)}</time>
              </div>

              <p className="text-sm text-slate-600 mt-2 break-all">
                <span className="font-medium">URL:</span>{" "}
                <a href={evt.page_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                  {evt.page_url}
                </a>
              </p>

              {evt.event_type === "click" && (
                <p className="text-sm text-slate-600 mt-1">
                  <span className="font-medium">Position:</span> ({Math.round(evt.x)}, {Math.round(evt.y)})
                  {evt.viewport_width && evt.viewport_height && (
                    <span className="text-slate-400 ml-2">
                      on {evt.viewport_width}×{evt.viewport_height} viewport
                    </span>
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
