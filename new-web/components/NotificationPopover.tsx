"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, BellOff, Clock } from "lucide-react";

interface Notification {
  id: string;
  type: "new_ticket" | "reply" | "mention" | "system";
  title: string;
  body: string;
  time: string;
  read: boolean;
}

export function NotificationPopover() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] =
    useState<Notification[]>(MOCK_NOTIFICATIONS);
  const popoverRef = useRef<HTMLDivElement>(null);

  // Calculate unread count
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        // Check if the click was on the trigger button
        const target = event.target as HTMLElement;
        if (!target.closest("[data-notification-trigger]")) {
          setIsOpen(false);
        }
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
        aria-label="Notifications"
        data-notification-trigger
      >
        <Bell className="w-5 h-5" strokeWidth={2} />
        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 min-w-[18px] h-[18px] flex items-center justify-center px-1 rounded-full bg-rose-500 ring-2 ring-white overflow-hidden">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={unreadCount}
                initial={{ y: -15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 15, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className="text-[10px] font-bold text-white leading-none block"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </motion.span>
            </AnimatePresence>
          </div>
        )}
      </button>

      {/* Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={popoverRef}
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute top-full right-0 mt-3 w-[360px] bg-white rounded-xl shadow-2xl border border-slate-100 overflow-hidden z-[999]"
          >
            {/* Header - Sticky */}
            <div className="flex items-center justify-between p-3 border-b border-slate-50 bg-white sticky top-0 z-10">
              <h3
                className="text-sm font-bold text-slate-800"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Notifications
              </h3>
              <button
                onClick={markAllAsRead}
                className="text-[11px] font-medium text-cyan-600 hover:text-cyan-700 cursor-pointer transition-colors"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Mark all read
              </button>
            </div>

            {/* Notification List */}
            <div className="max-h-[500px] overflow-y-auto overscroll-contain">
              {notifications.length === 0 ? (
                // Empty State
                <div className="flex flex-col items-center justify-center h-40">
                  <BellOff className="w-8 h-8 text-slate-300" strokeWidth={2} />
                  <p
                    className="text-xs text-slate-400 mt-2"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    No new notifications
                  </p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onClick={() => markAsRead(notification.id)}
                  />
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Notification Item Component
function NotificationItem({
  notification,
  onClick,
}: {
  notification: Notification;
  onClick: () => void;
}) {
  const getTypeLabel = () => {
    switch (notification.type) {
      case "new_ticket":
        return { label: "New Ticket", color: "text-blue-600" };
      case "reply":
        return { label: "Reply", color: "text-purple-600" };
      case "mention":
        return { label: "Mention", color: "text-amber-600" };
      case "system":
        return { label: "System", color: "text-slate-500" };
      default:
        return { label: "Update", color: "text-slate-500" };
    }
  };

  const typeConfig = getTypeLabel();

  return (
    <div
      onClick={onClick}
      className="flex flex-col gap-1 p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors relative cursor-pointer"
    >
      {/* Unread Indicator - Full Height Blue Bar */}
      {!notification.read && (
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-cyan-500" />
      )}

      {/* Title and Type Label Row */}
      <div className="flex items-start justify-between gap-2">
        {/* Title */}
        <p
          className="text-xs font-semibold text-slate-800 leading-tight flex-1"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {notification.title}
        </p>

        {/* Micro-Label for Type */}
        <div
          className={`text-[9px] font-bold uppercase tracking-wider ${typeConfig.color} shrink-0`}
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {typeConfig.label}
        </div>
      </div>

      {/* Snippet */}
      <p
        className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-snug"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        {notification.body}
      </p>

      {/* Timestamp */}
      <div
        className="text-[10px] text-slate-400 mt-1"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        {notification.time}
      </div>
    </div>
  );
}

// Mock Data
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: "1",
    type: "new_ticket",
    title: "New ticket from Sarah Mitchell",
    body: "Unable to complete KYC verification. I uploaded my Ghana Card but verification keeps failing...",
    time: "2 min ago",
    read: false,
  },
  {
    id: "2",
    type: "mention",
    title: "Alex mentioned you in TKT-1032",
    body: "@you Can you take a look at this integration issue? The customer is waiting.",
    time: "15 min ago",
    read: false,
  },
  {
    id: "3",
    type: "reply",
    title: "New reply on TKT-1028",
    body: "Thank you for the quick response! The issue is now resolved on my end.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: "4",
    type: "system",
    title: "System Maintenance Scheduled",
    body: "Scheduled maintenance will occur on Dec 15th from 2:00 AM to 4:00 AM UTC.",
    time: "3 hours ago",
    read: true,
  },
  {
    id: "5",
    type: "new_ticket",
    title: "New ticket from David Martinez",
    body: "Payment gateway integration not working. Getting error code 502.",
    time: "5 hours ago",
    read: true,
  },
  {
    id: "6",
    type: "mention",
    title: "Emily mentioned you in TKT-1021",
    body: "@you I think this is related to the database migration we did last week.",
    time: "1 day ago",
    read: true,
  },
  {
    id: "7",
    type: "system",
    title: "Database Backup Completed",
    body: "Your scheduled database backup has been completed successfully.",
    time: "2 days ago",
    read: true,
  },
  {
    id: "8",
    type: "reply",
    title: "Customer replied to TKT-1019",
    body: "I tried the solution you suggested and it worked perfectly. Thanks for the help!",
    time: "3 days ago",
    read: true,
  },
];
