import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Search,
  ArrowLeft,
  Loader2,
  GitMerge,
  CheckCircle2,
  Mail,
  Ticket,
  Clock,
} from "lucide-react";
import { useToast } from "./ToastContext";

interface Customer {
  id: string;
  name: string;
  email: string;
  avatar: string;
  openTickets: number;
  lastActivity: string;
}

interface MergeCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCustomer: Customer;
}

// Mock customer data for search
const AVAILABLE_CUSTOMERS: Customer[] = [
  {
    id: "CUST-1001",
    name: "Sarah M.",
    email: "sarah.m@example.com",
    avatar: "https://i.pravatar.cc/150?u=sarah1",
    openTickets: 3,
    lastActivity: "5 days ago",
  },
  {
    id: "CUST-1002",
    name: "S. Mitchell",
    email: "s.mitchell@company.com",
    avatar: "https://i.pravatar.cc/150?u=sarah2",
    openTickets: 1,
    lastActivity: "2 weeks ago",
  },
  {
    id: "CUST-1003",
    name: "Sarah Mitchell (Old)",
    email: "sarah.old@email.com",
    avatar: "https://i.pravatar.cc/150?u=sarah3",
    openTickets: 2,
    lastActivity: "1 month ago",
  },
  {
    id: "CUST-1004",
    name: "John Doe",
    email: "john.doe@example.com",
    avatar: "https://i.pravatar.cc/150?u=john",
    openTickets: 8,
    lastActivity: "1 day ago",
  },
  {
    id: "CUST-1005",
    name: "Jane Smith",
    email: "jane.smith@company.com",
    avatar: "https://i.pravatar.cc/150?u=jane",
    openTickets: 15,
    lastActivity: "3 hours ago",
  },
];

// Customer Profile Card Component
function CustomerProfileCard({
  customer,
  type,
  onRemove,
}: {
  customer: Customer;
  type: "primary" | "secondary";
  onRemove?: () => void;
}) {
  const isPrimary = type === "primary";

  return (
    <div
      className={`h-full bg-white rounded-2xl p-5 relative overflow-hidden flex flex-col ${
        isPrimary
          ? "shadow-[0_10px_40px_-10px_rgba(16,185,129,0.2)]"
          : "shadow-[0_10px_40px_-10px_rgba(244,63,94,0.2)]"
      }`}
    >
      {/* Top accent strip */}
      <div
        className={`absolute top-0 left-0 right-0 h-1 ${
          isPrimary
            ? "bg-gradient-to-r from-emerald-400 to-emerald-500"
            : "bg-gradient-to-r from-rose-400 to-rose-500"
        }`}
      />

      <div className="relative z-10 mt-1">
        {/* Label */}
        <div className="flex items-center justify-between mb-4">
          <span
            className={`text-[10px] font-extrabold uppercase tracking-widest ${
              isPrimary ? "text-emerald-600" : "text-rose-600"
            }`}
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            {isPrimary
              ? "PRIMARY PROFILE (KEPT)"
              : "SOURCE PROFILE (WILL BE DELETED)"}
          </span>
          {onRemove && (
            <button
              onClick={onRemove}
              className="p-1 hover:bg-slate-100 rounded-md transition-colors"
              aria-label="Remove selection"
            >
              <X
                className="w-3 h-3 text-slate-400 hover:text-slate-600"
                strokeWidth={2}
              />
            </button>
          )}
        </div>

        {/* Dynamic Content that swaps (animated) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={customer.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {/* Avatar + Name + Email */}
            <div className="flex items-start gap-4 mb-4">
              <img
                src={customer.avatar}
                alt={customer.name}
                className="w-16 h-16 rounded-full bg-slate-200 flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4
                  className="text-base font-bold text-slate-900 mb-1 truncate"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {customer.name}
                </h4>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Mail className="w-3.5 h-3.5" strokeWidth={2} />
                  <span
                    className="text-xs truncate"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {customer.email}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Ticket
                    className="w-3.5 h-3.5 text-slate-400"
                    strokeWidth={2}
                  />
                  <span
                    className="text-[10px] font-bold text-slate-500 uppercase tracking-wide"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Open Tickets
                  </span>
                </div>
                <div
                  className="text-xl font-bold text-slate-900"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {customer.openTickets}
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <Clock
                    className="w-3.5 h-3.5 text-slate-400"
                    strokeWidth={2}
                  />
                  <span
                    className="text-[10px] font-bold text-slate-500 uppercase tracking-wide"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Last Active
                  </span>
                </div>
                <div
                  className="text-sm font-bold text-slate-700"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  {customer.lastActivity}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Checkmark for primary */}
      {isPrimary && (
        <div className="absolute bottom-4 right-4">
          <CheckCircle2
            className="w-6 h-6 text-emerald-500/20"
            strokeWidth={2}
          />
        </div>
      )}
    </div>
  );
}

