import { motion, AnimatePresence } from "motion/react";
import {
  X,
  CheckCircle2,
  Copy,
  Sparkles,
  Frown,
  SignalHigh,
  Tag,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "./ToastContext";
import { api } from "@/lib/api";

interface TicketSummaryOverlayProps {
  onClose: () => void;
  ticketId: string;
}

export function TicketSummaryOverlay({
  onClose,
  ticketId,
}: TicketSummaryOverlayProps) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [intelligenceData, setIntelligenceData] = useState<any>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      setIsLoading(true);
      try {
        const response = await api.ai.summarizeTicket({ ticketId });
        // Assume response structure, mapping it to UI needs
        // If response is just { summary: string }, we mock the rest or allow partials
        const data = response as any;

        setIntelligenceData({
          sentiment: {
            label: data.sentiment || "Neutral",
            icon: Frown, // Dynamic mapping needed based on value
            iconColor: "text-slate-400",
          },
          urgency: {
            label: data.urgency || "Medium",
            icon: SignalHigh,
            iconColor: "text-amber-500",
          },
          topic: {
            label: data.topic || "General",
            icon: Tag,
            iconColor: "text-slate-400",
          },
          summary: data.summary || "No summary available.",
          recommendedActions: data.recommendedActions || [],
        });
      } catch (e) {
        console.error("Failed to fetch summary", e);
        toast.error("AI Summary Failed", "Could not generate summary.");
        // Fallback or close?
        onClose();
      } finally {
        setIsLoading(false);
      }
    };

    fetchSummary();
  }, [ticketId, onClose, toast]);

  if (!intelligenceData && !isLoading) return null;

  const handleCopySummary = () => {
    const summaryText = `
TICKET INTELLIGENCE SUMMARY

Ticket ID: ${ticketId}
Sentiment: ${intelligenceData.sentiment.label}
Urgency: ${intelligenceData.urgency.label}
Topic: ${intelligenceData.topic.label}

EXECUTIVE SUMMARY:
${intelligenceData.summary}

RECOMMENDED NEXT STEPS:
${intelligenceData.recommendedActions
  .map((action, i) => `${i + 1}. ${action}`)
  .join("\n")}
    `.trim();

    // Try modern Clipboard API first, fallback to legacy method
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(summaryText)
        .then(() => {
          setCopied(true);
          toast.success("Analysis Copied", "AI analysis copied to clipboard.");
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          // Fallback to legacy method if Clipboard API fails
          fallbackCopyToClipboard(summaryText);
        });
    } else {
      // Use fallback method directly
      fallbackCopyToClipboard(summaryText);
    }
  };

  const fallbackCopyToClipboard = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand("copy");
      if (successful) {
        setCopied(true);
        toast.success("Analysis Copied", "AI analysis copied to clipboard.");
        setTimeout(() => setCopied(false), 2000);
      } else {
        toast.error("Copy Failed", "Unable to copy analysis to clipboard.");
      }
    } catch (err) {
      toast.error("Copy Failed", "Unable to copy analysis to clipboard.");
    } finally {
      document.body.removeChild(textArea);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.98 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="absolute top-[60px] right-3 left-3 sm:left-auto sm:right-4 md:right-6 z-50 sm:w-[380px] md:w-[400px] bg-white/90 backdrop-blur-xl rounded-2xl border border-indigo-50 overflow-hidden"
      style={{
        boxShadow: "0 20px 60px -15px rgba(79, 70, 229, 0.15)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-indigo-50/50">
        <h3
          className="text-indigo-500 uppercase tracking-widest"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.625rem",
            fontWeight: 800,
            letterSpacing: "0.1em",
          }}
        >
          Morpheus Summary
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-indigo-50 rounded-md transition-colors"
          aria-label="Close AI analysis panel"
        >
          <X className="w-4 h-4 text-indigo-400" strokeWidth={2} />
        </button>
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          /* LOADING STATE */
          <motion.div
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="h-[480px] flex flex-col items-center justify-center p-8"
          >
            {/* Running Animation */}
            <motion.div
              className="relative w-16 h-16 mb-6"
              animate={{
                scale: [1, 1.05, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {/* Animated Sparkles Icon */}
              <motion.div
                className="text-indigo-600"
                animate={{
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                <Sparkles className="w-16 h-16" strokeWidth={1.5} />
              </motion.div>

              {/* Pulsing Circles */}
              <motion.div
                className="absolute inset-0 border-2 border-indigo-300 rounded-full"
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 0, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
              <motion.div
                className="absolute inset-0 border-2 border-indigo-400 rounded-full"
                animate={{
                  scale: [1, 1.5, 1],
                  opacity: [0.3, 0, 0.3],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.3,
                }}
              />
            </motion.div>

            {/* Loading Text */}
            <h3
              className="text-slate-900 mb-1"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.875rem",
                fontWeight: 700,
              }}
            >
              Analyzing Conversation...
            </h3>
            <p
              className="text-slate-400 animate-pulse"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 400,
              }}
            >
              Morpheus is reading history...
            </p>
          </motion.div>
        ) : (
          /* CONTENT STATE */
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="h-[480px] flex flex-col"
          >
            {/* Vital Signs Grid */}
            <div className="grid grid-cols-3 border-b border-slate-50">
              {/* Sentiment */}
              <div className="flex flex-col items-center justify-center p-2 sm:p-3 border-r border-slate-50 hover:bg-slate-50/50 transition-colors">
                <span
                  className="text-slate-400 uppercase tracking-wide mb-1 text-center"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.5625rem",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                  }}
                >
                  MOOD
                </span>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <Frown
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${intelligenceData.sentiment.iconColor}`}
                    strokeWidth={2}
                  />
                  <span
                    className="text-slate-700 text-[0.65rem] sm:text-xs"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {intelligenceData.sentiment.label}
                  </span>
                </div>
              </div>

              {/* Urgency */}
              <div className="flex flex-col items-center justify-center p-2 sm:p-3 border-r border-slate-50 hover:bg-slate-50/50 transition-colors">
                <span
                  className="text-slate-400 uppercase tracking-wide mb-1 text-center"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.5625rem",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                  }}
                >
                  PRIORITY
                </span>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <SignalHigh
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${intelligenceData.urgency.iconColor}`}
                    strokeWidth={2}
                  />
                  <span
                    className="text-slate-700 text-[0.65rem] sm:text-xs"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {intelligenceData.urgency.label}
                  </span>
                </div>
              </div>

              {/* Topic */}
              <div className="flex flex-col items-center justify-center p-2 sm:p-3 hover:bg-slate-50/50 transition-colors">
                <span
                  className="text-slate-400 uppercase tracking-wide mb-1 text-center"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.5625rem",
                    fontWeight: 700,
                    letterSpacing: "0.05em",
                  }}
                >
                  TOPIC
                </span>
                <div className="flex items-center gap-1 sm:gap-1.5">
                  <Tag
                    className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${intelligenceData.topic.iconColor}`}
                    strokeWidth={2}
                  />
                  <span
                    className="text-slate-700 text-[0.65rem] sm:text-xs"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontWeight: 700,
                    }}
                  >
                    {intelligenceData.topic.label}
                  </span>
                </div>
              </div>
            </div>

            {/* Executive Summary with Accent Bar */}
            <div className="p-4 sm:p-6 flex-1 overflow-y-auto">
              <div className="border-l-2 border-indigo-500 pl-3 sm:pl-4">
                <p
                  className="text-slate-600"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 400,
                    lineHeight: "1.75",
                  }}
                >
                  {intelligenceData.summary}
                </p>
              </div>
            </div>

            {/* Recommended Actions */}
            <div className="px-4 sm:px-6 pb-4 sm:pb-6">
              <h4
                className="text-slate-400 uppercase tracking-widest mb-3"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.5625rem",
                  fontWeight: 700,
                  letterSpacing: "0.1em",
                }}
              >
                SUGGESTED ACTIONS
              </h4>
              <div>
                {intelligenceData.recommendedActions.map((action, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-2 sm:gap-3 mb-2.5 last:mb-0"
                  >
                    <CheckCircle2
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 mt-0.5 shrink-0"
                      strokeWidth={2}
                    />
                    <span
                      className="text-slate-700 leading-snug"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem",
                        fontWeight: 500,
                        lineHeight: "1.4",
                      }}
                    >
                      {action}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <button
              onClick={handleCopySummary}
              className="w-full bg-slate-50/50 px-4 sm:px-6 py-2.5 sm:py-3 border-t border-slate-100 flex items-center justify-between group cursor-pointer hover:bg-indigo-50/30 transition-colors mt-auto"
            >
              <span
                className="text-slate-500 group-hover:text-indigo-600 transition-colors"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                }}
              >
                {copied ? "Copied to Clipboard!" : "Copy Summary to Clipboard"}
              </span>
              <Copy
                className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 transition-colors"
                strokeWidth={2}
              />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
