"use client";

/**
 * Toast Notification System
 *
 * A premium Linear-style toast system with glass-morphic design and smooth animations.
 *
 * Usage:
 * ```tsx
 * import { useToast } from './components/ToastContext';
 *
 * function MyComponent() {
 *   const toast = useToast();
 *
 *   // Success notification
 *   toast.success('Operation Complete', 'Your changes have been saved.');
 *
 *   // Error notification
 *   toast.error('Upload Failed', 'The file size exceeds the limit.');
 *
 *   // Info notification
 *   toast.info('New Feature', 'Check out our AI-powered suggestions!');
 * }
 * ```
 */

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, AlertOctagon, Info, X } from "lucide-react";

// Types
type ToastType = "success" | "error" | "info";

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextType {
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

// Context
const ToastContext = createContext<ToastContextType | undefined>(undefined);

// Hook
export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return context;
};

// Toast Item Component
interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ toast, onDismiss }) => {
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-dismiss logic
  React.useEffect(() => {
    if (!isHovered) {
      timerRef.current = setTimeout(() => {
        onDismiss(toast.id);
      }, 4000);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isHovered, toast.id, onDismiss]);

  // Icon mapping
  const iconConfig = {
    success: { Icon: CheckCircle, color: "text-emerald-500" },
    error: { Icon: AlertOctagon, color: "text-rose-500" },
    info: { Icon: Info, color: "text-blue-500" },
  };

  const { Icon, color } = iconConfig[toast.type];

  return (
    <motion.div
      layout
      initial={{ y: -20, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ y: -20, opacity: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="w-80 bg-white/95 backdrop-blur-md border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.12)] rounded-xl p-4"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`flex-shrink-0 ${color}`}>
          <Icon size={20} strokeWidth={2} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div
            className="text-sm text-slate-900"
            style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
          >
            {toast.title}
          </div>
          {toast.message && (
            <div
              className="text-xs text-slate-500 mt-0.5 leading-relaxed"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {toast.message}
            </div>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={() => onDismiss(toast.id)}
          className="flex-shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Dismiss notification"
        >
          <X size={14} strokeWidth={2} />
        </button>
      </div>
    </motion.div>
  );
};

// Provider Component
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback(
    (type: ToastType, title: string, message?: string) => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      const newToast: Toast = { id, type, title, message };

      setToasts((prev) => [...prev, newToast]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const contextValue: ToastContextType = {
    success: (title, message) => addToast("success", title, message),
    error: (title, message) => addToast("error", title, message),
    info: (title, message) => addToast("info", title, message),
  };

  return (
    <ToastContext.Provider value={contextValue}>
      {children}

      {/* Toast Container - Fixed at Top-Right */}
      <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <div key={toast.id} className="pointer-events-auto">
              <ToastItem toast={toast} onDismiss={dismissToast} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
