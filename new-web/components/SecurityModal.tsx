import { useState, useEffect } from "react";
import {
  X,
  Key,
  Smartphone,
  Monitor,
  MapPin,
  Eye,
  EyeOff,
  ArrowLeft,
  Check,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";

interface SecurityModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  onSave?: (data: any) => Promise<any>;
}

interface ActiveSession {
  id: string;
  device: string;
  location: string;
  lastActive: string;
  isCurrent: boolean;
}

import { api } from "@/lib/api";

export function SecurityModal({
  isOpen,
  onClose,
  user,
  onSave,
}: SecurityModalProps) {
  const toast = useToast();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      setTwoFactorEnabled(!!user.twoFactorEnabled);
    }
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      fetchSessions();
    }
  }, [isOpen]);

  const fetchSessions = async () => {
    try {
      const data = (await api.sessions.list()) as any[];
      // Format data for display
      const formattedSessions = data.map((session: any) => ({
        id: session._id,
        device: session.device || "Unknown Device",
        location: session.ip || "Unknown Location", // Fallback since we don't have GeoIP yet
        lastActive: new Date(session.lastActive).toLocaleString(),
        isCurrent: session.isCurrent,
      }));
      setSessions(formattedSessions);
    } catch (error) {
      console.error("Failed to fetch sessions", error);
      // toast.error("Failed to load active sessions");
    }
  };

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChangePassword = () => {
    setIsChangingPassword(true);
  };

  const handleToggle2FA = async () => {
    if (!onSave) return;
    try {
      await onSave({ twoFactorEnabled: !twoFactorEnabled });
      setTwoFactorEnabled(!twoFactorEnabled);
      toast.success(!twoFactorEnabled ? "2FA enabled" : "2FA disabled");
    } catch (error) {
      toast.error("Failed to update 2FA settings");
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await api.sessions.revoke(sessionId);
      toast.success("Session revoked successfully");
      fetchSessions();
    } catch (error) {
      toast.error("Failed to revoke session");
    }
  };

  const handleSavePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!onSave) return;

    setIsSaving(true);
    try {
      await onSave({ password: newPassword });
      toast.success("Password changed successfully");
      setIsChangingPassword(false);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast.error("Failed to change password");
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
              className="bg-white w-[700px] max-h-[90vh] rounded-xl shadow-2xl flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between rounded-t-xl bg-white">
                <h2
                  className="text-sm font-bold text-slate-800"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Security & Authentication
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
                {/* Password Section */}
                <div className="px-6 py-4 border-b border-slate-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Key className="w-4 h-4 text-slate-400" strokeWidth={2} />
                      <div>
                        <p
                          className="text-sm text-slate-900 mb-0.5"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 600,
                          }}
                        >
                          Password
                        </p>
                        <p
                          className="text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          Last changed 45 days ago
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleChangePassword}
                      className="text-xs text-cyan-600 hover:text-cyan-700 font-semibold transition-colors"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Change
                    </button>
                  </div>
                </div>

                {/* Two-Factor Authentication */}
                <div className="px-6 py-4 border-b border-slate-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Smartphone
                        className="w-4 h-4 text-slate-400"
                        strokeWidth={2}
                      />
                      <div>
                        <p
                          className="text-sm text-slate-900 mb-0.5"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 600,
                          }}
                        >
                          Two-Factor Authentication
                        </p>
                        <p
                          className="text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          {twoFactorEnabled
                            ? "Authenticator app configured"
                            : "Add an extra layer of security"}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleToggle2FA}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-all duration-300 ${
                        twoFactorEnabled ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                      aria-label="Toggle two-factor authentication"
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-300 ${
                          twoFactorEnabled
                            ? "translate-x-4.5"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Active Sessions Header */}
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
                      ACTIVE SESSIONS
                    </h3>
                  </div>
                </div>

                {/* Active Sessions List */}
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className={`px-6 py-3 border-b border-slate-50 last:border-b-0 ${
                      session.isCurrent ? "bg-cyan-50/30" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p
                            className="text-sm text-slate-900"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            {session.device}
                          </p>
                          {session.isCurrent && (
                            <span
                              className="text-[10px] text-cyan-700 bg-cyan-100 px-2 py-0.5 rounded-full"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontWeight: 700,
                              }}
                            >
                              CURRENT
                            </span>
                          )}
                        </div>
                        <div
                          className="flex items-center gap-3 text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" strokeWidth={2} />
                            {session.location}
                          </span>
                          <span>•</span>
                          <span>{session.lastActive}</span>
                        </div>
                      </div>
                      {!session.isCurrent && (
                        <button
                          onClick={() => handleRevokeSession(session.id)}
                          className="text-xs text-red-600 hover:text-red-700 font-semibold transition-colors"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end rounded-b-xl">
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition-colors"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Close
                </button>
              </div>

              {/* Change Password Overlay */}
              <AnimatePresence>
                {isChangingPassword && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-white rounded-xl flex flex-col z-10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-slate-50 flex items-center gap-3 rounded-t-xl bg-white">
                      <button
                        onClick={() => setIsChangingPassword(false)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="Go back"
                      >
                        <ArrowLeft className="w-4 h-4" strokeWidth={2} />
                      </button>
                      <h2
                        className="text-sm font-bold text-slate-800"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        Change Password
                      </h2>
                    </div>

                    {/* Form Content */}
                    <div className="flex-1 overflow-y-auto px-6 py-6">
                      <div className="max-w-md space-y-5">
                        {/* Current Password */}
                        <div>
                          <label
                            className="block text-xs text-slate-600 mb-2"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            Current Password
                          </label>
                          <div className="relative">
                            <input
                              type={showCurrentPassword ? "text" : "password"}
                              value={currentPassword}
                              onChange={(e) =>
                                setCurrentPassword(e.target.value)
                              }
                              className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                              style={{ fontFamily: "Inter, sans-serif" }}
                              placeholder="Enter current password"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowCurrentPassword(!showCurrentPassword)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                              {showCurrentPassword ? (
                                <EyeOff className="w-4 h-4" strokeWidth={2} />
                              ) : (
                                <Eye className="w-4 h-4" strokeWidth={2} />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* New Password */}
                        <div>
                          <label
                            className="block text-xs text-slate-600 mb-2"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            New Password
                          </label>
                          <div className="relative">
                            <input
                              type={showNewPassword ? "text" : "password"}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                              style={{ fontFamily: "Inter, sans-serif" }}
                              placeholder="Enter new password"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowNewPassword(!showNewPassword)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                              {showNewPassword ? (
                                <EyeOff className="w-4 h-4" strokeWidth={2} />
                              ) : (
                                <Eye className="w-4 h-4" strokeWidth={2} />
                              )}
                            </button>
                          </div>
                          <p
                            className="mt-2 text-xs text-slate-500"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            Use at least 8 characters with a mix of letters,
                            numbers, and symbols
                          </p>
                        </div>

                        {/* Confirm Password */}
                        <div>
                          <label
                            className="block text-xs text-slate-600 mb-2"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            Confirm New Password
                          </label>
                          <div className="relative">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              className="w-full px-3 py-2.5 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                              style={{ fontFamily: "Inter, sans-serif" }}
                              placeholder="Confirm new password"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword(!showConfirmPassword)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="w-4 h-4" strokeWidth={2} />
                              ) : (
                                <Eye className="w-4 h-4" strokeWidth={2} />
                              )}
                            </button>
                          </div>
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
                        onClick={() => setIsChangingPassword(false)}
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
                        onClick={handleSavePassword}
                        disabled={
                          isSaving ||
                          !currentPassword ||
                          !newPassword ||
                          !confirmPassword
                        }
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
                                Update Password
                              </>
                            )}
                          </motion.span>
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
