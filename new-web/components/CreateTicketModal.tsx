"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  UserCircle,
  Tag,
  CornerDownRight,
  ChevronDown,
  SignalLow,
  SignalMedium,
  SignalHigh,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import { useToast } from "./ToastContext";

interface CreateTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Mock data for priorities
const priorities = [
  { id: "low", label: "Low", color: "text-slate-500", icon: SignalLow },
  { id: "medium", label: "Medium", color: "text-blue-500", icon: SignalMedium }, // Default
  { id: "high", label: "High", color: "text-orange-500", icon: SignalHigh },
  {
    id: "urgent",
    label: "Urgent",
    color: "text-rose-500",
    icon: AlertTriangle,
  },
];

// Mock data for agents
const agents = [
  { id: "me", name: "Me (Assign to self)", avatar: "👤", isCurrentUser: true },
  { id: "1", name: "Sarah Chen", avatar: "👩‍💼", isCurrentUser: false },
  { id: "2", name: "Mike Johnson", avatar: "👨‍💼", isCurrentUser: false },
  { id: "3", name: "Emily Rodriguez", avatar: "👩‍💻", isCurrentUser: false },
  { id: "4", name: "David Kim", avatar: "👨‍💻", isCurrentUser: false },
];

// Mock data for tags
const tags = [
  { id: "bug", label: "Bug Report", color: "bg-rose-100 text-rose-700" },
  {
    id: "feature",
    label: "Feature Request",
    color: "bg-purple-100 text-purple-700",
  },
  { id: "billing", label: "Billing", color: "bg-emerald-100 text-emerald-700" },
  {
    id: "technical",
    label: "Technical Support",
    color: "bg-cyan-100 text-cyan-700",
  },
  { id: "question", label: "Question", color: "bg-amber-100 text-amber-700" },
];

// Reusable Animated Dropdown Component
interface AnimatedDropdownProps {
  isOpen: boolean;
  children: React.ReactNode;
  className?: string;
  direction?: "down" | "up"; // Direction of dropdown
}

