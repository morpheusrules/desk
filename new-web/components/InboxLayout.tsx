"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronDown,
  Clock,
  Inbox,
  AtSign,
  AlertCircle,
  Signal,
  Minus,
  X,
  ChevronLeft,
  ChevronRight,
  List,
  Loader2,
  Filter,
} from "lucide-react";
import { TicketConversationView } from "./TicketConversationView";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { useAuth } from "@/context/AuthContext";
import { useTickets } from "@/context/TicketContext";

// --- Types ---
interface TicketPreview {
  id: string;
  subject: string;
  customer: {
    name: string;
    initials: string;
  };
  status: "Open" | "In Progress" | "Resolved" | "Closed";
  priority: "Critical" | "High" | "Medium" | "Low";
  lastMessage: string;
  timestamp: string;
  unread: boolean;
  section: "YOUR_WORK" | "UNASSIGNED" | "MENTIONS";
}

interface Tab {
  id: string;
  ticketId: string;
  title: string;
}

export function InboxLayout() {
  const { user } = useAuth();
  const {
    tickets: contextTickets,
    loading,
    filters,
    updateFilter,
  } = useTickets();

  // Local state for tickets (mapped from context)
  const [tickets, setTickets] = useState<TicketPreview[]>([]);

  // Use filters from context
  const statusFilter = filters.status || "";
  const priorityFilter = filters.priority || "";
  const [expandedSections, setExpandedSections] = useState<string[]>([
    "YOUR_WORK",
    "UNASSIGNED",
  ]);
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeTabId, setActiveTabId] = useState<string | null>(null);
  const [isMobileQueueOpen, setIsMobileQueueOpen] = useState(false);

  // Sync Context Tickets to Local Preview Format
  useEffect(() => {
    if (!contextTickets) return;

    const mapTickets = () => {
      const mapped = contextTickets.map((t) => {
        // Determine section
        let section: TicketPreview["section"] = "UNASSIGNED";

        // Extract assignee ID handling both string and populated object
        const assignedTo = t.raw?.assignedToId;
        const assigneeId =
          assignedTo &&
          (typeof assignedTo === "object"
            ? assignedTo._id || assignedTo.id
            : assignedTo);

        // Debug Log
        if (process.env.NODE_ENV === "development") {
          // console.log(`Ticket ${t.id} - Raw Assignee: ${assignedTo}, ID: ${assigneeId}, User: ${user?.id}`);
        }

        if (user?.id && assigneeId === user.id) {
          section = "YOUR_WORK";
        } else if (!assigneeId) {
          section = "UNASSIGNED";
        } else {
          // If assigned to someone else, but visible to us, it's a mention/participation
          section = "MENTIONS";
        }

        // Map Status (Case insensitive check)
        let status: TicketPreview["status"] = "Open";
        const s = t.status.toLowerCase();
        if (s === "in_progress" || s === "pending") status = "In Progress";
        else if (s === "resolved") status = "Resolved";
        else if (s === "closed") status = "Closed";

        // Map Priority
        let priority: TicketPreview["priority"] = "Medium";
        const p = t.priority.toLowerCase();
        if (p === "urgent" || p === "critical") priority = "Critical";
        else if (p === "high") priority = "High";
        else if (p === "low") priority = "Low";

        return {
          id: t.id,
          subject: t.subject,
          customer: {
            name: t.customer.name,
            initials: t.customer.avatar, // Avatar from context is initials or "U"
          },
          status,
          priority,
          lastMessage: t.subject, // Context doesn't have description yet, use subject or raw
          timestamp: t.lastUpdated,
          unread: false,
          section,
        };
      });
      setTickets(mapped);
    };

    mapTickets();
  }, [contextTickets, user?.id]);

  // --- Handlers ---
  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  };

  const openTicketTab = (ticket: TicketPreview) => {
    // Check if tab already exists
    const existingTab = tabs.find((tab) => tab.ticketId === ticket.id);
    if (existingTab) {
      setActiveTabId(existingTab.id);
      setIsMobileQueueOpen(false); // Close mobile queue when ticket is selected
      return;
    }

    // Create new tab
    const newTab: Tab = {
      id: `tab-${Date.now()}`,
      ticketId: ticket.id,
      title:
        ticket.subject.substring(0, 30) +
        (ticket.subject.length > 30 ? "..." : ""),
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newTab.id);
    setIsMobileQueueOpen(false); // Close mobile queue when ticket is selected
  };

  const closeTab = (tabId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newTabs = tabs.filter((tab) => tab.id !== tabId);
    setTabs(newTabs);

    // If closing active tab, switch to previous tab
    if (activeTabId === tabId) {
      if (newTabs.length > 0) {
        setActiveTabId(newTabs[newTabs.length - 1].id);
      } else {
        setActiveTabId(null);
      }
    }
  };

  const activeTab = tabs.find((tab) => tab.id === activeTabId);

  // Group tickets by section
  const yourWorkTickets = tickets.filter((t) => t.section === "YOUR_WORK");
  const unassignedTickets = tickets.filter((t) => t.section === "UNASSIGNED");
  const mentionsTickets = tickets.filter((t) => t.section === "MENTIONS");

  return (
    <div className="absolute inset-0 flex h-full overflow-hidden bg-white">
      {/* Mobile Ticket Queue Backdrop */}
      <AnimatePresence>
        {isMobileQueueOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileQueueOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[80] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Ticket Queue Drawer */}
      <AnimatePresence>
        {isMobileQueueOpen && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed left-0 top-0 h-screen w-[280px] bg-white border-r border-slate-200 flex flex-col z-[90] lg:hidden"
          >
            {/* Header */}
            <div className="h-auto flex flex-col border-b border-slate-200 flex-shrink-0">
              <div className="h-14 flex items-center justify-between px-4">
                <h2
                  className="tracking-tight text-slate-900"
                  style={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: "1rem",
                    fontWeight: 600,
                  }}
                >
                  Ticket Queue
                </h2>
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-1 rounded-md bg-slate-100 text-slate-600"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    {tickets.length}
                  </span>
                  <button
                    onClick={() => setIsMobileQueueOpen(false)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 rounded-md hover:bg-slate-100 transition-colors flex items-center justify-center"
                  >
                    <X className="w-5 h-5" strokeWidth={2} />
                  </button>
                </div>
              </div>
              {/* Filter Bar Mobile */}
              <div className="px-4 py-2 flex items-center gap-2 bg-slate-50/50">
                <div className="relative flex-1">
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      updateFilter("status", e.target.value || undefined)
                    }
                    className="w-full text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 appearance-none"
                  >
                    <option value="">All Status</option>
                    <option value="open">Open</option>
                    <option value="pending">Pending</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <div className="relative flex-1">
                  <select
                    value={priorityFilter}
                    onChange={(e) =>
                      updateFilter("priority", e.target.value || undefined)
                    }
                    className="w-full text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 appearance-none"
                  >
                    <option value="">All Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Scrollable Section List */}
            <div className="flex-1 overflow-y-auto py-2">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="animate-spin text-slate-400" />
                </div>
              ) : (
                <>
                  {/* YOUR WORK Section */}
                  <AccordionSection
                    title="YOUR WORK"
                    count={yourWorkTickets.length}
                    isExpanded={expandedSections.includes("YOUR_WORK")}
                    onToggle={() => toggleSection("YOUR_WORK")}
                    icon={Clock}
                  >
                    {yourWorkTickets.map((ticket) => (
                      <TicketItem
                        key={ticket.id}
                        ticket={ticket}
                        isActive={activeTab?.ticketId === ticket.id}
                        onClick={() => openTicketTab(ticket)}
                      />
                    ))}
                    {yourWorkTickets.length === 0 && (
                      <div className="px-4 py-3 text-xs text-slate-400 text-center">
                        No tickets assigned
                      </div>
                    )}
                  </AccordionSection>

                  {/* UNASSIGNED Section */}
                  <AccordionSection
                    title="UNASSIGNED"
                    count={unassignedTickets.length}
                    isExpanded={expandedSections.includes("UNASSIGNED")}
                    onToggle={() => toggleSection("UNASSIGNED")}
                    icon={Inbox}
                  >
                    {unassignedTickets.map((ticket) => (
                      <TicketItem
                        key={ticket.id}
                        ticket={ticket}
                        isActive={activeTab?.ticketId === ticket.id}
                        onClick={() => openTicketTab(ticket)}
                      />
                    ))}
                    {unassignedTickets.length === 0 && (
                      <div className="px-4 py-3 text-xs text-slate-400 text-center">
                        No unassigned tickets
                      </div>
                    )}
                  </AccordionSection>

                  {/* MENTIONS Section */}
                  <AccordionSection
                    title="MENTIONS"
                    count={mentionsTickets.length}
                    isExpanded={expandedSections.includes("MENTIONS")}
                    onToggle={() => toggleSection("MENTIONS")}
                    icon={AtSign}
                  >
                    {mentionsTickets.length === 0 && (
                      <div className="px-4 py-8 text-center">
                        <p
                          className="tracking-tight text-slate-400"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.8125rem",
                          }}
                        >
                          No mentions yet
                        </p>
                      </div>
                    )}
                  </AccordionSection>
                </>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ===== COLUMN 2: TICKET LIST PANEL (Desktop Only) ===== */}
      <aside className="hidden lg:flex w-[280px] h-full bg-white border-r border-slate-200 flex-col overflow-hidden">
        {/* Header */}
        <div className="h-auto flex flex-col border-b border-slate-200 flex-shrink-0">
          <div className="h-14 flex items-center justify-between px-4">
            <h2
              className="tracking-tight text-slate-900"
              style={{
                fontFamily: "Poppins, sans-serif",
                fontSize: "1rem",
                fontWeight: 600,
              }}
            >
              Ticket Queue
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  updateFilter("status", undefined);
                  updateFilter("priority", undefined);
                }}
                className="p-1 text-slate-400 hover:text-slate-600"
                title="Clear Filters"
              >
                <Filter size={14} />
              </button>
              <span
                className="px-2 py-1 rounded-md bg-slate-100 text-slate-600"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                {tickets.length}
              </span>
            </div>
          </div>
          {/* Filter Bar Desktop */}
          <div className="px-4 py-2 flex items-center gap-2 bg-slate-50/50">
            <div className="relative flex-1">
              <select
                value={statusFilter}
                onChange={(e) =>
                  updateFilter("status", e.target.value || undefined)
                }
                className="w-full text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
              >
                <option value="">All Status</option>
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="relative flex-1">
              <select
                value={priorityFilter}
                onChange={(e) =>
                  updateFilter("priority", e.target.value || undefined)
                }
                className="w-full text-xs border border-slate-200 rounded-md px-2 py-1.5 bg-white text-slate-600 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
              >
                <option value="">All Priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
        </div>

        {/* Scrollable Section List */}
        <div className="flex-1 overflow-y-auto py-2">
          {loading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2
                className="animate-spin text-slate-400 opacity-50"
                size={24}
              />
            </div>
          ) : (
            <>
              {/* YOUR WORK Section */}
              <AccordionSection
                title="YOUR WORK"
                count={yourWorkTickets.length}
                isExpanded={expandedSections.includes("YOUR_WORK")}
                onToggle={() => toggleSection("YOUR_WORK")}
                icon={Clock}
              >
                {yourWorkTickets.map((ticket) => (
                  <TicketItem
                    key={ticket.id}
                    ticket={ticket}
                    isActive={activeTab?.ticketId === ticket.id}
                    onClick={() => openTicketTab(ticket)}
                  />
                ))}
                {yourWorkTickets.length === 0 && (
                  <div className="px-4 py-3 text-xs text-slate-400 text-center">
                    No tickets assigned
                  </div>
                )}
              </AccordionSection>

              {/* UNASSIGNED Section */}
              <AccordionSection
                title="UNASSIGNED"
                count={unassignedTickets.length}
                isExpanded={expandedSections.includes("UNASSIGNED")}
                onToggle={() => toggleSection("UNASSIGNED")}
                icon={Inbox}
              >
                {unassignedTickets.map((ticket) => (
                  <TicketItem
                    key={ticket.id}
                    ticket={ticket}
                    isActive={activeTab?.ticketId === ticket.id}
                    onClick={() => openTicketTab(ticket)}
                  />
                ))}
                {unassignedTickets.length === 0 && (
                  <div className="px-4 py-3 text-xs text-slate-400 text-center">
                    No unassigned tickets
                  </div>
                )}
              </AccordionSection>

              {/* MENTIONS Section */}
              <AccordionSection
                title="MENTIONS"
                count={mentionsTickets.length}
                isExpanded={expandedSections.includes("MENTIONS")}
                onToggle={() => toggleSection("MENTIONS")}
                icon={AtSign}
              >
                {mentionsTickets.length === 0 && (
                  <div className="px-4 py-8 text-center">
                    <p
                      className="tracking-tight text-slate-400"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.8125rem",
                      }}
                    >
                      No mentions yet
                    </p>
                  </div>
                )}
              </AccordionSection>
            </>
          )}
        </div>
      </aside>

      {/* ===== COLUMN 3: CONVERSATION WORKSPACE (Right - Fluid Width) ===== */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-white relative">
        {/* Mobile Ticket Queue Button - Only visible on mobile when tabs are hidden */}
        <button
          onClick={() => setIsMobileQueueOpen(true)}
          className="md:hidden fixed bottom-6 left-6 z-50 p-3 rounded-full bg-cyan-500 hover:bg-cyan-600 transition-colors shadow-lg"
          aria-label="Open ticket queue"
        >
          <List size={20} className="text-white" strokeWidth={2.5} />
        </button>

        {/* Tab Bar - Connected Browser Tab Style with Arrow Navigation */}
        <TabBar
          tabs={tabs}
          activeTabId={activeTabId || ""}
          onSelectTab={(id) => setActiveTabId(id)}
          onCloseTab={closeTab}
          onOpenMobileQueue={() => setIsMobileQueueOpen(true)}
        />

        {/* Conversation View */}
        <div className="flex-1 overflow-hidden bg-white">
          {activeTab ? (
            <TicketConversationView
              ticketId={activeTab.ticketId}
              onInfoClick={() => console.log("Info clicked")}
              onCloseTicket={() => console.log("Close ticket")}
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p
                  className="text-slate-400 tracking-tight"
                  style={{
                    fontFamily: "Poppins, sans-serif",
                    fontSize: "1.125rem",
                    fontWeight: 600,
                  }}
                >
                  No active tab
                </p>
                <p
                  className="text-slate-500 tracking-tight mt-2"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.875rem",
                  }}
                >
                  Select a ticket from the queue to open
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// --- Subcomponents ---

interface AccordionSectionProps {
  title: string;
  count: number;
  isExpanded: boolean;
  onToggle: () => void;
  icon: React.ElementType;
  children: React.ReactNode;
}

function AccordionSection({
  title,
  count,
  isExpanded,
  onToggle,
  icon: Icon,
  children,
}: AccordionSectionProps) {
  return (
    <div className="mb-1">
      {/* Header */}
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-slate-50 transition-colors group"
      >
        <div className="flex items-center gap-2.5">
          <Icon size={14} className="text-slate-400" strokeWidth={2} />
          <span
            className="uppercase tracking-wider text-slate-600"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.6875rem",
              fontWeight: 700,
            }}
          >
            {title}
          </span>
          <span
            className="px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.6875rem",
              fontWeight: 600,
            }}
          >
            {count}
          </span>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 0 : -90 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown
            size={14}
            className="text-slate-400 group-hover:text-slate-600 transition-colors"
            strokeWidth={2}
          />
        </motion.div>
      </button>

      {/* Content */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="py-1">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface TicketItemProps {
  ticket: TicketPreview;
  isActive: boolean;
  onClick: () => void;
}

function TicketItem({ ticket, isActive, onClick }: TicketItemProps) {
  const getPriorityIcon = (priority: TicketPreview["priority"]) => {
    switch (priority) {
      case "Critical":
        return { Icon: AlertCircle, color: "text-red-500" };
      case "High":
        return { Icon: Signal, color: "text-orange-500" };
      case "Medium":
        return { Icon: Signal, color: "text-amber-500" };
      case "Low":
        return { Icon: Minus, color: "text-slate-400" };
    }
  };

  const { Icon, color } = getPriorityIcon(ticket.priority);

  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 text-left transition-all group relative border-l-2 ${
        isActive
          ? "bg-cyan-50 border-l-cyan-500"
          : "hover:bg-slate-50 border-l-transparent"
      }`}
    >
      <div className="flex items-start">
        <div className="flex-1 min-w-0">
          {/* Customer Name + Priority */}
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`tracking-tight truncate ${
                isActive ? "text-cyan-900" : "text-slate-900"
              }`}
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.8125rem",
                fontWeight: 600,
              }}
            >
              {ticket.customer.name}
            </span>
            <Icon
              size={12}
              className={`flex-shrink-0 ${color}`}
              strokeWidth={2}
            />
          </div>

          {/* Subject */}
          <p
            className={`truncate tracking-tight mb-1 ${
              isActive
                ? "text-cyan-800"
                : ticket.unread
                ? "text-slate-700"
                : "text-slate-500"
            }`}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.8125rem",
              fontWeight: ticket.unread ? 500 : 400,
            }}
          >
            {ticket.subject}
          </p>

          {/* Timestamp + Unread Indicator */}
          <div className="flex items-center gap-2">
            <span
              className="tracking-tight text-slate-400"
              style={{ fontFamily: "Inter, sans-serif", fontSize: "0.6875rem" }}
            >
              {ticket.timestamp}
            </span>
            {ticket.unread && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

interface TabItemProps {
  tab: Tab;
  isActive: boolean;
  onSelect: () => void;
  onClose: (e: React.MouseEvent) => void;
}

function TabItem({ tab, isActive, onSelect, onClose }: TabItemProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onSelect}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`
        relative flex items-center justify-between gap-2 px-4 h-10 w-48
        border-t-2 border-l border-r -mb-px
        transition-colors duration-150 ease-in-out
        ${
          isActive
            ? "bg-white text-slate-900 border-t-cyan-500 border-l-slate-200 border-r-slate-200 z-10"
            : "bg-transparent text-slate-500 border-t-slate-200 border-l-slate-200 border-r-slate-200 hover:bg-slate-200/50 hover:text-slate-700"
        }
      `}
      style={{
        fontFamily: "Inter, sans-serif",
        fontSize: "0.8125rem",
        fontWeight: isActive ? 500 : 400,
      }}
    >
      <span className="flex-1 truncate text-left">{tab.title}</span>

      {/* Close Button */}
      <AnimatePresence>
        {(isHovered || isActive) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.1 }}
            onClick={onClose}
            className="flex-shrink-0 p-0.5 hover:bg-slate-300/50 rounded transition-colors"
          >
            <X
              size={12}
              className="text-slate-400 hover:text-slate-700"
              strokeWidth={2}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}

interface TabBarProps {
  tabs: Tab[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string, e: React.MouseEvent) => void;
  onOpenMobileQueue?: () => void;
}

function TabBar({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onOpenMobileQueue,
}: TabBarProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const TAB_WIDTH = 192; // w-48 = 192px
  const SCROLL_AMOUNT = TAB_WIDTH * 3; // Scroll 3 tabs at a time

  // Check scroll position to show/hide arrows
  const updateScrollButtons = () => {
    if (!scrollContainerRef.current) return;

    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
  };

  useEffect(() => {
    updateScrollButtons();
    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", updateScrollButtons);
      return () => container.removeEventListener("scroll", updateScrollButtons);
    }
  }, [tabs]);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -SCROLL_AMOUNT,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: SCROLL_AMOUNT,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="h-12 border-b border-slate-200 bg-[#F3F4F6] flex items-center relative flex-shrink-0 hidden md:flex">
      {/* Left Arrow */}
      <AnimatePresence>
        {canScrollLeft && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={scrollLeft}
            className="absolute left-2 z-20 p-1.5 rounded-full bg-slate-200/80 hover:bg-slate-300/80 transition-colors backdrop-blur-sm flex items-center justify-center"
          >
            <ChevronLeft size={16} className="text-slate-600" strokeWidth={2} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Tab Container */}
      <div
        ref={scrollContainerRef}
        className="flex items-center px-2 gap-1 overflow-x-hidden flex-1 h-full scroll-smooth"
      >
        {tabs.map((tab) => (
          <TabItem
            key={tab.id}
            tab={tab}
            isActive={activeTabId === tab.id}
            onSelect={() => onSelectTab(tab.id)}
            onClose={(e) => onCloseTab(tab.id, e)}
          />
        ))}
      </div>

      {/* Right Arrow */}
      <AnimatePresence>
        {canScrollRight && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={scrollRight}
            className="absolute right-2 z-20 p-1.5 rounded-full bg-slate-200/80 hover:bg-slate-300/80 transition-colors backdrop-blur-sm flex items-center justify-center"
          >
            <ChevronRight
              size={16}
              className="text-slate-600"
              strokeWidth={2}
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Mobile Queue Button - Only visible on mobile */}
      {onOpenMobileQueue && (
        <button
          onClick={onOpenMobileQueue}
          className="lg:hidden absolute left-2 z-20 p-1.5 rounded-full bg-cyan-500 hover:bg-cyan-600 transition-colors shadow-md"
          aria-label="Open ticket queue"
        >
          <List size={16} className="text-white" strokeWidth={2.5} />
        </button>
      )}
    </div>
  );
}
