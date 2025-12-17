import { AlertCircle, Signal, Minus } from "lucide-react";

interface Ticket {
  id: string;
  subject: string;
  customer: {
    name: string;
    avatar: string;
  };
  status: string; // Relaxed type to accept string from context
  priority: string; // Relaxed type
  assignee: string;
  lastUpdated: string;
}

interface TicketKanbanProps {
  tickets: Ticket[];
}

interface KanbanColumn {
  id: string;
  title: string;
  status: string;
}

const columns: KanbanColumn[] = [
  { id: "open", title: "Open", status: "Open" },
  { id: "in_progress", title: "In Progress", status: "In Progress" },
  { id: "pending", title: "Pending", status: "Pending" },
  { id: "resolved", title: "Resolved", status: "Resolved" },
  { id: "closed", title: "Closed", status: "Closed" },
];

function PriorityIcon({ priority }: { priority: Ticket["priority"] }) {
  if (priority === "Critical") {
    return (
      <div className="flex items-center" title="Critical Priority">
        <AlertCircle className="w-4 h-4 text-red-500" strokeWidth={2} />
      </div>
    );
  }

  if (priority === "High") {
    return (
      <div className="flex items-center" title="High Priority">
        <Signal className="w-4 h-4 text-orange-500" strokeWidth={2} />
      </div>
    );
  }

  if (priority === "Medium") {
    return (
      <div className="flex items-center" title="Medium Priority">
        <Signal className="w-4 h-4 text-amber-500" strokeWidth={2} />
      </div>
    );
  }

  return (
    <div className="flex items-center" title="Low Priority">
      <Minus className="w-4 h-4 text-slate-300" strokeWidth={2} />
    </div>
  );
}

function CustomerAvatar({ customer }: { customer: Ticket["customer"] }) {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div
        className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center flex-shrink-0"
        style={{
          fontFamily: "Poppins, sans-serif",
          fontWeight: 600,
          fontSize: "0.625rem",
          color: "white",
        }}
      >
        {customer.avatar}
      </div>
      <span
        className="text-slate-600 text-xs truncate"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        {customer.name}
      </span>
    </div>
  );
}

function KanbanCard({ ticket }: { ticket: Ticket }) {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-200 hover:shadow-md hover:-translate-y-1 transition-all duration-200 cursor-pointer mb-3">
      {/* Top Row: Ticket ID + Priority */}
      <div className="flex items-center justify-between mb-3">
        <span
          className="font-mono text-slate-400"
          style={{ fontSize: "0.75rem" }}
        >
          {ticket.id}
        </span>
        <PriorityIcon priority={ticket.priority} />
      </div>

      {/* Middle: Subject - Fixed height for uniformity */}
      <div className="h-10 mb-4">
        <p
          className="text-slate-700 line-clamp-2 overflow-hidden"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          {ticket.subject}
        </p>
      </div>

      {/* Bottom Row: Customer + Time */}
      <div className="flex items-center justify-between gap-2">
        <CustomerAvatar customer={ticket.customer} />
        <span
          className="text-slate-500 text-xs flex-shrink-0"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {ticket.lastUpdated}
        </span>
      </div>
    </div>
  );
}

export function TicketKanban({ tickets }: TicketKanbanProps) {
  // Group tickets by status
  const getTicketsByStatus = (status: Ticket["status"]) => {
    return tickets.filter((ticket) => ticket.status === status);
  };

  return (
    <div className="h-[calc(100vh-16rem)] sm:h-[calc(100vh-18rem)] md:h-[calc(100vh-280px)] overflow-x-auto overflow-y-hidden pb-4 no-scrollbar">
      <div className="flex gap-3 sm:gap-4 md:gap-6 h-full min-w-max">
        {columns.map((column) => {
          const columnTickets = getTicketsByStatus(column.status);

          return (
            <div
              key={column.id}
              className="min-w-[280px] w-[280px] sm:min-w-[300px] sm:w-[300px] md:min-w-[320px] md:w-80 flex flex-col h-full"
            >
              {/* Column Header */}
              <div className="mb-3 flex items-center justify-between flex-shrink-0">
                <h3
                  className="text-slate-500 uppercase"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                  }}
                >
                  {column.title}
                </h3>
                <span
                  className="text-slate-400 text-xs px-2 py-0.5 bg-slate-100 rounded-full"
                  style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
                >
                  {columnTickets.length}
                </span>
              </div>

              {/* Column Track - Cards Container with vertical scroll */}
              <div className="flex-1 overflow-y-auto overflow-x-hidden pr-2 no-scrollbar">
                {columnTickets.length > 0 ? (
                  columnTickets.map((ticket) => (
                    <KanbanCard key={ticket.id} ticket={ticket} />
                  ))
                ) : (
                  <div
                    className="text-center py-8 text-slate-400 text-sm"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    No tickets
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
