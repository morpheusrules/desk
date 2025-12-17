import { useState, useEffect, useRef, useCallback } from "react";
import {
  MoreHorizontal,
  Phone,
  Video,
  Paperclip,
  Send,
  Sparkles,
  CheckCircle2,
  Clock,
  MoreVertical,
  Reply,
  Lock,
  ChevronDown,
  Mail,
  MessageCircle,
  MessageSquare,
  X,
  FileText,
  Image as ImageIcon,
  GitMerge,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TicketDetailsDrawer } from "./TicketDetailsDrawer";
import { MergeTicketModal } from "./MergeTicketModal";
import { TicketSummaryOverlay } from "./TicketSummaryOverlay";
import React from "react";
import ReactMarkdown from "react-markdown";
import { useToast } from "./ToastContext";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import { convert } from "html-to-text";

// Helper to determine render capability
const renderMessageContent = (content: string, components: any) => {
  const trimmed = content.trim();

  // 1. Full HTML Page -> Iframe
  if (trimmed.startsWith("<!DOCTYPE") || trimmed.startsWith("<html")) {
    return (
      <div className="w-full h-[500px] overflow-hidden rounded-md border border-slate-100 bg-white">
        <iframe
          srcDoc={content}
          className="w-full h-full"
          title="Email Content"
          sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin"
        />
      </div>
    );
  }

  // 2. Partial HTML -> Convert to Text -> Markdown
  // Simple heuristic: contains closing tags or typical start tags
  const isHtml = /<[a-z][\s\S]*>/i.test(trimmed);
  if (isHtml) {
    // Use html-to-text to strip tags and preserve layout roughly
    try {
      const text = convert(content, {
        wordwrap: 130,
        selectors: [
          { selector: "a", options: { hideLinkHrefIfSameAsText: true } },
          { selector: "img", format: "skip" }, // Skip images in text preview, maybe show as attachment?
        ],
      });
      return <ReactMarkdown components={components}>{text}</ReactMarkdown>;
    } catch (e) {
      console.error("Failed to convert HTML to text", e);
      // Fallback to simpler render or raw
    }
  }

  // 3. Plain Text / Markdown -> Markdown
  return <ReactMarkdown components={components}>{content}</ReactMarkdown>;
};

// ... inside the component loop ...
// Replace the message rendering block with:
// {renderMessageContent(item.content)}

interface TicketConversationViewProps {
  ticketId: string;
  onInfoClick?: () => void;
  onCloseTicket?: () => void;
}

interface Ticket {
  _id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  customerId: string;
  createdAt: string;
}

interface Customer {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
}

interface TimelineItem {
  id: string | number;
  type: "message" | "note" | "event" | "ai_insight";
  sender?: "customer" | "agent" | "system";
  name?: string;
  role?: "customer" | "agent" | "system";
  avatar?: string;
  content: string;
  timestamp: string;
  title?: string; // For AI insights
  suggestedReply?: string; // For AI insights
}

// Mock data removed

