import { useState, useEffect, useRef } from "react";
import {
  X,
  Globe,
  Clock,
  Calendar,
  Check,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";

interface RegionalModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  onSave?: (data: any) => Promise<any>;
}

export function RegionalModal({
  isOpen,
  onClose,
  user,
  onSave,
}: RegionalModalProps) {
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const languageRef = useRef<HTMLDivElement>(null);
  const timezoneRef = useRef<HTMLDivElement>(null);
  const dateFormatRef = useRef<HTMLDivElement>(null);
  const timeFormatRef = useRef<HTMLDivElement>(null);

  const [settings, setSettings] = useState({
    language: "en-US",
    timezone: "America/Los_Angeles",
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
  });

  useEffect(() => {
    if (user?.regional) {
      setSettings((prev) => ({ ...prev, ...user.regional }));
    }
  }, [user]);

  const languages = [
    { code: "en-US", name: "English (US)" },
    { code: "en-GB", name: "English (UK)" },
    { code: "es-ES", name: "Spanish" },
    { code: "fr-FR", name: "French" },
    { code: "de-DE", name: "German" },
    { code: "ja-JP", name: "Japanese" },
    { code: "zh-CN", name: "Chinese (Simplified)" },
  ];

  const timezones = [
    { value: "America/New_York", label: "Eastern Time (ET)" },
    { value: "America/Chicago", label: "Central Time (CT)" },
    { value: "America/Denver", label: "Mountain Time (MT)" },
    { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
    { value: "Europe/London", label: "London (GMT)" },
    { value: "Europe/Paris", label: "Paris (CET)" },
    { value: "Asia/Tokyo", label: "Tokyo (JST)" },
    { value: "Asia/Shanghai", label: "Shanghai (CST)" },
  ];

  const dateFormats = [
    { value: "MM/DD/YYYY", example: "12/15/2024" },
    { value: "DD/MM/YYYY", example: "15/12/2024" },
    { value: "YYYY-MM-DD", example: "2024-12-15" },
    { value: "DD MMM YYYY", example: "15 Dec 2024" },
  ];

  const timeFormats = [
    { value: "12h", label: "12-hour", example: "2:30 PM" },
    { value: "24h", label: "24-hour", example: "14:30" },
  ];

  const handleSave = async () => {
    if (!onSave) return;
    setIsSaving(true);
    try {
      await onSave({ regional: settings });
      toast.success("Regional preferences updated");
      onClose();
    } catch (error) {
      toast.error("Failed to update preferences");
    } finally {
      setIsSaving(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (
        languageRef.current &&
        !languageRef.current.contains(target) &&
        timezoneRef.current &&
        !timezoneRef.current.contains(target) &&
        dateFormatRef.current &&
        !dateFormatRef.current.contains(target) &&
        timeFormatRef.current &&
        !timeFormatRef.current.contains(target)
      ) {
        setOpenDropdown(null);
      }
    }

    if (openDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [openDropdown]);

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
                  Regional Preferences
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
              <div className="flex-1 overflow-y-auto pb-48">
                {/* Language */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0 flex items-center gap-2"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    <Globe className="w-3.5 h-3.5" strokeWidth={2} />
                    Language
                  </label>
                  <div className="flex-1 relative" ref={languageRef}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdown(
                          openDropdown === "language" ? null : "language"
                        )
                      }
                      className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                    >
                      <span
                        className="text-sm font-medium text-slate-800"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        {
                          languages.find((l) => l.code === settings.language)
                            ?.name
                        }
                      </span>
                      <ChevronDown
                        size={14}
                        strokeWidth={2}
                        className="text-slate-400"
                      />
                    </button>
                    <AnimatePresence>
                      {openDropdown === "language" && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 25,
                          }}
                          className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1 max-h-60 overflow-y-auto"
                        >
                          {languages.map((lang) => (
                            <button
                              key={lang.code}
                              onClick={() => {
                                setSettings({
                                  ...settings,
                                  language: lang.code,
                                });
                                setOpenDropdown(null);
                              }}
                              className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                              style={{ fontFamily: "Inter, sans-serif" }}
                            >
                              {lang.name}
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Timezone */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-start gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0 flex items-center gap-2 pt-2.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                      Timezone
                    </label>
                    <div className="flex-1">
                      <div className="relative mb-1" ref={timezoneRef}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDropdown(
                              openDropdown === "timezone" ? null : "timezone"
                            )
                          }
                          className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                        >
                          <span
                            className="text-sm font-medium text-slate-800"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            {
                              timezones.find(
                                (tz) => tz.value === settings.timezone
                              )?.label
                            }
                          </span>
                          <ChevronDown
                            size={14}
                            strokeWidth={2}
                            className="text-slate-400"
                          />
                        </button>
                        <AnimatePresence>
                          {openDropdown === "timezone" && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 25,
                              }}
                              className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1 max-h-60 overflow-y-auto"
                            >
                              {timezones.map((tz) => (
                                <button
                                  key={tz.value}
                                  onClick={() => {
                                    setSettings({
                                      ...settings,
                                      timezone: tz.value,
                                    });
                                    setOpenDropdown(null);
                                  }}
                                  className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                                  style={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {tz.label}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <p
                        className="text-xs text-slate-500 px-1"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        Current time:{" "}
                        {new Date().toLocaleTimeString("en-US", {
                          timeZone: settings.timezone,
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Date Format */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-start gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0 flex items-center gap-2 pt-2.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      <Calendar className="w-3.5 h-3.5" strokeWidth={2} />
                      Date Format
                    </label>
                    <div className="flex-1">
                      <div className="relative mb-1" ref={dateFormatRef}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDropdown(
                              openDropdown === "dateFormat"
                                ? null
                                : "dateFormat"
                            )
                          }
                          className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                        >
                          <span
                            className="text-sm font-medium text-slate-800"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            {settings.dateFormat}
                          </span>
                          <ChevronDown
                            size={14}
                            strokeWidth={2}
                            className="text-slate-400"
                          />
                        </button>
                        <AnimatePresence>
                          {openDropdown === "dateFormat" && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 25,
                              }}
                              className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1 max-h-60 overflow-y-auto"
                            >
                              {dateFormats.map((format) => (
                                <button
                                  key={format.value}
                                  onClick={() => {
                                    setSettings({
                                      ...settings,
                                      dateFormat: format.value,
                                    });
                                    setOpenDropdown(null);
                                  }}
                                  className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                                  style={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {format.value}{" "}
                                  <span className="text-slate-500">
                                    ({format.example})
                                  </span>
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <p
                        className="text-xs text-slate-500 px-1"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        Preview:{" "}
                        {
                          dateFormats.find(
                            (f) => f.value === settings.dateFormat
                          )?.example
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {/* Time Format */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-start gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0 flex items-center gap-2 pt-2.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      <Clock className="w-3.5 h-3.5" strokeWidth={2} />
                      Time Format
                    </label>
                    <div className="flex-1">
                      <div className="relative mb-1" ref={timeFormatRef}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenDropdown(
                              openDropdown === "timeFormat"
                                ? null
                                : "timeFormat"
                            )
                          }
                          className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                        >
                          <span
                            className="text-sm font-medium text-slate-800"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            {
                              timeFormats.find(
                                (tf) => tf.value === settings.timeFormat
                              )?.label
                            }
                          </span>
                          <ChevronDown
                            size={14}
                            strokeWidth={2}
                            className="text-slate-400"
                          />
                        </button>
                        <AnimatePresence>
                          {openDropdown === "timeFormat" && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.95, y: -10 }}
                              transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 25,
                              }}
                              className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1 max-h-60 overflow-y-auto"
                            >
                              {timeFormats.map((format) => (
                                <button
                                  key={format.value}
                                  onClick={() => {
                                    setSettings({
                                      ...settings,
                                      timeFormat: format.value,
                                    });
                                    setOpenDropdown(null);
                                  }}
                                  className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                                  style={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {format.label}{" "}
                                  <span className="text-slate-500">
                                    ({format.example})
                                  </span>
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                      <p
                        className="text-xs text-slate-500 px-1"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        Preview:{" "}
                        {
                          timeFormats.find(
                            (tf) => tf.value === settings.timeFormat
                          )?.example
                        }
                      </p>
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