// Empty state for secondary customer selection
function EmptySecondaryCard({
  searchQuery,
  onSearchChange,
}: {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Auto-focus on mount
    inputRef.current?.focus();
  }, []);

  return (
    <div className="h-full min-h-[280px] border-2 border-dashed border-slate-200 bg-slate-50/30 rounded-2xl p-5 flex flex-col items-center justify-center">
      <Search className="w-8 h-8 text-slate-300 mb-4" strokeWidth={1.5} />
      <h5
        className="text-sm font-bold text-slate-600 mb-2"
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        Search for a Customer
      </h5>
      <p
        className="text-xs text-slate-400 mb-4 text-center max-w-[200px]"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        Find a duplicate profile to merge
      </p>

      {/* Search Input Inside Empty State */}
      <div className="relative w-full">
        <input
          ref={inputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name or email..."
          className="w-full px-4 py-2.5 text-sm font-medium text-slate-800 placeholder:text-slate-300 border border-slate-200 rounded-lg outline-none bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
          style={{ fontFamily: "Inter, sans-serif" }}
        />
      </div>
    </div>
  );
}

// Search result card
function SearchResultCard({
  customer,
  onClick,
}: {
  customer: Customer;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="group w-full flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-all text-left"
    >
      <img
        src={customer.avatar}
        alt={customer.name}
        className="w-10 h-10 rounded-full bg-slate-200 flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <h5
          className="text-sm font-bold text-slate-700 group-hover:text-slate-900 truncate mb-0.5"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {customer.name}
        </h5>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="truncate">{customer.email}</span>
          <span>•</span>
          <span>{customer.openTickets} tickets</span>
        </div>
      </div>
    </button>
  );
}

