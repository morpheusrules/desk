import { useState } from "react";
import { X, Mail, Monitor, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  onSave?: (data: any) => Promise<any>;
}

export function NotificationsModal({
  isOpen,
  onClose,
  user,
  onSave,
}: NotificationsModalProps) {
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const [settings, setSettings] = useState({
    // Email Alerts
    newTicketEmail: true,
    ticketResponseEmail: true,
    ticketAssignedEmail: true,
    weeklyDigestEmail: true,

    // Desktop Notifications
    newTicketDesktop: true,
    ticketResponseDesktop: false,
    ticketAssignedDesktop: true,

    // Digest Settings
    digestFrequency: "weekly" as "daily" | "weekly" | "monthly",
  });

  useState(() => {
    if (user?.notifications) {
      setSettings((prev) => ({ ...prev, ...user.notifications }));
    }
  });

  const handleSave = async () => {
    if (!onSave) return;
    setIsSaving(true);
    try {
      await onSave({ notifications: settings });
      toast.success("Notification preferences updated");
      onClose();
    } catch (error) {
      toast.error("Failed to update preferences");
    } finally {
      setIsSaving(false);
    }
  };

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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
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
                  Notifications
                </h2>
                <button
                  onClick={onClose}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                {/* Email Alerts Header */}
                <div className="px-6 py-3 border-b border-slate-50 bg-slate-50/30">
                  <div className="flex items-center gap-2">
                    <Mail
                      className="w-3.5 h-3.5 text-slate-400"
                      strokeWidth={2}
                    />
                    <h3
                      className="text-xs font-semibold text-slate-600"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      EMAIL ALERTS
                    </h3>
                  </div>
                </div>

                {/* New Tickets Email */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      New Tickets
                    </p>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Receive email when a new ticket is created
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        newTicketEmail: !settings.newTicketEmail,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                      settings.newTicketEmail
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle new ticket email"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                        settings.newTicketEmail
                          ? "translate-x-4.5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Ticket Responses Email */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Ticket Responses
                    </p>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Get notified of customer responses
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        ticketResponseEmail: !settings.ticketResponseEmail,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                      settings.ticketResponseEmail
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle ticket response email"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                        settings.ticketResponseEmail
                          ? "translate-x-4.5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Ticket Assignments Email */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Ticket Assignments
                    </p>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Notify when a ticket is assigned to you
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        ticketAssignedEmail: !settings.ticketAssignedEmail,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                      settings.ticketAssignedEmail
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle ticket assigned email"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                        settings.ticketAssignedEmail
                          ? "translate-x-4.5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Desktop Notifications Header */}
                <div className="px-6 py-3 border-b border-slate-50 bg-slate-50/30">
                  <div className="flex items-center gap-2">
                    <Monitor
                      className="w-3.5 h-3.5 text-slate-400"
                      strokeWidth={2}
                    />
                    <h3
                      className="text-xs font-semibold text-slate-600"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      DESKTOP NOTIFICATIONS
                    </h3>
                  </div>
                </div>

                {/* New Tickets Desktop */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      New Tickets
                    </p>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Show desktop notification for new tickets
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        newTicketDesktop: !settings.newTicketDesktop,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                      settings.newTicketDesktop
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle new ticket desktop notification"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                        settings.newTicketDesktop
                          ? "translate-x-4.5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Ticket Responses Desktop */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Ticket Responses
                    </p>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Desktop alerts for customer responses
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        ticketResponseDesktop: !settings.ticketResponseDesktop,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                      settings.ticketResponseDesktop
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle ticket response desktop notification"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                        settings.ticketResponseDesktop
                          ? "translate-x-4.5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Ticket Assignments Desktop */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center justify-between">
                  <div>
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Ticket Assignments
                    </p>
                    <p
                      className="text-xs text-slate-500"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Desktop notification for assignments
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      setSettings({
                        ...settings,
                        ticketAssignedDesktop: !settings.ticketAssignedDesktop,
                      })
                    }
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                      settings.ticketAssignedDesktop
                        ? "bg-emerald-500"
                        : "bg-slate-300"
                    }`}
                    aria-label="Toggle ticket assigned desktop notification"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                        settings.ticketAssignedDesktop
                          ? "translate-x-4.5"
                          : "translate-x-0.5"
                      }`}
                    />
                  </button>
                </div>

                {/* Digest Frequency */}
                <div className="px-6 py-4 border-b border-slate-50">
                  <p
                    className="text-xs font-semibold text-slate-600 mb-3"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    EMAIL DIGEST FREQUENCY
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {(["daily", "weekly", "monthly"] as const).map((freq) => (
                      <button
                        key={freq}
                        onClick={() =>
                          setSettings({ ...settings, digestFrequency: freq })
                        }
                        className={`p-2.5 rounded-lg transition-all text-xs font-semibold ${
                          settings.digestFrequency === freq
                            ? "bg-cyan-600 text-white"
                            : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                        }`}
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        {freq.charAt(0).toUpperCase() + freq.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-2 rounded-b-xl">
                <motion.button
                  layout
                  transition={{
                    layout: {
                      duration: 0.3,
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                    },
                  }}
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  layout
                  transition={{
                    layout: {
                      duration: 0.3,
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                    },
                  }}
                  onClick={handleSave}
                  disabled={isSaving}
                  whileTap={isSaving ? {} : { scale: 0.95 }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={isSaving ? "saving" : "save"}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        opacity: { duration: 0.2 },
                        layout: {
                          duration: 0.3,
                          type: "spring",
                          stiffness: 300,
                          damping: 30,
                        },
                      }}
                      className="flex items-center gap-2"
                    >
                      {isSaving ? (
                        <>
                          <Loader2
                            className="w-3 h-3 animate-spin"
                            strokeWidth={2}
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Check className="w-3 h-3" strokeWidth={2} />
                          Save Preferences
                        </>
                      )}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