function AnimatedDropdown({
  isOpen,
  children,
  className = "",
  direction = "down",
}: AnimatedDropdownProps) {
  // Animation variants based on direction
  const yOffset = direction === "up" ? 5 : -5;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: yOffset }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: yOffset }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className={`absolute bg-white border border-slate-100 shadow-xl rounded-lg overflow-hidden z-[100] ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CreateTicketModal({ isOpen, onClose }: CreateTicketModalProps) {
  const currentUser = agents.find((agent) => agent.isCurrentUser);
  const toast = useToast();

  const [customer, setCustomer] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [assignee, setAssignee] = useState(currentUser?.id || "1");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Dropdown states
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isAssigneeOpen, setIsAssigneeOpen] = useState(false);
  const [isTagsOpen, setIsTagsOpen] = useState(false);
  const [assigneeSearch, setAssigneeSearch] = useState("");

  // Loading state for creation
  const [isCreating, setIsCreating] = useState(false);

  const customerInputRef = useRef<HTMLInputElement>(null);
  const priorityRef = useRef<HTMLDivElement>(null);
  const assigneeRef = useRef<HTMLDivElement>(null);
  const tagsRef = useRef<HTMLDivElement>(null);

  // Auto-focus on customer input when modal opens
  useEffect(() => {
    if (isOpen && customerInputRef.current) {
      customerInputRef.current.focus();
    }
  }, [isOpen]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isOpen && (e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleCreate();
      }
      if (isOpen && e.key === "Escape") {
        e.preventDefault();
        if (isPriorityOpen || isAssigneeOpen || isTagsOpen) {
          setIsPriorityOpen(false);
          setIsAssigneeOpen(false);
          setIsTagsOpen(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isPriorityOpen, isAssigneeOpen, isTagsOpen]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        priorityRef.current &&
        !priorityRef.current.contains(e.target as Node)
      ) {
        setIsPriorityOpen(false);
      }
      if (
        assigneeRef.current &&
        !assigneeRef.current.contains(e.target as Node)
      ) {
        setIsAssigneeOpen(false);
      }
      if (tagsRef.current && !tagsRef.current.contains(e.target as Node)) {
        setIsTagsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCreate = async () => {
    // Prevent double submission
    if (isCreating) return;

    setIsCreating(true);

    try {
      const selectedAssignee = agents.find((a) => a.id === assignee);
      const selectedPriority = priorities.find((p) => p.id === priority);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Generate ticket ID
      const ticketId = `TK-${new Date().getFullYear()}-${Math.floor(
        Math.random() * 10000
      )
        .toString()
        .padStart(4, "0")}`;

      console.log("Creating ticket:", {
        id: ticketId,
        customer,
        subject,
        description,
        priority: selectedPriority?.label,
        assignee: selectedAssignee?.name,
        tags: selectedTags,
      });

      // Success Toast
      toast.success(
        "Ticket Created",
        `Ticket ${ticketId} has been assigned to ${
          selectedAssignee?.name || "you"
        }.`
      );

      // Reset form
      setCustomer("");
      setSubject("");
      setDescription("");
      setPriority("medium");
      setAssignee(currentUser?.id || "me");
      setSelectedTags([]);

      // Close modal
      onClose();
    } catch (error) {
      console.error("Error creating ticket:", error);
      toast.error(
        "Failed to Create Ticket",
        "Please try again or contact support."
      );
    } finally {
      setIsCreating(false);
    }
  };

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId]
    );
  };

  const filteredAgents = agents.filter(
    (agent) =>
      agent.name.toLowerCase().includes(assigneeSearch.toLowerCase()) ||
      agent.avatar.toLowerCase().includes(assigneeSearch.toLowerCase())
  );

  const selectedAssigneeData = agents.find((a) => a.id === assignee);
  const selectedPriorityData = priorities.find((p) => p.id === priority);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Glass Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[200] flex items-center justify-center"
            onClick={onClose}
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white w-[600px] max-h-[90vh] rounded-xl shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between rounded-t-xl bg-white">
                <h2
                  className="text-sm font-bold text-slate-800"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  New Ticket
                </h2>
                <button
                  onClick={onClose}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              {/* Customer Field (Row 1) */}
              <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                <label
                  className="text-xs font-semibold text-slate-400 w-16 shrink-0"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Customer
                </label>
                <input
                  ref={customerInputRef}
                  type="text"
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Search or enter customer email..."
                  className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                  style={{ fontFamily: "Inter, sans-serif" }}
                />
              </div>

              {/* Assignee Field (Row 2 - NEW LOCATION) */}
              <div
                className="px-6 py-3 border-b border-slate-50 flex items-center gap-3 relative"
                ref={assigneeRef}
              >
                <CornerDownRight
                  className="text-slate-400 w-4 h-4"
                  strokeWidth={2}
                />
                <div className="flex-1 relative">
                  <button
                    onClick={() => setIsAssigneeOpen(!isAssigneeOpen)}
                    className="w-full flex items-center justify-between text-left outline-none text-sm text-slate-800 bg-transparent hover:text-slate-900 transition-colors"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    <span>Assign to: {selectedAssigneeData?.name}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        isAssigneeOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Assignee Dropdown */}
                  <AnimatedDropdown
                    isOpen={isAssigneeOpen}
                    className="top-full mt-2 w-full"
                  >
                    <div className="p-2">
                      <input
                        type="text"
                        value={assigneeSearch}
                        onChange={(e) => setAssigneeSearch(e.target.value)}
                        placeholder="Search agent..."
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-md outline-none focus:border-cyan-500 transition-colors"
                        style={{ fontFamily: "Inter, sans-serif" }}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {filteredAgents.map((agent) => (
                        <button
                          key={agent.id}
                          onClick={() => {
                            setAssignee(agent.id);
                            setIsAssigneeOpen(false);
                            setAssigneeSearch("");
                          }}
                          className={`w-full px-4 py-2.5 text-left hover:bg-slate-50 transition-colors ${
                            assignee === agent.id
                              ? "bg-cyan-50 text-cyan-700"
                              : "text-slate-700"
                          }`}
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          <div className="flex items-center gap-2">
                            <UserCircle
                              className="w-4 h-4 text-slate-400"
                              strokeWidth={2}
                            />
                            <div className="flex-1">
                              <div className="text-sm font-medium">
                                {agent.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                {agent.avatar}
                              </div>
                            </div>
                            {agent.isCurrentUser && (
                              <span className="text-xs text-cyan-600 font-semibold">
                                You
                              </span>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </AnimatedDropdown>
                </div>
              </div>

              {/* Subject Field (The Headline) */}
              <div className="px-6 pt-6 pb-2">
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Ticket Subject..."
                  className="text-lg font-bold text-slate-900 placeholder:text-slate-300 w-full outline-none bg-transparent"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                />
              </div>

              {/* Description Field (The Body) */}
              <div className="px-6 py-2 flex-1 overflow-y-auto">
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue..."
                  className="w-full h-full min-h-[180px] resize-none outline-none text-sm text-slate-600 placeholder:text-slate-300 bg-transparent leading-relaxed"
                  style={{ fontFamily: "Inter, sans-serif" }}
                />
              </div>

              {/* Utility Toolbar (Bottom Metadata) */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between rounded-b-xl">
                {/* Left Side: Property Pills */}
                <div className="flex items-center gap-2">
                  {/* Priority Pill */}
                  <div className="relative" ref={priorityRef}>
                    <button
                      onClick={() => setIsPriorityOpen(!isPriorityOpen)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      <SignalMedium className="w-3 h-3" strokeWidth={2} />
                      <span>{selectedPriorityData?.label}</span>
                      <ChevronDown
                        className={`w-3 h-3 text-slate-400 transition-transform ${
                          isPriorityOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Priority Dropdown - Pops UP from footer */}
                    <AnimatedDropdown
                      isOpen={isPriorityOpen}
                      className="bottom-full mb-2 w-40"
                      direction="up"
                    >
                      {priorities.map((priorityOption) => (
                        <button
                          key={priorityOption.id}
                          onClick={() => {
                            setPriority(priorityOption.id);
                            setIsPriorityOpen(false);
                          }}
                          className={`w-full px-4 py-2 text-left hover:bg-slate-50 transition-colors text-sm ${
                            priority === priorityOption.id
                              ? "bg-cyan-50 font-semibold"
                              : ""
                          } ${priorityOption.color}`}
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          <div className="flex items-center gap-2">
                            <priorityOption.icon
                              className="w-3.5 h-3.5"
                              strokeWidth={2}
                            />
                            {priorityOption.label}
                          </div>
                        </button>
                      ))}
                    </AnimatedDropdown>
                  </div>

                  {/* Tags Pill */}
                  <div className="relative" ref={tagsRef}>
                    <button
                      onClick={() => setIsTagsOpen(!isTagsOpen)}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      <Tag className="w-3 h-3" strokeWidth={2} />
                      <span>
                        {selectedTags.length > 0
                          ? `${selectedTags.length} Label${
                              selectedTags.length > 1 ? "s" : ""
                            }`
                          : "Add Label"}
                      </span>
                      <ChevronDown
                        className={`w-3 h-3 text-slate-400 transition-transform ${
                          isTagsOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {/* Tags Dropdown - Pops UP from footer */}
                    <AnimatedDropdown
                      isOpen={isTagsOpen}
                      className="bottom-full mb-2 w-56"
                      direction="up"
                    >
                      <div className="p-2">
                        {tags.map((tag) => (
                          <button
                            key={tag.id}
                            onClick={() => toggleTag(tag.id)}
                            className={`w-full px-3 py-2 text-left rounded-md hover:bg-slate-50 transition-colors text-sm mb-1 last:mb-0 ${
                              selectedTags.includes(tag.id)
                                ? "bg-cyan-50 border border-cyan-200"
                                : ""
                            }`}
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-2 h-2 rounded-full ${tag.color
                                  .split(" ")[0]
                                  .replace("bg-", "bg-")}`}
                              ></div>
                              <span className="text-slate-700">
                                {tag.label}
                              </span>
                              {selectedTags.includes(tag.id) && (
                                <span className="ml-auto text-cyan-600 text-xs">
                                  ✓
                                </span>
                              )}
                            </div>
                          </button>
                        ))}
                      </div>
                    </AnimatedDropdown>
                  </div>
                </div>

                {/* Right Side: Actions */}
                <div className="flex items-center gap-2">
                  <motion.button
                    onClick={handleCreate}
                    disabled={isCreating}
                    whileHover={!isCreating ? { scale: 1.05 } : {}}
                    whileTap={!isCreating ? { scale: 0.95 } : {}}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className={`
                      bg-slate-900 text-white text-xs font-semibold rounded-lg shadow-lg shadow-slate-200/50
                      flex items-center justify-center gap-2 transition-all duration-200
                      ${
                        isCreating
                          ? "px-6 cursor-not-allowed opacity-90"
                          : "px-4 py-1.5 hover:bg-black"
                      }
                    `}
                    style={{
                      fontFamily: "Inter, sans-serif",
                      minWidth: isCreating ? "80px" : "auto",
                      height: "28px",
                    }}
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      {isCreating ? (
                        <motion.div
                          key="loader"
                          initial={{ opacity: 0, scale: 0.5 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.5 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center justify-center"
                        >
                          <Loader2
                            className="w-4 h-4 animate-spin"
                            strokeWidth={2}
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="label"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="flex items-center gap-2"
                        >
                          <span>Create</span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            ⌘↵
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