export function MergeCustomerModal({
  isOpen,
  onClose,
  currentCustomer,
}: MergeCustomerModalProps) {
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [primaryCustomer, setPrimaryCustomer] =
    useState<Customer>(currentCustomer);
  const [secondaryCustomer, setSecondaryCustomer] = useState<Customer | null>(
    null
  );
  const [isMerging, setIsMerging] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setPrimaryCustomer(currentCustomer);
      setSecondaryCustomer(null);
      setIsMerging(false);
    }
  }, [isOpen, currentCustomer]);

  // Filter customers based on search query
  const filteredCustomers = AVAILABLE_CUSTOMERS.filter(
    (customer) =>
      customer.id !== currentCustomer.id &&
      customer.id !== secondaryCustomer?.id &&
      (customer.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleCustomerSelect = (customer: Customer) => {
    setSecondaryCustomer(customer);
    setSearchQuery("");
  };

  const handleSwapDirection = () => {
    const temp = primaryCustomer;
    setPrimaryCustomer(secondaryCustomer!);
    setSecondaryCustomer(temp);
  };

  const handleConfirmMerge = async () => {
    if (!secondaryCustomer) return;

    setIsMerging(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log("Merging customers:", {
        primary: primaryCustomer.id,
        secondary: secondaryCustomer.id,
      });

      // Success toast
      toast.success(
        "Profiles Merged",
        `${secondaryCustomer.name} has been merged into ${primaryCustomer.name}.`
      );

      // Close modal
      onClose();
    } catch (error) {
      console.error("Error merging customers:", error);
      toast.error(
        "Failed to Merge Profiles",
        "Please try again or contact support."
      );
    } finally {
      setIsMerging(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        if (secondaryCustomer) {
          setSecondaryCustomer(null);
        } else {
          onClose();
        }
      }

      if (secondaryCustomer && (e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        handleConfirmMerge();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, secondaryCustomer]);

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
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[200] flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              layout
              className="bg-white w-full max-w-[800px] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex-none px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-100 rounded-lg">
                    <GitMerge
                      className="w-5 h-5 text-slate-600"
                      strokeWidth={2}
                    />
                  </div>
                  <div>
                    <h2
                      className="text-base font-bold text-slate-900"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      Merge Customer Profiles
                    </h2>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Combine duplicate customer profiles into one
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" strokeWidth={2} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 min-h-0">
                {/* Comparison Grid - CSS Grid Layout */}
                <div className="grid grid-cols-2 gap-6 mb-6">
                  {/* Left: Primary Customer (Kept) */}
                  <CustomerProfileCard
                    customer={primaryCustomer}
                    type="primary"
                  />

                  {/* Right: Secondary Customer (Source/Search) */}
                  <div className="h-full relative">
                    <AnimatePresence mode="wait">
                      {secondaryCustomer ? (
                        <motion.div
                          key="filled"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="h-full"
                        >
                          <CustomerProfileCard
                            customer={secondaryCustomer}
                            type="secondary"
                            onRemove={() => setSecondaryCustomer(null)}
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="empty"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="h-full"
                        >
                          <EmptySecondaryCard
                            searchQuery={searchQuery}
                            onSearchChange={setSearchQuery}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Swap Button - Absolute centered in gap */}
                  {secondaryCustomer && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
                      style={{ marginTop: "20px" }} // Offset for header
                    >
                      <button
                        onClick={handleSwapDirection}
                        className="p-3 bg-white rounded-full shadow-lg text-slate-400 hover:text-slate-600 hover:shadow-xl transition-all cursor-pointer"
                        aria-label="Swap direction"
                        title="Swap merge direction"
                      >
                        <ArrowLeft className="w-4 h-4" strokeWidth={2} />
                      </button>
                      <span
                        className="block text-[9px] text-slate-400 font-bold text-center mt-1.5"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        SWAP
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* Search Results - Only shown when typing and no secondary selected */}
                {!secondaryCustomer && searchQuery && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-1"
                  >
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">
                      Search Results
                    </div>
                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((customer) => (
                        <SearchResultCard
                          key={customer.id}
                          customer={customer}
                          onClick={() => handleCustomerSelect(customer)}
                        />
                      ))
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <Search
                          className="w-8 h-8 text-slate-200 mb-2"
                          strokeWidth={1.5}
                        />
                        <p
                          className="text-sm text-slate-400"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          No customers found matching "{searchQuery}"
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>

              {/* Footer - Only shown when both customers are selected */}
              {secondaryCustomer && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="flex-none px-6 py-4 border-t border-slate-100 bg-rose-50/30"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                      <p
                        className="text-xs text-slate-600 leading-relaxed"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        <span className="font-bold text-rose-600">
                          Warning:
                        </span>{" "}
                        Merging will move all tickets from Source to Primary and{" "}
                        <span className="font-bold">permanently delete</span>{" "}
                        the Source profile. This cannot be undone.
                      </p>
                    </div>

                    <motion.button
                      onClick={handleConfirmMerge}
                      disabled={isMerging}
                      whileHover={!isMerging ? { scale: 1.02 } : {}}
                      whileTap={!isMerging ? { scale: 0.98 } : {}}
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 17,
                      }}
                      className={`
                        flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg 
                        text-xs font-bold transition-all duration-200 shadow-lg shadow-slate-200/50
                        ${
                          isMerging
                            ? "bg-slate-900 cursor-not-allowed opacity-90"
                            : "bg-slate-900 text-white hover:bg-black hover:shadow-xl"
                        }
                      `}
                      style={{
                        fontFamily: "Inter, sans-serif",
                        minWidth: isMerging ? "170px" : "150px",
                      }}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isMerging ? (
                          <motion.div
                            key="loader"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center justify-center gap-2"
                          >
                            <Loader2
                              className="w-4 h-4 animate-spin text-white"
                              strokeWidth={2}
                            />
                            <span className="text-white">Merging...</span>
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
                            <GitMerge className="w-5 h-5" strokeWidth={2} />
                            <span>MERGE</span>
                            <span className="text-[11px] text-white/60 font-medium ml-2 tracking-tight">
                              ⌘↵
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
