"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Plus,
  Download,
  Search,
  List,
  LayoutGrid,
  Loader2,
} from "lucide-react";
import { FilterDropdown } from "./FilterDropdown";
import { DataTable } from "./DataTable";
import { TicketKanban } from "./TicketKanban";
import { TicketQuickActions } from "./TicketQuickActions";
import { StatusDotBadge, PriorityIcon } from "./ui/TicketBadges";
import { useTickets, Ticket } from "@/context/TicketContext";
import { formatDistanceToNow } from "date-fns";

// Use Ticket type from Context

// Mock data removed

function CustomerAvatar({ customer }: { customer: Ticket["customer"] }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center flex-shrink-0"
        style={{
          fontFamily: "Poppins, sans-serif",
          fontWeight: 600,
          fontSize: "0.75rem",
          color: "white",
        }}
      >
        {customer.avatar}
      </div>
      <span
        className="text-slate-700"
        style={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem" }}
      >
        {customer.name}
      </span>
    </div>
  );
}

export function TicketsPage() {
  const router = useRouter();
  // Use Ticket Context
  const { tickets, loading, filters, updateFilter } = useTickets();
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const columns = [
    {
      key: "details",
      header: "Ticket Details",
      render: (ticket: Ticket) => (
        <div>
          <p
            className="text-sm text-slate-900 max-w-[200px] lg:max-w-[300px] truncate font-medium font-inter"
            title={ticket.subject}
          >
            {ticket.subject}
          </p>
          <span className="text-xs text-slate-500 font-mono mt-0.5 inline-block">
            #{ticket.id}
          </span>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      width: "220px",
      render: (ticket: Ticket) => <CustomerAvatar customer={ticket.customer} />,
    },
    {
      key: "status",
      header: "Status",
      width: "120px",
      render: (ticket: Ticket) => <StatusDotBadge status={ticket.status} />,
    },
    {
      key: "priority",
      header: "Priority",
      width: "120px",
      render: (ticket: Ticket) => <PriorityIcon priority={ticket.priority} />,
    },
    {
      key: "assignee",
      header: "Assignee",
      render: (ticket: Ticket) => (
        <span className="text-slate-700 text-sm font-inter">
          {ticket.assignee}
        </span>
      ),
    },
    {
      key: "lastUpdated",
      header: "Last Updated",
      width: "140px",
      render: (ticket: Ticket) => (
        <span className="text-slate-500 text-sm font-inter">
          {ticket.lastUpdated}
        </span>
      ),
    },
    {
      key: "actions",
      header: "",
      width: "100px",
      align: "right" as const,
      render: (ticket: Ticket) => (
        <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <TicketQuickActions
            ticketId={ticket.id}
            onResolve={(id) => console.log("Resolve ticket:", id)}
            onReassign={(id) => console.log("Reassign ticket:", id)}
            onAssignToAI={(id) => console.log("Assign to AI:", id)}
            onDelete={(id) => console.log("Delete ticket:", id)}
          />
        </div>
      ),
    },
  ];

  // Handlers for updating context
  const handleStatusChange = (statuses: string[]) => {
    // Pick first one for now as per API limitation in this sprint
    updateFilter("status", statuses.length > 0 ? statuses[0] : undefined);
  };

  const handlePriorityChange = (priorities: string[]) => {
    updateFilter("priority", priorities.length > 0 ? priorities[0] : undefined);
  };

  // Convert context filters back to arrays for UI dropdowns
  const selectedStatuses = filters.status ? [filters.status] : [];
  const selectedPriorities = filters.priority ? [filters.priority] : [];
  const selectedAssignees = filters.assignee ? [filters.assignee] : [];

  // Data fetching is now handled by TicketContext!

  // Filter options
  const statusOptions = [
    { value: "open", label: "Open", count: 143 },
    { value: "pending", label: "Pending", count: 67 },
    { value: "resolved", label: "Resolved", count: 892 },
    { value: "escalated", label: "Escalated", count: 12 },
  ];

  const priorityOptions = [
    { value: "critical", label: "Critical", count: 8 },
    { value: "high", label: "High", count: 45 },
    { value: "medium", label: "Medium", count: 156 },
    { value: "low", label: "Low", count: 203 },
  ];

  const assigneeOptions = [
    { value: "sarah", label: "Sarah Chen", count: 34 },
    { value: "michael", label: "Michael Torres", count: 28 },
    { value: "emma", label: "Emma Williams", count: 31 },
    { value: "james", label: "James Anderson", count: 25 },
    { value: "lisa", label: "Lisa Kumar", count: 29 },
    { value: "david", label: "David Park", count: 24 },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-slate-900 mb-1"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.875rem",
              fontWeight: 700,
            }}
          >
            Tickets
          </h1>
          <p
            className="text-slate-500"
            style={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem" }}
          >
            Manage and track all customer support requests
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Export CSV Button */}
          <button
            className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <Download className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:inline">Export CSV</span>
            <span className="sm:hidden">Export</span>
          </button>
          {/* New Ticket Button */}
          <button
            className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">New Ticket</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>

      {/* Control Bar - Filters (with glass effect) */}
      <div className="sticky top-0 z-10 -mx-4 sm:-mx-8 px-4 sm:px-8 py-3 sm:py-4 backdrop-blur-sm bg-white/90 border-b border-slate-100">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="w-full lg:flex-1 lg:min-w-[300px] relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              strokeWidth={2}
            />
            <input
              type="text"
              placeholder="Search subject or customer..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/20 focus:border-cyan-400 transition-all"
              style={{ fontFamily: "Inter, sans-serif" }}
            />
          </div>

          {/* Filters Row */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter */}
            <FilterDropdown
              label="Status"
              options={statusOptions}
              selected={selectedStatuses}
              onSelectionChange={handleStatusChange}
              isOpen={activeFilter === "status"}
              onToggle={() =>
                setActiveFilter(activeFilter === "status" ? null : "status")
              }
              onClose={() => setActiveFilter(null)}
            />

            {/* Priority Filter */}
            <FilterDropdown
              label="Priority"
              options={priorityOptions}
              selected={selectedPriorities}
              onSelectionChange={handlePriorityChange}
              isOpen={activeFilter === "priority"}
              onToggle={() =>
                setActiveFilter(activeFilter === "priority" ? null : "priority")
              }
              onClose={() => setActiveFilter(null)}
            />

            {/* Assignee Filter - Placeholder for now */}
            {/* 
            <FilterDropdown
              label="Assignee"
              options={assigneeOptions}
              selected={selectedAssignees}
              onSelectionChange={(val) => console.log("Assignee filter not implemented yet", val)} 
              isOpen={activeFilter === "assignee"}
              onToggle={() =>
                setActiveFilter(activeFilter === "assignee" ? null : "assignee")
              }
              onClose={() => setActiveFilter(null)}
            />
            */}

            {/* Spacer */}
            <div className="flex-1 min-w-[20px] hidden lg:block" />

            {/* View Toggle */}
            <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 ml-auto">
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded transition-colors flex items-center justify-center flex-shrink-0 ${
                  viewMode === "list"
                    ? "bg-white text-cyan-600 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
                title="List View"
              >
                <List className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
              </button>
              <button
                onClick={() => setViewMode("kanban")}
                className={`p-2 rounded transition-colors flex items-center justify-center flex-shrink-0 ${
                  viewMode === "kanban"
                    ? "bg-white text-cyan-600 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
                title="Kanban Board"
              >
                <LayoutGrid className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Conditional View Rendering with Smooth Crossfade */}
      <AnimatePresence mode="wait">
        {viewMode === "list" ? (
          <motion.div
            key="list"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            {/* Tickets Table */}
            <div style={{ height: "600px" }}>
              <DataTable
                data={tickets}
                columns={columns}
                loading={loading}
                emptyState={
                  <div className="flex flex-col items-center justify-center p-12 text-slate-400 bg-white rounded-lg border border-slate-100 border-dashed m-4">
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-3">
                      <Search className="w-6 h-6 text-slate-300" />
                    </div>
                    <p className="font-medium">No tickets found</p>
                    <p className="text-sm text-slate-400 mt-1">
                      Try adjusting your search or filters
                    </p>
                  </div>
                }
                onRowClick={() => router.push("/ticket-inbox")}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="kanban"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            {/* Kanban Board */}
            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
              </div>
            ) : (
              <TicketKanban tickets={tickets as any} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
