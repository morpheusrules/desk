"use client";
import { useRouter } from "next/navigation";
import {
  Ticket,
  Zap,
  TrendingUp,
  BrainCircuit,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle,
  Signal,
  Minus,
} from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string;
  icon: any;
  trend?: string;
  trendUp?: boolean;
}

interface TicketRow {
  id: string;
  subject: string;
  customer: string;
  status: "Open" | "In Progress" | "Resolved" | "Escalated";
  priority: "High" | "Medium" | "Low";
  date: string;
}

const metrics: MetricCardProps[] = [
  {
    title: "Open Tickets",
    value: "143",
    icon: Ticket,
    trend: "+12.5%",
    trendUp: true,
  },
  {
    title: "Avg Response Time",
    value: "2.4h",
    icon: Zap,
    trend: "-18%",
    trendUp: true,
  },
  {
    title: "AI Resolution Rate",
    value: "87%",
    icon: TrendingUp,
    trend: "+5.2%",
    trendUp: true,
  },
  {
    title: "AI Sentiment Score",
    value: "8.7/10",
    icon: BrainCircuit,
    trend: "+0.3",
    trendUp: true,
  },
];

const tickets: TicketRow[] = [
  {
    id: "TKT-1024",
    subject: "Unable to access dashboard after login",
    customer: "Sarah Chen",
    status: "Open",
    priority: "High",
    date: "2 min ago",
  },
  {
    id: "TKT-1023",
    subject: "Billing discrepancy for November invoice",
    customer: "Michael Torres",
    status: "In Progress",
    priority: "High",
    date: "15 min ago",
  },
  {
    id: "TKT-1022",
    subject: "Feature request: Dark mode support",
    customer: "Emma Williams",
    status: "Open",
    priority: "Medium",
    date: "1 hour ago",
  },
  {
    id: "TKT-1021",
    subject: "Integration with Slack not working properly",
    customer: "James Anderson",
    status: "In Progress",
    priority: "High",
    date: "2 hours ago",
  },
  {
    id: "TKT-1020",
    subject: "Question about API rate limits",
    customer: "Lisa Kumar",
    status: "Resolved",
    priority: "Low",
    date: "3 hours ago",
  },
  {
    id: "TKT-1019",
    subject: "Payment method update needed",
    customer: "David Park",
    status: "Escalated",
    priority: "Medium",
    date: "5 hours ago",
  },
];

function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  trendUp,
}: MetricCardProps) {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <p
            className="text-slate-500 text-xs uppercase mb-2"
            style={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 600,
              letterSpacing: "0.05em",
            }}
          >
            {title}
          </p>
          <p
            className="text-slate-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "2rem",
              fontWeight: 600,
            }}
          >
            {value}
          </p>
        </div>
        <Icon className="w-5 h-5 text-slate-400" strokeWidth={2} />
      </div>
      {trend && (
        <div className="flex items-center gap-1.5">
          {trendUp ? (
            <ArrowUpRight
              className="w-3.5 h-3.5 text-emerald-600"
              strokeWidth={2}
            />
          ) : (
            <ArrowDownRight
              className="w-3.5 h-3.5 text-rose-600"
              strokeWidth={2}
            />
          )}
          <span
            className={`text-xs ${
              trendUp ? "text-emerald-600" : "text-rose-600"
            }`}
            style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
          >
            {trend}
          </span>
          <span
            className="text-slate-500 text-xs"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            vs last month
          </span>
        </div>
      )}
    </div>
  );
}

function StatusDotBadge({ status }: { status: TicketRow["status"] }) {
  const styles = {
    Open: { dot: "bg-blue-500", text: "text-slate-600" },
    "In Progress": { dot: "bg-amber-500", text: "text-slate-600" },
    Resolved: { dot: "bg-emerald-500", text: "text-slate-600" },
    Escalated: { dot: "bg-red-500", text: "text-slate-600" },
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`w-1.5 h-1.5 rounded-full ${styles[status].dot}`} />
      <span
        className={`${styles[status].text}`}
        style={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem" }}
      >
        {status}
      </span>
    </div>
  );
}

function PriorityIcon({ priority }: { priority: TicketRow["priority"] }) {
  if (priority === "High") {
    return (
      <div className="flex items-center" title="High Priority">
        <AlertCircle className="w-4 h-4 text-red-500" strokeWidth={2} />
      </div>
    );
  }

  if (priority === "Medium") {
    return (
      <div className="flex items-center" title="Medium Priority">
        <Signal className="w-4 h-4 text-orange-500" strokeWidth={2} />
      </div>
    );
  }

  return (
    <div className="flex items-center" title="Low Priority">
      <Minus className="w-4 h-4 text-slate-300" strokeWidth={2} />
    </div>
  );
}

export function Dashboard() {
  const router = useRouter();

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1
          className="text-slate-900 mb-2"
          style={{
            fontFamily: "Poppins, sans-serif",
            fontSize: "1.875rem",
            fontWeight: 600,
          }}
        >
          Dashboard
        </h1>
        <p
          className="text-slate-500"
          style={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem" }}
        >
          Monitor your support performance and AI insights
        </p>
      </div>

      {/* HUD - Metrics */}
      <section>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric) => (
            <MetricCard key={metric.title} {...metric} />
          ))}
        </div>
      </section>

      {/* Ticket Feed */}
      <section>
        <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h3
              className="text-slate-900"
              style={{
                fontFamily: "Poppins, sans-serif",
                fontSize: "1.125rem",
                fontWeight: 600,
              }}
            >
              Recent Tickets
            </h3>
            <button
              className="text-cyan-500 hover:text-cyan-600 text-sm transition-colors"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
            >
              View all
            </button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-white border-b border-slate-100">
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase tracking-wider"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    Subject
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase tracking-wider"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    Customer
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase tracking-wider"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    Status
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase tracking-wider"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    Priority
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase tracking-wider"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket, index) => (
                  <tr
                    key={ticket.id}
                    className={`
                      border-b border-slate-50 hover:bg-slate-50/50 transition-colors cursor-pointer
                      ${index === tickets.length - 1 ? "border-b-0" : ""}
                    `}
                    onClick={() => router.push("/ticket-inbox")}
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-baseline gap-2">
                        <p
                          className="text-slate-700"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.875rem",
                            fontWeight: 500,
                          }}
                        >
                          {ticket.subject}
                        </p>
                        <span
                          className="font-mono text-slate-400"
                          style={{ fontSize: "0.75rem" }}
                        >
                          #{ticket.id}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <p
                        className="text-slate-700"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                        }}
                      >
                        {ticket.customer}
                      </p>
                    </td>
                    <td className="px-6 py-3">
                      <StatusDotBadge status={ticket.status} />
                    </td>
                    <td className="px-6 py-3">
                      <PriorityIcon priority={ticket.priority} />
                    </td>
                    <td className="px-6 py-3">
                      <p
                        className="text-slate-500"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                        }}
                      >
                        {ticket.date}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
