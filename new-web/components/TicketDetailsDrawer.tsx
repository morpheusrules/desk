import {
  X,
  Mail,
  Clock,
  Globe,
  ChevronDown,
  UserPlus,
  Phone,
  MessageCircle,
  Edit,
  Check,
  Trash2,
  Users,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState, useRef, useEffect, useMemo } from "react";
import { ClientHistoryTimeline } from "./ClientHistoryTimeline";
import { MergeCustomerModal } from "./MergeCustomerModal";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "./ToastContext";

interface TicketDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ticketData?: any;
}

export function TicketDetailsDrawer({
  isOpen,
  onClose,
  ticketData,
}: TicketDetailsDrawerProps) {
  const { user } = useAuth();
  const toast = useToast();

  // Merge Customer Modal State
  const [isMergeCustomerModalOpen, setIsMergeCustomerModalOpen] =
    useState(false);

  // Users/Agents list
  const [agents, setAgents] = useState<
    { id: string; name: string; avatar: string }[]
  >([]);
  const [loadingAgents, setLoadingAgents] = useState(false);

  // Form state management
  const [formData, setFormData] = useState({
    brand: "Morpheus Desk",
    requester: "",
    assignee: "Unassigned",
    assigneeId: "",
    form: "Default Ticket Form",
    priority: "Medium",
    status: "Open",
    notes: "",
    followers: [] as { id: number; name: string; avatar: string }[],
  });

  // Customer contact info state
  const [customerContact, setCustomerContact] = useState({
    name: "",
    emails: [] as { id: number; value: string }[],
    phones: [] as { id: number; value: string; isWhatsApp: boolean }[],
    avatar: "",
  });

  // Sync with ticketData
  useEffect(() => {
    if (ticketData) {
      setFormData((prev) => ({
        ...prev,
        requester: ticketData.customer?.name || "Unknown",
        status: ticketData.status || "Open",
        priority: ticketData.priority || "Medium",
        assignee: ticketData.assigneeName || "Unassigned",
        assigneeId: ticketData.assignedToId || "",
        // If we had more fields in ticketData like notes, brand, followers, we would set them here
      }));

      // Set customer data
      const customer = ticketData.customer || {};
      setCustomerContact({
        name: customer.name || "Unknown",
        emails: customer.email ? [{ id: 1, value: customer.email }] : [],
        phones: customer.phone
          ? [{ id: 1, value: customer.phone, isWhatsApp: false }]
          : [],
        avatar:
          customer.avatar ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            customer.name || "U"
          )}&background=random`,
      });
    }
  }, [ticketData]);

  // Fetch Agents
  useEffect(() => {
    if (isOpen) {
      const fetchAgents = async () => {
        setLoadingAgents(true);
        try {
          const response = await api.users.list();
          const users =
            (response as any).data || (Array.isArray(response) ? response : []);
          const mappedAgents = users.map((u: any) => ({
            id: u._id || u.id,
            name: `${u.firstName} ${u.lastName}`,
            avatar: `https://ui-avatars.com/api/?name=${u.firstName}+${u.lastName}&background=random`,
          }));
          setAgents(mappedAgents);
        } catch (error) {
          console.error("Failed to fetch agents", error);
        } finally {
          setLoadingAgents(false);
        }
      };
      fetchAgents();
    }
  }, [isOpen]);

  // Contact management handlers (Local only for now, would need API integration)
  const handleAddEmail = () => {
    const newEmail = { id: Date.now(), value: "" };
    setCustomerContact((prev) => ({
      ...prev,
      emails: [...prev.emails, newEmail],
    }));
  };

  const handleUpdateEmail = (id: number, newValue: string) => {
    setCustomerContact((prev) => ({
      ...prev,
      emails: prev.emails.map((email) =>
        email.id === id ? { ...email, value: newValue } : email
      ),
    }));
  };

  const handleDeleteEmail = (id: number) => {
    setCustomerContact((prev) => ({
      ...prev,
      emails: prev.emails.filter((email) => email.id !== id),
    }));
  };

  const handleAddPhone = () => {
    const newPhone = { id: Date.now(), value: "", isWhatsApp: false };
    setCustomerContact((prev) => ({
      ...prev,
      phones: [...prev.phones, newPhone],
    }));
  };

  const handleUpdatePhone = (id: number, newValue: string) => {
    setCustomerContact((prev) => ({
      ...prev,
      phones: prev.phones.map((phone) =>
        phone.id === id ? { ...phone, value: newValue } : phone
      ),
    }));
  };

  const handleDeletePhone = (id: number) => {
    setCustomerContact((prev) => ({
      ...prev,
      phones: prev.phones.filter((phone) => phone.id !== id),
    }));
  };

  // Dropdown options
  const dropdownOptions = {
    brand: ["Morpheus Desk", "Brand Alpha", "Brand Beta"],
    requester: [customerContact.name, "Other..."], // Simplified
    assignee: ["Unassigned", ...agents.map((a) => a.name)],
    form: [
      "Default Ticket Form",
      "Bug Report Form",
      "Feature Request Form",
      "Support Form",
    ],
    priority: ["Low", "Medium", "High", "Critical", "Urgent"], // Matched backend enum loosely
    status: ["Open", "Pending", "In Progress", "Resolved", "Closed"],
  };

  const updateField = async (field: string, value: any) => {
    // Optimistic update
    setFormData((prev) => ({ ...prev, [field]: value }));

    if (!ticketData?.id) return;

    try {
      if (field === "status") {
        await api.tickets.update(ticketData.id, {
          status: value.toLowerCase().replace(" ", "_") as any,
        });
        toast.success("Status Updated", `Ticket marked as ${value}`);
      } else if (field === "priority") {
        await api.tickets.update(ticketData.id, {
          priority: value.toLowerCase() as any,
        });
        toast.success("Priority Updated", `Priority set to ${value}`);
      } else if (field === "assignee") {
        // Find agent ID by name
        const agent = agents.find((a) => a.name === value);
        const assignedToId = agent ? agent.id : null;
        // TODO: Sending null usually unassigns, check backend API
        if (assignedToId) {
          await api.tickets.update(ticketData.id, { assignedToId });
          setFormData((prev) => ({ ...prev, assigneeId: assignedToId }));
          toast.success("Assignee Updated", `Assigned to ${value}`);
        } else if (value === "Unassigned") {
          // Assuming we can clear assignment, maybe by sending null or a specific flag
          // For now, let's just log
          console.log("Unassigning ticket logic needed");
        }
      }
    } catch (error) {
      console.error(`Failed to update ${field}`, error);
      toast.error("Update Failed", `Could not update ${field}`);
      // Revert optimistic update (simplified, ideally would refetch)
    }
  };

  const handleTakeTicket = async () => {
    if (!user || !ticketData?.id) return;

    const myName = user.name;

    setFormData((prev) => ({ ...prev, assignee: myName, assigneeId: user.id }));

    try {
      await api.tickets.update(ticketData.id, { assignedToId: user.id });
      toast.success("Ticket Assigned", "You have taken this ticket.");
    } catch (error) {
      console.error("Failed to take ticket", error);
      toast.error("Error", "Could not assign ticket to you.");
      setFormData((prev) => ({
        ...prev,
        assignee: ticketData.assigneeName || "Unassigned",
        assigneeId: ticketData.assignedToId || "",
      }));
    }
  };

  const addFollower = (user: { id: number; name: string; avatar: string }) => {
    // Check if user is already a follower
    if (!formData.followers.some((f) => f.id === user.id)) {
      setFormData((prev) => ({
        ...prev,
        followers: [...prev.followers, user],
      }));
    }
  };

  const removeFollower = (userId: number) => {
    setFormData((prev) => ({
      ...prev,
      followers: prev.followers.filter((f) => f.id !== userId),
    }));
  };

  // Get users not already following (mock for now as followers logic is complex)
  const getNonFollowers = () => [];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
          />

          {/* Drawer Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-y-0 right-0 w-[90%] max-w-[90%] sm:w-[400px] sm:max-w-[400px] bg-white shadow-2xl border-l border-slate-200 z-50 flex flex-col"
          >
            {/* Header */}
            <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200 flex-shrink-0">
              <h3
                className="tracking-tight text-slate-900"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontSize: "1rem",
                  fontWeight: 600,
                }}
              >
                Ticket Details
              </h3>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-slate-100 rounded-md transition-colors text-slate-400 hover:text-slate-600 flex items-center justify-center"
              >
                <X size={18} strokeWidth={2} />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
              {/* Profile Section - Inline Edit */}
              <div className="p-5 border-b border-slate-100">
                {/* Header with Avatar and Actions */}
                <div className="flex items-start gap-3 mb-4">
                  <img
                    src={
                      customerContact.avatar ||
                      "https://i.pravatar.cc/150?u=default"
                    }
                    alt={customerContact.name}
                    className="w-12 h-12 rounded-full bg-slate-200 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h4
                      className="text-slate-900 tracking-tight truncate"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontSize: "1.125rem",
                        fontWeight: 600,
                      }}
                    >
                      {customerContact.name}
                    </h4>
                    <p
                      className="text-slate-500 tracking-tight"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.8125rem",
                      }}
                    >
                      Customer
                    </p>
                  </div>

                  {/* Merge Button */}
                  <button
                    onClick={() => setIsMergeCustomerModalOpen(true)}
                    className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors"
                    title="Merge customer profiles"
                    aria-label="Merge customer profiles"
                  >
                    <Users className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>

                {/* Contact Info - Inline Edit Fields */}
                <div className="space-y-2.5">
                  {/* Email - Inline Edit with Animations */}
                  <AnimatePresence initial={false}>
                    {customerContact.emails.map((email) => (
                      <motion.div
                        key={email.id}
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, x: -20 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <InlineEditField
                          value={email.value}
                          type="email"
                          icon={Mail}
                          onSave={(newValue) => {
                            handleUpdateEmail(email.id, newValue);
                          }}
                          onDelete={() => handleDeleteEmail(email.id)}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Add Email Button */}
                  <button
                    onClick={handleAddEmail}
                    className="text-xs text-cyan-600 hover:text-cyan-700 hover:underline transition-colors pl-6"
                    style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
                  >
                    + Add Email
                  </button>

                  {/* Phone - Inline Edit with Auto WhatsApp Detection and Animations */}
                  <AnimatePresence initial={false}>
                    {customerContact.phones.map((phone) => (
                      <motion.div
                        key={phone.id}
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={{ opacity: 0, height: 0, x: -20 }}
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="overflow-hidden"
                      >
                        <InlineEditField
                          value={phone.value}
                          type="tel"
                          icon={Phone}
                          onSave={(newValue) => {
                            handleUpdatePhone(phone.id, newValue);
                          }}
                          onDelete={() => handleDeletePhone(phone.id)}
                          whatsAppBadge={phone.isWhatsApp}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {/* Add Phone Button */}
                  <button
                    onClick={handleAddPhone}
                    className="text-xs text-cyan-600 hover:text-cyan-700 hover:underline transition-colors pl-6"
                    style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
                  >
                    + Add Phone
                  </button>
                </div>
              </div>

              {/* Notes Section */}
              <div className="p-5 border-b border-slate-100">
                <label
                  className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-2"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Notes
                </label>
                <textarea
                  placeholder="Add user notes..."
                  className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 hover:border-slate-300 transition-all placeholder:text-slate-400 text-sm text-slate-800"
                  style={{ fontFamily: "Inter, sans-serif" }}
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                />
              </div>

              {/* Client History Timeline */}
              <ClientHistoryTimeline />

              {/* Properties Form */}
              <div className="p-5 space-y-6">
                {/* Brand */}
                <FormField label="Brand">
                  <SelectInput
                    value={formData.brand}
                    options={dropdownOptions.brand}
                    onChange={(value) => updateField("brand", value)}
                  />
                </FormField>

                {/* Requester */}
                <FormField label="Requester">
                  <SelectInput
                    value={formData.requester}
                    options={dropdownOptions.requester}
                    onChange={(value) => updateField("requester", value)}
                  />
                </FormField>

                {/* Assignee */}
                <FormField
                  label="Assignee"
                  action={
                    <button
                      onClick={handleTakeTicket}
                      disabled={formData.assigneeId === user?.id}
                      className={`transition-colors text-[11px] font-medium ${
                        formData.assigneeId === user?.id
                          ? "text-slate-400 cursor-default"
                          : "text-cyan-600 hover:text-cyan-700"
                      }`}
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {formData.assigneeId === user?.id
                        ? "assigned to you"
                        : "take it"}
                    </button>
                  }
                >
                  <SelectInput
                    value={formData.assignee}
                    options={dropdownOptions.assignee}
                    onChange={(value) => updateField("assignee", value)}
                  />
                </FormField>

                {/* Followers */}
                <FormField
                  label="Followers"
                  action={
                    <button
                      onClick={() => {
                        // Remove first follower as example (in edit mode, could show X on avatars)
                        if (formData.followers.length > 0) {
                          removeFollower(formData.followers[0].id);
                        }
                      }}
                      className="text-cyan-600 hover:text-cyan-700 transition-colors text-[11px] font-medium"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      unfollow
                    </button>
                  }
                >
                  <FollowersList
                    followers={formData.followers}
                    availableUsers={getNonFollowers()}
                    onAddFollower={addFollower}
                    onRemoveFollower={removeFollower}
                  />
                </FormField>

                {/* Form */}
                <FormField label="Form">
                  <SelectInput
                    value={formData.form}
                    options={dropdownOptions.form}
                    onChange={(value) => updateField("form", value)}
                  />
                </FormField>

                {/* Priority */}
                <FormField label="Priority">
                  <SelectInput
                    value={formData.priority}
                    options={dropdownOptions.priority}
                    onChange={(value) => updateField("priority", value)}
                  />
                </FormField>
              </div>
            </div>
          </motion.aside>

          {/* Merge Customer Modal */}
          <MergeCustomerModal
            isOpen={isMergeCustomerModalOpen}
            onClose={() => setIsMergeCustomerModalOpen(false)}
            currentCustomer={{
              id: ticketData?.customer?.id || "CUST-1000",
              name: customerContact.name,
              email: customerContact.emails[0]?.value || "",
              avatar: customerContact.avatar,
              openTickets: 12,
              lastActivity: "2 days ago",
            }}
          />
        </>
      )}
    </AnimatePresence>
  );
}

// InlineEditField Component
interface InlineEditFieldProps {
  value: string;
  type: "email" | "tel" | "text";
  icon: React.ElementType;
  onSave: (value: string) => void;
  onDelete?: () => void;
  whatsAppBadge?: boolean;
}

function InlineEditField({
  value,
  type,
  icon: Icon,
  onSave,
  onDelete,
  whatsAppBadge,
}: InlineEditFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  // Update temp value when value prop changes
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  // Auto-focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    // Simple validation
    if (tempValue.trim()) {
      onSave(tempValue);
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setTempValue(value); // Revert to original
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-2">
        <Icon
          size={14}
          strokeWidth={2}
          className="text-slate-400 flex-shrink-0"
        />
        <input
          ref={inputRef}
          type={type}
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 px-2 py-1 bg-slate-50 border border-slate-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-all text-slate-600"
          style={{ fontFamily: "Inter, sans-serif", fontSize: "0.8125rem" }}
          placeholder={
            type === "email"
              ? "Enter email"
              : type === "tel"
              ? "Enter phone number"
              : "Enter value"
          }
        />
        {/* Save Button */}
        <button
          onClick={handleSave}
          className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
          title="Save"
        >
          <Check size={14} strokeWidth={2} />
        </button>
        {/* Cancel Button */}
        <button
          onClick={handleCancel}
          className="p-1 text-red-500 hover:bg-red-50 rounded transition-colors"
          title="Cancel"
        >
          <X size={14} strokeWidth={2} />
        </button>
      </div>
    );
  }

  return (
    <div className="group flex items-center gap-2.5 relative">
      <Icon
        size={14}
        strokeWidth={2}
        className="text-slate-400 flex-shrink-0"
      />
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        <span
          className="tracking-tight text-slate-600 truncate"
          style={{ fontFamily: "Inter, sans-serif", fontSize: "0.8125rem" }}
        >
          {value || <span className="text-slate-400 italic">Click to add</span>}
        </span>
        {whatsAppBadge && (
          <div
            className="w-3.5 h-3.5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0"
            title="WhatsApp Enabled"
          >
            <MessageCircle size={8} strokeWidth={3} className="text-white" />
          </div>
        )}
      </div>
      {/* Action Buttons - Always take space, fade in on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={() => setIsEditing(true)}
          className="p-1 text-slate-400 hover:text-cyan-600 hover:bg-slate-100 rounded transition-colors"
          title="Edit"
        >
          <Edit size={12} strokeWidth={2} />
        </button>
        {onDelete && (
          <button
            onClick={onDelete}
            className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors"
            title="Delete"
          >
            <Trash2 size={12} strokeWidth={2} />
          </button>
        )}
      </div>
    </div>
  );
}

// Helper Components
interface FormFieldProps {
  label: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}

function FormField({ label, children, action }: FormFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label
          className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {label}
        </label>
        {action}
      </div>
      {children}
    </div>
  );
}

function SelectInput({
  value,
  options,
  onChange,
  openUpward = false,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  openUpward?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Get color based on value (for status and priority)
  const getValueColor = () => {
    const lowerValue = value.toLowerCase();

    // Status colors
    if (lowerValue === "resolved" || lowerValue === "closed") {
      return "text-green-700";
    }
    if (lowerValue === "open" || lowerValue === "in progress") {
      return "text-blue-700";
    }
    if (lowerValue === "pending") {
      return "text-amber-700";
    }

    // Priority colors
    if (lowerValue === "urgent" || lowerValue === "high") {
      return "text-red-700";
    }
    if (lowerValue === "medium") {
      return "text-amber-700";
    }
    if (lowerValue === "low") {
      return "text-slate-700";
    }

    return "text-slate-800";
  };

  const handleSelect = (option: string) => {
    onChange(option);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
      >
        <span
          className={`text-sm font-medium tracking-tight ${getValueColor()}`}
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {value}
        </span>
        <ChevronDown size={14} strokeWidth={2} className="text-slate-400" />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: openUpward ? 10 : -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: openUpward ? 10 : -10 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={`absolute ${
              openUpward
                ? "bottom-full mb-1 origin-bottom"
                : "top-full mt-1 origin-top"
            } left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1 max-h-60 overflow-y-auto`}
          >
            {options.map((option, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSelect(option)}
                className={`w-full px-3 py-2 text-left text-sm font-medium tracking-tight hover:bg-slate-50 transition-colors ${
                  option === value
                    ? "bg-cyan-50 text-cyan-700"
                    : "text-slate-700"
                }`}
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                {option}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FollowersList({
  followers,
  availableUsers,
  onAddFollower,
  onRemoveFollower,
}: {
  followers: { id: number; name: string; avatar: string }[];
  availableUsers: { id: number; name: string; avatar: string }[];
  onAddFollower: (user: { id: number; name: string; avatar: string }) => void;
  onRemoveFollower: (userId: number) => void;
}) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Close picker when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setIsPickerOpen(false);
      }
    }

    if (isPickerOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isPickerOpen]);

  const handleAddUser = (user: {
    id: number;
    name: string;
    avatar: string;
  }) => {
    onAddFollower(user);
    setIsPickerOpen(false);
  };

  return (
    <div className="flex items-center gap-2">
      {/* Avatar Row */}
      <AnimatePresence mode="popLayout" initial={false}>
        {followers.map((follower) => (
          <motion.div
            key={follower.id}
            className="relative group"
            layout
            initial={{ opacity: 0, scale: 0.5, width: 0 }}
            animate={{ opacity: 1, scale: 1, width: "auto" }}
            exit={{ opacity: 0, scale: 0, width: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
          >
            <img
              src={follower.avatar}
              alt={follower.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-white bg-slate-200"
            />
            {/* Tooltip */}
            <div
              className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-medium px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50 whitespace-nowrap"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {follower.name}
              {/* Arrow */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
                <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[4px] border-t-slate-900"></div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Add Follower Button */}
      <motion.div className="relative" ref={pickerRef} layout>
        <button
          type="button"
          onClick={() => setIsPickerOpen(!isPickerOpen)}
          className="w-8 h-8 rounded-full border border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:border-cyan-500 hover:text-cyan-500 hover:bg-cyan-50 transition-colors"
        >
          <UserPlus className="w-4 h-4" strokeWidth={2} />
        </button>

        {/* User Picker Dropdown */}
        <AnimatePresence>
          {isPickerOpen && availableUsers.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-100 rounded-lg shadow-xl z-[60] py-1 max-h-60 overflow-y-auto"
            >
              {availableUsers.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleAddUser(user)}
                  className="w-full px-3 py-2 flex items-center gap-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer text-left"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-6 h-6 rounded-full bg-slate-200 flex-shrink-0 object-cover"
                  />
                  <span className="font-medium">{user.name}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State Message */}
        <AnimatePresence>
          {isPickerOpen && availableUsers.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="absolute top-full left-0 mt-2 w-48 bg-white border border-slate-100 rounded-lg shadow-xl z-[60] py-3 px-3"
            >
              <p
                className="text-xs text-slate-500 text-center"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                All users are already following
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
