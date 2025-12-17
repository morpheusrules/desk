import { AlertCircle, Signal, Minus } from "lucide-react";

export function StatusDotBadge({ status }: { status: string }) {
  // Normalize status to match keys (capitalize first letter, or handle case insensitivity)
  // API might return lowercase 'open', 'pending'.
  // Map lowercase to display format.

  const statusKey =
    status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();

  const styles: Record<string, { dot: string; text: string }> = {
    Open: { dot: "bg-blue-500", text: "text-blue-700" },
    Pending: { dot: "bg-amber-500", text: "text-amber-700" },
    Resolved: { dot: "bg-emerald-500", text: "text-emerald-700" },
    Escalated: { dot: "bg-red-500", text: "text-red-700" },
    // Fallback
    Closed: { dot: "bg-slate-500", text: "text-slate-700" },
  };

  const style = styles[statusKey] || styles.Open;

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${style.dot}`} />
      <span
        className={`${style.text}`}
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        {statusKey}
      </span>
    </div>
  );
}

export function PriorityIcon({ priority }: { priority: string }) {
  const priorityKey = priority ? priority.toLowerCase() : "low";

  if (priorityKey === "critical") {
    return (
      <div className="flex items-center gap-2" title="Critical Priority">
        <AlertCircle className="w-4 h-4 text-red-500" strokeWidth={2} />
        <span
          className="text-red-700"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          Critical
        </span>
      </div>
    );
  }

  if (priorityKey === "high") {
    return (
      <div className="flex items-center gap-2" title="High Priority">
        <Signal className="w-4 h-4 text-orange-500" strokeWidth={2} />
        <span
          className="text-orange-700"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          High
        </span>
      </div>
    );
  }

  if (priorityKey === "medium") {
    return (
      <div className="flex items-center gap-2" title="Medium Priority">
        <Signal className="w-4 h-4 text-amber-500" strokeWidth={2} />
        <span
          className="text-amber-700"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          Medium
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2" title="Low Priority">
      <Minus className="w-4 h-4 text-slate-400" strokeWidth={2} />
      <span
        className="text-slate-600"
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        Low
      </span>
    </div>
  );
}