export function TicketConversationView({
  ticketId,
  onInfoClick,
  onCloseTicket,
}: TicketConversationViewProps) {
  const toast = useToast();
  const { user } = useAuth();
  const [composerMode, setComposerMode] = useState<"reply" | "note">("reply");
  const [selectedChannel, setSelectedChannel] = useState<
    "email" | "whatsapp" | "sms"
  >("email");
  const [showChannelDropdown, setShowChannelDropdown] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [composerText, setComposerText] = useState("");
  const [isSending, setIsSending] = useState(false);

  const [attachments, setAttachments] = useState<File[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<
    "open" | "pending" | "solved"
  >("open");
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(0); // Key to force file input reset
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  // Resizable Composer State
  const [composerHeight, setComposerHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);
  const resizeStartY = useRef(0);
  const resizeStartHeight = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const channelDropdownRef = useRef<HTMLDivElement>(null);
  const actionMenuRef = useRef<HTMLDivElement>(null);

  // State to hold API data
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDrafting, setIsDrafting] = useState(false);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<
    Set<string | number>
  >(new Set());

  // Constants
  const MIN_HEIGHT = 180;
  const MAX_HEIGHT = 700;

  const [threadId, setThreadId] = useState<string | null>(null);

  // Fetch Data (Ticket, Customer, Messages)
  useEffect(() => {
    const fetchData = async () => {
      if (!ticketId) return;
      setIsLoading(true);
      try {
        // 1. Fetch Ticket
        const ticketData = (await api.tickets.get(
          ticketId
        )) as unknown as Ticket;
        setTicket(ticketData);

        // 2. Fetch Customer
        let customerData: any = null;
        if (ticketData.customerId) {
          try {
            // Handle populated customer object vs string ID
            if (typeof ticketData.customerId === "object") {
              customerData = ticketData.customerId;
            } else {
              customerData = (await api.customers.get(
                ticketData.customerId
              )) as unknown as Customer;
            }
            setCustomer(customerData);
          } catch (error) {
            console.error("Failed to fetch customer", error);
          }
        }

        // 3. Fetch Thread & Messages
        try {
          // Get thread for this ticket
          const thread = (await api.threads.getByTicket(ticketId)) as any;
          if (thread && thread._id) {
            setThreadId(thread._id);

            // Get messages for the thread
            const messagesData = (await api.threads.getMessages(
              thread._id
            )) as any;
            const messages = Array.isArray(messagesData)
              ? messagesData
              : messagesData.data || [];

            // Map to timeline items
            const mappedItems: TimelineItem[] = messages.map((m: any) => ({
              id: m._id || Math.random(),
              type: m.messageType === "external" ? "message" : "note", // messageType is typically external/internal
              content: m.content,
              sender: m.authorType === "customer" ? "customer" : "agent",
              role: m.authorType === "customer" ? "customer" : "agent",
              name: m.authorType === "customer" ? "Customer" : "You", // TODO: Better name mapping if available
              timestamp: m.createdAt
                ? formatDistanceToNow(new Date(m.createdAt), {
                    addSuffix: true,
                  })
                : "",
              avatar:
                m.authorType === "customer"
                  ? "https://i.pravatar.cc/150?u=customer"
                  : "https://i.pravatar.cc/150?u=agent",
            }));

            setTimelineItems(mappedItems);
          } else {
            setTimelineItems([]);
            setThreadId(null);
          }
        } catch (threadError) {
          console.log("No thread found for ticket yet", threadError);
          setTimelineItems([]);
        }
      } catch (error) {
        console.error("Failed to load ticket data", error);
        toast.error("Error", "Failed to load ticket details");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [ticketId, toast]);

  // Adjust composer height when attachments are added/removed
  useEffect(() => {
    const baseHeight = 200; // Default height
    const attachmentRowHeight = 50; // Extra height per attachment row (approximate)

    if (attachments.length > 0) {
      // Add extra height when attachments are present
      const newHeight = baseHeight + attachmentRowHeight;
      setComposerHeight(Math.min(MAX_HEIGHT, newHeight));
    } else {
      // Reset to base height when no attachments
      setComposerHeight(baseHeight);
    }
  }, [attachments.length, MAX_HEIGHT]);

  // Close status dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(event.target as Node)
      ) {
        setShowStatusDropdown(false);
      }
    };

    if (showStatusDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showStatusDropdown]);

  // Close channel dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        channelDropdownRef.current &&
        !channelDropdownRef.current.contains(event.target as Node)
      ) {
        setShowChannelDropdown(false);
      }
    };

    if (showChannelDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showChannelDropdown]);

  // Close action menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        actionMenuRef.current &&
        !actionMenuRef.current.contains(event.target as Node)
      ) {
        setShowActionMenu(false);
      }
    };

    if (showActionMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showActionMenu]);

  // Channel configuration
  const CHANNELS = {
    email: { icon: Mail, label: "Email" },
    whatsapp: { icon: MessageCircle, label: "WhatsApp" },
    sms: { icon: MessageSquare, label: "SMS" },
  };

  // Status configuration
  const STATUS_OPTIONS = {
    open: { label: "Open", color: "#06B6D4", dotColor: "bg-cyan-500" },
    pending: { label: "Pending", color: "#F59E0B", dotColor: "bg-amber-500" },
    solved: { label: "Solved", color: "#10B981", dotColor: "bg-emerald-500" },
  };

  // Custom Markdown Components for Premium Styling
  const markdownComponents = {
    p: ({ children }: any) => (
      <p className="leading-relaxed mb-3 last:mb-0">{children}</p>
    ),
    strong: ({ children }: any) => (
      <strong className="font-semibold text-slate-900">{children}</strong>
    ),
    em: ({ children }: any) => (
      <em className="italic text-slate-700">{children}</em>
    ),
    ul: ({ children }: any) => (
      <ul className="list-disc pl-5 mb-3 space-y-1 last:mb-0">{children}</ul>
    ),
    ol: ({ children }: any) => (
      <ol className="list-decimal pl-5 mb-3 space-y-1 last:mb-0">{children}</ol>
    ),
    li: ({ children }: any) => <li className="leading-relaxed">{children}</li>,
    a: ({ href, children }: any) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-cyan-600 hover:text-cyan-700 underline underline-offset-2"
      >
        {children}
      </a>
    ),
    code: ({ children }: any) => (
      <code
        className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-slate-700"
        style={{ fontSize: "0.75rem" }}
      >
        {children}
      </code>
    ),
  };

  // Helper function to get mood styling
  const getMoodStyle = (mood: string) => {
    const moodMap: Record<string, { color: string; bg: string }> = {
      Frustrated: { color: "#dc2626", bg: "#fee2e2" }, // Red
      Upset: { color: "#dc2626", bg: "#fee2e2" }, // Red
      Annoyed: { color: "#ea580c", bg: "#ffedd5" }, // Orange
      Worried: { color: "#f59e0b", bg: "#fef3c7" }, // Amber
      Concerned: { color: "#f59e0b", bg: "#fef3c7" }, // Amber
      Confused: { color: "#8b5cf6", bg: "#ede9fe" }, // Purple
      Curious: { color: "#06b6d4", bg: "#cffafe" }, // Cyan
      Interested: { color: "#10b981", bg: "#d1fae5" }, // Green
      Happy: { color: "#10b981", bg: "#d1fae5" }, // Green
    };
    return moodMap[mood] || { color: "#64748b", bg: "#f1f5f9" }; // Default gray
  };

  // Computed/Fallback Data for Render
  const TICKET_DATA = ticket
    ? {
        id: ticket._id || ticketId,
        subject: ticket.subject,
        customer: {
          name: customer
            ? `${customer.firstName} ${customer.lastName}`
            : "Unknown Customer",
          company: customer?.company || "Company",
          tier: "Standard",
          mood: "Neutral", // Not in API yet
          avatar: "https://i.pravatar.cc/150",
        },
        status: ticket.status || "Open",
        priority: ticket.priority || "Medium",
      }
    : {
        id: ticketId,
        subject: "Loading...",
        customer: {
          name: "...",
          company: "...",
          tier: "...",
          mood: "...",
          avatar: "",
        },
        status: "...",
        priority: "...",
      };

  const THREAD_ITEMS = timelineItems;

  // Reset dismissed suggestions when ticket changes
  useState(() => {
    setDismissedSuggestions(new Set());
    setComposerText("");
  });

  const handleAcceptSuggestion = (suggestion: string) => {
    setComposerText(suggestion);
    setComposerMode("reply");
  };

  const handleAcceptAndSend = (suggestion: string) => {
    // In a real app, this would send the message
    console.log("Sending message:", suggestion);
    alert("Message sent to customer!");
  };

  const handleDismissSuggestion = (itemId: string | number) => {
    setDismissedSuggestions((prev) => new Set([...prev, itemId]));
  };

  // File Attachment Handlers
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Append new files to existing attachments
      setAttachments((prev) => [...prev, ...Array.from(files)]);
      // Increment key to force input reset
      setFileInputKey((prev) => prev + 1);

      // Show success toast
      const fileCount = files.length;
      toast.success(
        `${fileCount} File${fileCount > 1 ? "s" : ""} Attached`,
        fileCount === 1 ? files[0].name : `${fileCount} files ready to send.`
      );
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  // Helper to get file icon
  const getFileIcon = (file: File) => {
    if (file.type.startsWith("image/")) {
      return ImageIcon;
    }
    return FileText;
  };

  // Quick Resolve/Re-open Handler (Header Button)
  const handleQuickResolve = async () => {
    if (!ticketId) return;

    try {
      if (selectedStatus === "solved") {
        // Re-open the ticket
        await api.tickets.update(ticketId, { status: "open" });
        setSelectedStatus("open");
        // Update local ticket state
        setTicket((prev) => (prev ? { ...prev, status: "open" } : null));
        toast.info(
          "Ticket Re-opened",
          "The ticket has been set back to Open status."
        );
      } else {
        // Resolve the ticket
        await api.tickets.update(ticketId, { status: "resolved" });
        setSelectedStatus("solved");
        // Update local ticket state
        setTicket((prev) => (prev ? { ...prev, status: "resolved" } : null));
        toast.success(
          "Ticket Resolved",
          "The ticket has been marked as solved."
        );
      }
    } catch (error) {
      console.error("Failed to update ticket status", error);
      toast.error("Error", "Failed to update ticket status");
    }
  };

  // Send Handler with Status and Attachments
  const handleSend = async () => {
    // Validation: must have text OR attachments
    if (!composerText.trim() && attachments.length === 0) {
      toast.error(
        "Message Required",
        "Please add a message or attachment before sending."
      );
      return;
    }

    try {
      setIsSending(true);
      const messageType = composerMode === "note" ? "internal" : "external";

      // If we have a threadId, use it. If not, try to create one or use ticket endpoint.
      let currentThreadId = threadId;

      if (!currentThreadId) {
        // If no thread exists, create one or just use API that handles it.
        // Fallback to ticket sendMessage which might handle thread creation
        await api.tickets.sendMessage(ticketId, {
          content: composerText,
          messageType,
          channel: selectedChannel as any, // Only for external
        });

        // Re-fetch thread info to establish ID for next time
        const thread = (await api.threads.getByTicket(ticketId)) as any;
        if (thread && thread._id) setThreadId(thread._id);
      } else {
        // Use threads API
        await api.threads.sendMessage(currentThreadId, {
          content: composerText,
          messageType,
          channel: selectedChannel as any,
        });
      }

      toast.success(
        messageType === "internal" ? "Internal Note Added" : "Reply Sent"
      );

      // Refresh timeline
      if (ticketId) {
        const thread = (await api.threads.getByTicket(ticketId)) as any;
        if (thread && thread._id) {
          const messagesData = (await api.threads.getMessages(
            thread._id
          )) as any;
          const messages = Array.isArray(messagesData)
            ? messagesData
            : messagesData.data || [];

          // Map to timeline items using authorType
          const mappedItems: TimelineItem[] = messages.map((m: any) => ({
            id: m._id || Math.random(),
            type: m.messageType === "internal" ? "note" : "message",
            content: m.content,
            sender: m.authorType === "customer" ? "customer" : "agent",
            role: m.authorType === "customer" ? "customer" : "agent",
            name: m.authorType === "customer" ? "Customer" : "You",
            timestamp: m.createdAt
              ? formatDistanceToNow(new Date(m.createdAt), { addSuffix: true })
              : "",
            avatar:
              m.authorType === "customer"
                ? "https://i.pravatar.cc/150?u=customer"
                : "https://i.pravatar.cc/150?u=agent",
          }));
          setTimelineItems(mappedItems);
        }
      }

      // Update ticket status if it doesn't match selectedStatus (e.g. "Submit as Solved")
      if (
        ticket &&
        selectedStatus !== ticket.status.toLowerCase() &&
        selectedStatus !== "open"
      ) {
        // "open" is default, ignore if ticket is already open? No, verify logic.
        // Status mapping: 'open', 'pending', 'solved' (ui) -> 'open', 'pending', 'resolved' (api)
        let startStatus = selectedStatus as string;
        if (startStatus === "solved") startStatus = "resolved";

        if (startStatus !== ticket.status) {
          await api.tickets.update(ticketId, { status: startStatus as any });
          setTicket((prev) => (prev ? { ...prev, status: startStatus } : null));
        }
      }

      setComposerText("");
      setAttachments([]);
    } catch (e) {
      console.error(e);
      toast.error("Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  // Check if send button should be enabled
  const canSend = composerText.trim().length > 0 || attachments.length > 0;

  // Resize Handlers
  const handleResizeStart = (e: React.MouseEvent) => {
    setIsResizing(true);
    resizeStartY.current = e.clientY;
    resizeStartHeight.current = composerHeight;
    e.preventDefault();
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      // Calculate proposed height (moving up increases height)
      const deltaY = resizeStartY.current - e.clientY;
      const proposedHeight = resizeStartHeight.current + deltaY;

      // Clamp between MIN (180) and MAX (700) to prevent UI breakage
      const clampedHeight = Math.max(
        MIN_HEIGHT,
        Math.min(MAX_HEIGHT, proposedHeight)
      );
      setComposerHeight(clampedHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, MIN_HEIGHT, MAX_HEIGHT]);

  // AI Auto-Draft Generation with Streaming Effect
  const generateDraft = async () => {
    if (isDrafting) return; // Prevent multiple clicks

    setIsDrafting(true);
    setComposerText(""); // Clear existing text

    try {
      const response = await api.ai.draftResponse({
        ticketId,
        context: "Draft a helpful reply",
      });
      // Assuming response is strict string or object with content
      const draftText =
        (response as any).content ||
        "Here is a draft response based on the ticket context.";

      // Streaming effect - type character by character
      let currentIndex = 0;
      const streamInterval = setInterval(() => {
        if (currentIndex < draftText.length) {
          setComposerText(draftText.substring(0, currentIndex + 1));
          currentIndex++;
        } else {
          clearInterval(streamInterval);
          setIsDrafting(false);
        }
      }, 15); // Faster streaming
    } catch (e) {
      toast.error("Failed to generate draft");
      setIsDrafting(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden relative">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#FAFAFA]">
        {/* 1. STICKY HEADER - Glassmorphism */}
        <header className="flex items-center justify-between h-16 px-4 gap-3 bg-white border-b border-slate-100 backdrop-blur-xl z-10 sticky top-0">
          {/* Text Block (Left - Flexible) - ANIMATED */}
          <AnimatePresence mode="wait">
            <motion.div
              key={ticketId}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="flex flex-col min-w-0"
            >
              {/* Row 1: Customer Name (Mobile) / Subject (Desktop) */}
              <h2
                className="truncate leading-tight md:hidden"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.875rem",
                  fontWeight: 700,
                  color: "#0F2035",
                }}
              >
                {TICKET_DATA.customer.name}
              </h2>
              <h2
                className="hidden md:block truncate leading-tight"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: "#0F2035",
                }}
              >
                {TICKET_DATA.subject}
                <span
                  className="font-normal ml-2"
                  style={{
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: "0.75rem",
                    color: "#94a3b8",
                  }}
                >
                  #{TICKET_DATA.id}
                </span>
              </h2>

              {/* Row 2: Subject (Mobile) / Meta Info (Desktop) */}
              <p
                className="truncate leading-tight md:hidden"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  color: "#64748b",
                }}
              >
                {TICKET_DATA.subject}
              </p>
              <div className="hidden md:flex items-center gap-2 text-xs mt-0.5">
                <span
                  className="truncate"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.75rem",
                    color: "#94a3b8",
                  }}
                >
                  {TICKET_DATA.customer.name}
                </span>
                <span className="text-slate-300">•</span>
                <span
                  className="truncate"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.75rem",
                    color: "#94a3b8",
                  }}
                >
                  {TICKET_DATA.customer.mood}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Action Block (Right - Fixed) - STATIC */}
          <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
            {/* Phone Icon - Visible on all screens */}
            <button
              className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center"
              aria-label="Call"
            >
              <Phone size={16} className="text-slate-600" strokeWidth={2} />
            </button>

            {/* Video Icon - Visible on all screens */}
            <button
              className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center"
              aria-label="Video call"
            >
              <Video size={16} className="text-slate-600" strokeWidth={2} />
            </button>

            {/* Divider - Desktop only */}
            <div className="hidden md:block h-4 w-px bg-slate-200 mx-1" />

            {/* Resolve/Re-open Button - Icon only on mobile, full on desktop */}
            <motion.button
              onClick={handleQuickResolve}
              className={`flex items-center justify-center gap-1.5 p-1.5 sm:px-3 sm:py-1.5 rounded-lg transition-colors ${
                selectedStatus === "solved"
                  ? "hover:bg-slate-100"
                  : "hover:bg-emerald-50"
              }`}
              aria-label={
                selectedStatus === "solved"
                  ? "Re-open ticket"
                  : "Resolve ticket"
              }
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <CheckCircle2
                size={16}
                className={
                  selectedStatus === "solved"
                    ? "text-slate-500"
                    : "text-emerald-500"
                }
                strokeWidth={2}
              />
              <span
                className="hidden md:inline tracking-tight"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  color: selectedStatus === "solved" ? "#64748b" : "#10B981",
                }}
              >
                {selectedStatus === "solved" ? "Re-open" : "Resolve"}
              </span>
            </motion.button>

            {/* AI Summarize Button - Icon Only, matches Merge button style */}
            <button
              onClick={() => {
                console.log(
                  "Summary button clicked, current state:",
                  showSummary
                );
                setShowSummary(!showSummary);
              }}
              className={`p-2 rounded-full text-indigo-500 hover:bg-indigo-50 hover:text-indigo-600 hover:scale-110 transition-all duration-200 focus:outline-none ${
                showSummary
                  ? "bg-indigo-50 ring-2 ring-indigo-100"
                  : "focus:ring-2 focus:ring-indigo-100"
              }`}
              aria-label="Generate AI Summary"
              title="AI Summary"
            >
              <Sparkles className="w-5 h-5" strokeWidth={2} />
            </button>

            {/* Merge Ticket Action - Visible on LG screens and up */}
            <div className="hidden lg:flex items-center mr-1">
              <button
                onClick={() => setIsMergeModalOpen(true)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center group"
                aria-label="Merge Ticket"
                title="Merge Ticket"
              >
                <GitMerge
                  size={16}
                  className="text-slate-400 group-hover:text-slate-600 transition-colors"
                  strokeWidth={2}
                />
              </button>
            </div>

            {/* Menu Button - Always visible */}
            <div className="relative" ref={actionMenuRef}>
              <button
                onClick={() => {
                  // On large screens, directly open drawer since merge is already visible
                  const isLargeScreen = window.innerWidth >= 1024;
                  if (isLargeScreen) {
                    setIsDetailsOpen(!isDetailsOpen);
                  } else {
                    setShowActionMenu(!showActionMenu);
                  }
                }}
                className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center"
                aria-label="More options"
                title="More Options"
              >
                <MoreHorizontal
                  size={16}
                  className="text-slate-600"
                  strokeWidth={2}
                />
              </button>

              {/* Action Menu Dropdown - Only shown on smaller screens */}
              <AnimatePresence>
                {showActionMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -5 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-lg shadow-xl z-[100] overflow-hidden lg:hidden"
                  >
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setShowActionMenu(false);
                          setIsMergeModalOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-slate-50 transition-colors"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        <GitMerge
                          className="w-4 h-4 text-slate-600"
                          strokeWidth={2}
                        />
                        <div className="flex-1">
                          <div className="text-sm text-slate-800 font-medium">
                            Merge Ticket
                          </div>
                          <div className="text-xs text-slate-500">
                            Combine with another ticket
                          </div>
                        </div>
                      </button>

                      <div className="h-px bg-slate-100 my-1" />

                      <button
                        onClick={() => {
                          setShowActionMenu(false);
                          setIsDetailsOpen(!isDetailsOpen);
                        }}
                        className="w-full px-4 py-2.5 text-left flex items-center gap-3 hover:bg-slate-50 transition-colors"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        <MoreVertical
                          className="w-4 h-4 text-slate-600"
                          strokeWidth={2}
                        />
                        <div className="flex-1">
                          <div className="text-sm text-slate-800 font-medium">
                            Ticket Details
                          </div>
                          <div className="text-xs text-slate-500">
                            View full information
                          </div>
                        </div>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* 2. SCROLLABLE THREAD AREA */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* ANIMATED MESSAGE THREAD */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loader"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full text-slate-400 gap-2"
              >
                <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
                <span className="text-sm font-medium">
                  Loading conversation...
                </span>
              </motion.div>
            ) : (
              <motion.div
                key={ticketId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: "easeInOut" }}
                className="space-y-8"
              >
                {THREAD_ITEMS.map((item) => (
                  <div key={item.id}>
                    {/* EVENT */}
                    {item.type === "event" && (
                      <div className="flex items-center justify-center">
                        <span
                          className="uppercase tracking-widest text-center"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "10px",
                            fontWeight: 500,
                            color: "#94a3b8",
                          }}
                        >
                          {item.content} • {item.timestamp}
                        </span>
                      </div>
                    )}

                    {/* MESSAGE */}
                    {item.type === "message" && (
                      <div
                        className={`group flex gap-4 max-w-3xl ${
                          item.sender === "agent" ? "ml-auto" : ""
                        }`}
                      >
                        <img
                          src={item.avatar}
                          alt=""
                          className="w-8 h-8 rounded-full bg-slate-200 mt-1"
                        />
                        <div className="flex flex-col gap-1 w-full">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="flex items-baseline gap-2">
                              <span
                                className="tracking-tight"
                                style={{
                                  fontFamily: "Inter, sans-serif",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                  color: "#0f172a",
                                }}
                              >
                                {item.name}
                              </span>
                              {item.role === "customer" && (
                                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                                  Customer
                                </span>
                              )}
                              {item.role === "agent" && (
                                <span className="text-xs font-medium text-cyan-700 bg-cyan-50 px-1.5 py-0.5 rounded-md">
                                  Agent
                                </span>
                              )}
                            </div>
                            <span
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "10px",
                                color: "#94a3b8",
                              }}
                            >
                              {item.timestamp}
                            </span>
                          </div>
                          <div
                            className={`bg-white p-4 rounded-3xl leading-relaxed tracking-tight ${
                              item.sender === "customer"
                                ? "rounded-tl-none"
                                : "rounded-tr-none"
                            }`}
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.875rem",
                              color: "#475569",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                            }}
                          >
                            {renderMessageContent(
                              item.content,
                              markdownComponents
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* AI INSIGHT */}
                    <AnimatePresence mode="wait">
                      {item.type === "ai_insight" &&
                        !dismissedSuggestions.has(item.id) && (
                          <motion.div
                            key={`ai-insight-${item.id}`}
                            initial={{
                              opacity: 1,
                              height: "auto",
                              marginTop: 0,
                              marginBottom: 0,
                            }}
                            exit={{
                              opacity: 0,
                              height: 0,
                              marginTop: 0,
                              marginBottom: 0,
                              overflow: "hidden",
                            }}
                            transition={{ duration: 0.3, ease: "easeInOut" }}
                            className="ml-12 mr-12 bg-gradient-to-r from-violet-50/30 to-cyan-50/30 backdrop-blur-md rounded-3xl p-5 relative overflow-hidden"
                            style={{ boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}
                          >
                            {/* Decorative accent bar */}
                            <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-violet-400 to-cyan-400 opacity-40" />

                            {/* Header with gradient text */}
                            <div className="flex items-center gap-2 mb-3">
                              <Sparkles
                                size={14}
                                className="text-violet-500 fill-violet-200"
                              />
                              <span
                                className="tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-cyan-600"
                                style={{
                                  fontFamily: "Inter, sans-serif",
                                  fontSize: "0.75rem",
                                  fontWeight: 700,
                                }}
                              >
                                {item.title}
                              </span>
                            </div>

                            {/* Body text */}
                            <p
                              className="leading-relaxed tracking-tight text-slate-700"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.8125rem",
                                lineHeight: "1.6",
                              }}
                            >
                              {item.content}
                            </p>

                            {/* Action buttons with micro-interactions */}
                            {item.suggestedReply && (
                              <div className="mt-4 flex flex-wrap gap-2">
                                {/* Accept Button - Secondary */}
                                <motion.button
                                  className="px-3 py-1.5 rounded-lg border border-violet-200 bg-white/50 hover:bg-violet-50 transition-colors tracking-tight"
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                    color: "#7c3aed",
                                  }}
                                  onClick={() =>
                                    handleAcceptSuggestion(item.suggestedReply)
                                  }
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.96 }}
                                >
                                  Accept
                                </motion.button>

                                {/* Accept & Send Button - Primary with gradient and glow */}
                                <motion.button
                                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-500 text-white shadow-md tracking-tight"
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                  }}
                                  onClick={() =>
                                    handleAcceptAndSend(item.suggestedReply)
                                  }
                                  whileHover={{
                                    scale: 1.02,
                                    boxShadow:
                                      "0px 4px 12px rgba(139, 92, 246, 0.3)",
                                  }}
                                  whileTap={{ scale: 0.96 }}
                                >
                                  Accept & Send
                                </motion.button>

                                {/* Dismiss Button - Ghost style */}
                                <motion.button
                                  className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/30 transition-colors tracking-tight"
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.75rem",
                                    fontWeight: 500,
                                  }}
                                  onClick={() =>
                                    handleDismissSuggestion(item.id)
                                  }
                                  whileHover={{ scale: 1.05 }}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  Dismiss
                                </motion.button>
                              </div>
                            )}
                          </motion.div>
                        )}
                    </AnimatePresence>

                    {/* INTERNAL NOTE */}
                    {item.type === "note" && (
                      <div className="group flex gap-4 max-w-3xl ml-auto flex-row-reverse">
                        <img
                          src={item.avatar}
                          alt=""
                          className="w-8 h-8 rounded-full bg-slate-200 mt-1"
                        />
                        <div className="flex flex-col gap-1 w-full items-end">
                          <div className="flex items-baseline gap-2">
                            <span
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "10px",
                                color: "#94a3b8",
                              }}
                            >
                              {item.timestamp}
                            </span>
                            <span
                              className="flex items-center gap-1 tracking-tight"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.75rem",
                                fontWeight: 700,
                                color: "#0f172a",
                              }}
                            >
                              <Lock size={10} className="text-stone-400" />
                              Internal Note
                            </span>
                          </div>
                          <div
                            className="bg-[#FFFDF5] p-4 rounded-3xl rounded-tr-none leading-relaxed w-full text-left tracking-tight"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.875rem",
                              color: "#57534e",
                              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                            }}
                          >
                            {item.content}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <div className="h-4" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3. STICKY COMPOSER - RESIZABLE */}
        <div className="px-4 sm:px-6 pt-1 pb-4 sm:pb-6 z-20 sticky bottom-0 bg-gradient-to-t from-[#FAFAFA] to-transparent pointer-events-none">
          <div
            className="pointer-events-auto bg-white rounded-2xl shadow-xl border border-slate-100 flex flex-col overflow-hidden min-h-[180px] max-h-[700px]"
            style={{
              height: `${composerHeight}px`,
              transition: isResizing
                ? "none"
                : "height 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {/* Resize Handle at Top */}
            <div
              className="h-3 flex items-center justify-center cursor-row-resize group relative"
              onMouseDown={handleResizeStart}
            >
              {/* Visual Grip Indicator - Hidden but maintains spacing */}
              <div className="w-8 h-1 bg-transparent" />
            </div>

            {/* Composer Header: Tabs + AI Assist */}
            <div className="flex items-center justify-between px-2 sm:px-4 py-2 border-b border-slate-100">
              {/* Left Side: Tab Pills */}
              <div className="flex items-center gap-1 sm:gap-2">
                {/* Public Reply Tab with Channel Dropdown */}
                {composerMode === "reply" ? (
                  <div className="relative" ref={channelDropdownRef}>
                    <button
                      onClick={() =>
                        setShowChannelDropdown(!showChannelDropdown)
                      }
                      className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 bg-white border-t-2 border-cyan-500 text-cyan-700 rounded-lg transition-all tracking-tight"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem",
                        fontWeight: 600,
                      }}
                    >
                      {React.createElement(CHANNELS[selectedChannel].icon, {
                        size: 14,
                      })}
                      <span className="hidden sm:inline">Public Reply</span>
                      <ChevronDown
                        size={12}
                        className={`transition-transform ${
                          showChannelDropdown ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Channel Dropdown Menu */}
                    {showChannelDropdown && (
                      <div className="absolute top-full left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-1 z-50">
                        {(
                          Object.keys(CHANNELS) as Array<keyof typeof CHANNELS>
                        ).map((channel) => {
                          const ChannelIcon = CHANNELS[channel].icon;
                          return (
                            <button
                              key={channel}
                              onClick={() => {
                                setSelectedChannel(channel);
                                setShowChannelDropdown(false);
                              }}
                              className={`w-full flex items-center gap-2 px-4 py-2 hover:bg-slate-50 transition-colors ${
                                selectedChannel === channel
                                  ? "bg-cyan-50 text-cyan-700"
                                  : "text-slate-700"
                              }`}
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.8125rem",
                                fontWeight: 500,
                              }}
                            >
                              <ChannelIcon size={14} />
                              {CHANNELS[channel].label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setComposerMode("reply")}
                    className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-1.5 sm:py-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg border-t-2 border-transparent transition-all tracking-tight"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    {React.createElement(CHANNELS[selectedChannel].icon, {
                      size: 14,
                    })}
                    <span className="hidden sm:inline">Public Reply</span>
                    <ChevronDown size={12} className="text-slate-400" />
                  </button>
                )}

                {/* Internal Note Tab */}
                <button
                  onClick={() => setComposerMode("note")}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-1.5 sm:py-2 rounded-lg border-t-2 transition-all tracking-tight ${
                    composerMode === "note"
                      ? "bg-white text-amber-700 border-amber-500"
                      : "text-slate-400 hover:text-slate-600 hover:bg-slate-50 border-transparent"
                  }`}
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                  }}
                >
                  <Lock size={12} />
                  <span className="hidden sm:inline">Internal Note</span>
                </button>
              </div>

              {/* Right Side: AI Assist Button */}
              <button
                className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full transition-all tracking-tight ${
                  isDrafting
                    ? "text-purple-500 cursor-wait"
                    : "text-purple-600 hover:bg-slate-50"
                }`}
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
                onClick={generateDraft}
                disabled={isDrafting}
              >
                <Sparkles
                  size={12}
                  className={isDrafting ? "animate-spin" : ""}
                />
                <span className="hidden sm:inline">
                  {isDrafting ? "Drafting..." : "AI Assist"}
                </span>
              </button>
            </div>

            {/* Attachment Chips Row - Top Position (Below Header, Above Textarea) */}
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 px-4 py-2">
                <AnimatePresence mode="popLayout">
                  {attachments.map((file, index) => {
                    const FileIcon = getFileIcon(file);
                    // Create unique key based on file properties to ensure proper animation
                    const fileKey = `${file.name}-${file.size}-${file.lastModified}-${index}`;
                    return (
                      <motion.div
                        key={fileKey}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        className="flex items-center gap-2 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 group hover:bg-slate-50 transition-colors"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                          fontWeight: 500,
                        }}
                      >
                        <FileIcon
                          size={14}
                          className="text-slate-500 flex-shrink-0"
                        />
                        <span className="truncate max-w-[150px]">
                          {file.name}
                        </span>
                        <button
                          onClick={() => handleRemoveAttachment(index)}
                          className="p-0.5 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center"
                          aria-label={`Remove ${file.name}`}
                        >
                          <X size={12} className="text-slate-500" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}

            {/* Textarea - Clean middle section */}
            <div className="flex-1 relative">
              <textarea
                className="flex-1 w-full h-full p-4 resize-none focus:outline-none bg-transparent placeholder:text-slate-400 tracking-tight"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.875rem",
                  color: "#0f172a",
                }}
                placeholder={
                  composerMode === "reply"
                    ? `Write a ${selectedChannel} reply... (Press 'R' for macros)`
                    : "Add an internal note..."
                }
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                disabled={isDrafting}
              />

              {/* Skeleton Loader Overlay - Shows during AI drafting */}
              {isDrafting && composerText === "" && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-sm p-4 flex flex-col gap-3 pointer-events-none">
                  <div
                    className="h-4 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded animate-pulse w-3/4"
                    style={{
                      backgroundSize: "200% 100%",
                      animation: "shimmer 2s infinite",
                    }}
                  />
                  <div
                    className="h-4 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded animate-pulse w-full"
                    style={{
                      backgroundSize: "200% 100%",
                      animation: "shimmer 2s infinite",
                      animationDelay: "0.2s",
                    }}
                  />
                  <div
                    className="h-4 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded animate-pulse w-5/6"
                    style={{
                      backgroundSize: "200% 100%",
                      animation: "shimmer 2s infinite",
                      animationDelay: "0.4s",
                    }}
                  />
                </div>
              )}
            </div>

            {/* Hidden File Input */}
            <input
              key={fileInputKey}
              type="file"
              multiple
              ref={fileInputRef}
              className="hidden"
              onChange={handleFileSelect}
            />

            {/* Composer Footer: Formatting Tools + Send Button */}
            <div className="flex items-center justify-between px-2 sm:px-3 py-2 sm:py-3 border-t border-slate-100">
              {/* Left Side: Formatting Tools */}
              <div className="flex items-center gap-0.5 sm:gap-1">
                <ToolButton icon="B" />
                <ToolButton icon="I" />
                <div className="w-px h-4 bg-slate-200 mx-0.5 sm:mx-1" />
                <ToolButton
                  icon={<Paperclip size={14} />}
                  onClick={handleAttachClick}
                />
              </div>

              {/* Right Side: Split Button with Status - Animated Transition */}
              <AnimatePresence mode="popLayout">
                {composerMode === "reply" ? (
                  <motion.div
                    key="submit-button"
                    className="relative"
                    ref={statusDropdownRef}
                  >
                    {/* Split Button Container - Morpheus Dark Theme with Bounce Effect */}
                    <motion.div
                      layoutId="footer-action-button"
                      layout
                      transition={{
                        layout: {
                          duration: 0.3,
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                        },
                      }}
                      className={`flex items-center rounded-lg overflow-hidden ${
                        canSend
                          ? "bg-[#0F172A] shadow-lg shadow-slate-900/10"
                          : "bg-slate-300 cursor-not-allowed"
                      }`}
                      whileTap={canSend ? { scale: 0.95 } : {}}
                    >
                      {/* Main Action Button - Left Segment */}
                      <button
                        className={`px-3 sm:px-4 py-2 transition-all duration-200 ${
                          canSend && !isSending
                            ? "text-white hover:bg-slate-800"
                            : "text-slate-500 cursor-not-allowed"
                        }`}
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 500,
                        }}
                        onClick={handleSend}
                        disabled={!canSend || isSending}
                      >
                        <motion.span
                          key="submit-text"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <span className="hidden sm:inline">
                            {isSending
                              ? "Sending..."
                              : `Submit as ${STATUS_OPTIONS[selectedStatus].label}`}
                          </span>
                          <span className="sm:hidden">
                            {isSending ? "..." : "Submit"}
                          </span>
                        </motion.span>
                      </button>

                      {/* Dropdown Trigger Button - Right Segment */}
                      <button
                        className={`flex items-center justify-center px-2 py-2 border-l transition-all duration-200 ${
                          canSend && !isSending
                            ? "text-white border-white/10 hover:bg-slate-800"
                            : "text-slate-500 border-slate-400/20 cursor-not-allowed"
                        }`}
                        onClick={() =>
                          setShowStatusDropdown(!showStatusDropdown)
                        }
                        disabled={!canSend || isSending}
                      >
                        <motion.span
                          key="chevron-icon"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center"
                        >
                          <ChevronDown
                            size={16}
                            className={`transition-transform ${
                              showStatusDropdown ? "rotate-180" : ""
                            }`}
                          />
                        </motion.span>
                      </button>
                    </motion.div>

                    {/* Status Dropdown Menu - Clean White for Contrast */}
                    <AnimatePresence>
                      {showStatusDropdown && (
                        <motion.div
                          className="absolute bottom-full right-0 mb-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50 origin-bottom-right"
                          initial={{ opacity: 0, scale: 0.95, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: 10 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 25,
                          }}
                        >
                          {(
                            Object.keys(STATUS_OPTIONS) as Array<
                              keyof typeof STATUS_OPTIONS
                            >
                          ).map((status) => (
                            <button
                              key={status}
                              onClick={() => {
                                setSelectedStatus(status);
                                setShowStatusDropdown(false);
                              }}
                              className={`w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors ${
                                selectedStatus === status ? "bg-slate-50" : ""
                              }`}
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.8125rem",
                                fontWeight: 500,
                              }}
                            >
                              <div
                                className={`w-2 h-2 rounded-full ${STATUS_OPTIONS[status].dotColor}`}
                              />
                              <span className="text-slate-700">
                                {STATUS_OPTIONS[status].label}
                              </span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  /* Internal Note Save Button - Animated with Layout */
                  <motion.button
                    key="save-note-button"
                    layoutId="footer-action-button"
                    layout
                    transition={{
                      layout: {
                        duration: 0.3,
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      },
                    }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                      canSend && !isSending
                        ? "bg-stone-800 text-white hover:bg-stone-700 shadow-lg shadow-stone-900/10"
                        : "bg-slate-300 text-slate-500 cursor-not-allowed"
                    }`}
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                    }}
                    onClick={handleSend}
                    disabled={!canSend || isSending}
                    whileTap={canSend && !isSending ? { scale: 0.95 } : {}}
                  >
                    <motion.span
                      key="save-note-content"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-center gap-2"
                    >
                      {isSending ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <Lock size={14} />
                      )}
                      {isSending ? "Saving..." : "Save Note"}
                    </motion.span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Details Sidebar */}
      <TicketDetailsDrawer
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        ticketData={{
          ...TICKET_DATA,
          customer: {
            ...TICKET_DATA.customer,
            id: customer?._id,
            email: customer?.email,
            phone: (customer as any)?.phone,
          },
          assignedToId: (ticket as any)?.assignedToId,
          // If assignedToId is an object (populated), use its name, otherwise we might need to look it up or show ID
          assigneeName:
            typeof (ticket as any)?.assignedToId === "object"
              ? `${(ticket as any).assignedToId.firstName} ${
                  (ticket as any).assignedToId.lastName
                }`
              : (ticket as any)?.assignedToId &&
                (ticket as any)?.assignedToId === user?.id
              ? user?.name
              : undefined,
        }}
      />

      {/* Merge Ticket Modal */}
      <MergeTicketModal
        isOpen={isMergeModalOpen}
        onClose={() => setIsMergeModalOpen(false)}
        currentTicket={{
          id: TICKET_DATA.id,
          subject: TICKET_DATA.subject,
          customer: TICKET_DATA.customer.name,
          status: TICKET_DATA.status,
          date: "Dec 10, 2024",
        }}
      />

      {/* AI Summary Overlay */}
      <AnimatePresence>
        {showSummary && (
          <TicketSummaryOverlay
            onClose={() => setShowSummary(false)}
            ticketId={ticketId}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ComposerToolbarButton({
  icon: Icon,
  onClick,
}: {
  icon: React.ElementType;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="p-2 text-slate-400 hover:text-cyan-600 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center"
    >
      <Icon size={18} strokeWidth={2} />
    </button>
  );
}

function ToolButton({ icon, onClick }: { icon: any; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-6 h-6 flex items-center justify-center rounded hover:bg-slate-100 text-slate-500 font-serif"
      style={{ fontSize: "0.75rem", fontWeight: 700 }}
    >
      {icon}
    </button>
  );
}
