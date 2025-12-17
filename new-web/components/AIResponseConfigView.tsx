"use client";
import { useState, useEffect } from "react";
import {
  Mail,
  MessageCircle,
  MessageSquare,
  X,
  Info,
  ShieldBan,
  Check,
  Loader2,
  Lock,
} from "lucide-react";
import { useToast } from "./ToastContext";
import { motion, AnimatePresence } from "motion/react";
import { AnimatedActionButton } from "./AnimatedActionButton";
import { api } from "@/lib/api";

export function AIResponseConfigView() {
  const [isLoading, setIsLoading] = useState(true);
  const [learnFromTickets, setLearnFromTickets] = useState(true);
  const [emailAutoRespond, setEmailAutoRespond] = useState(false);
  const [socialMediaAutoRespond, setSocialMediaAutoRespond] = useState(false);
  const [liveChatAutoRespond, setLiveChatAutoRespond] = useState(true);
  const [confidenceThreshold, setConfidenceThreshold] = useState(85);
  const [restrictedTopics, setRestrictedTopics] = useState<string[]>([]);
  const [newTopic, setNewTopic] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Track initial state for change detection
  const [initialState, setInitialState] = useState({
    learnFromTickets: true,
    emailAutoRespond: false,
    socialMediaAutoRespond: false,
    liveChatAutoRespond: true,
    confidenceThreshold: 85,
    restrictedTopics: [] as string[],
  });

  const toast = useToast();

  // Load response config from backend
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const config: any = await api.ai.getResponseConfig();

        setLearnFromTickets(config.aiLearnFromTickets ?? true);
        setEmailAutoRespond(config.aiAutoReplyEmail ?? false);
        setSocialMediaAutoRespond(config.aiAutoReplySocialMedia ?? false);
        setLiveChatAutoRespond(config.aiAutoReplyLiveChat ?? true);
        setConfidenceThreshold(config.aiConfidenceThreshold ?? 85);
        setRestrictedTopics(config.aiRestrictedTopics ?? []);

        // Set initial state for change tracking
        setInitialState({
          learnFromTickets: config.aiLearnFromTickets ?? true,
          emailAutoRespond: config.aiAutoReplyEmail ?? false,
          socialMediaAutoRespond: config.aiAutoReplySocialMedia ?? false,
          liveChatAutoRespond: config.aiAutoReplyLiveChat ?? true,
          confidenceThreshold: config.aiConfidenceThreshold ?? 85,
          restrictedTopics: config.aiRestrictedTopics ?? [],
        });
      } catch (error) {
        console.error("Failed to load response config:", error);
        toast.error("Failed to load AI response settings");
      } finally {
        setIsLoading(false);
      }
    };

    loadConfig();
  }, []);

  // Check if any changes have been made
  const hasChanges =
    learnFromTickets !== initialState.learnFromTickets ||
    emailAutoRespond !== initialState.emailAutoRespond ||
    socialMediaAutoRespond !== initialState.socialMediaAutoRespond ||
    liveChatAutoRespond !== initialState.liveChatAutoRespond ||
    confidenceThreshold !== initialState.confidenceThreshold ||
    JSON.stringify(restrictedTopics) !==
      JSON.stringify(initialState.restrictedTopics);

  const handleAddTopic = () => {
    if (newTopic.trim() && !restrictedTopics.includes(newTopic.trim())) {
      setRestrictedTopics([...restrictedTopics, newTopic.trim()]);
      setNewTopic("");
    }
  };

  const handleRemoveTopic = (topic: string) => {
    setRestrictedTopics(restrictedTopics.filter((t) => t !== topic));
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleAddTopic();
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      await api.ai.updateResponseConfig({
        aiLearnFromTickets: learnFromTickets,
        aiAutoReplyEmail: emailAutoRespond,
        aiAutoReplySocialMedia: socialMediaAutoRespond,
        aiAutoReplyLiveChat: liveChatAutoRespond,
        aiConfidenceThreshold: confidenceThreshold,
        aiRestrictedTopics: restrictedTopics,
      });

      // Update initial state to reflect saved values
      setInitialState({
        learnFromTickets,
        emailAutoRespond,
        socialMediaAutoRespond,
        liveChatAutoRespond,
        confidenceThreshold,
        restrictedTopics,
      });

      toast.success("Settings saved successfully!");
    } catch (error) {
      console.error("Failed to save response settings:", error);
      toast.error("Failed to save response settings");
    } finally {
      setIsSaving(false);
    }
  };

  // Dynamic info text based on confidence threshold
  const getThresholdInfo = () => {
    if (confidenceThreshold <= 50) {
      return {
        text: "Not recommended. AI will respond to almost everything, even when unsure. You'll get many incorrect answers.",
        color: "rose",
      };
    } else if (confidenceThreshold <= 70) {
      return {
        text: "Risky setting. AI will respond often but make frequent mistakes. Use only if you're closely monitoring all responses.",
        color: "amber",
      };
    } else if (confidenceThreshold <= 84) {
      return {
        text: "Decent balance between speed and accuracy. AI responds regularly but some answers may still be wrong.",
        color: "blue",
      };
    } else if (confidenceThreshold <= 94) {
      return {
        text: "Recommended. AI only responds when highly confident. This minimizes mistakes while still handling most tickets.",
        color: "indigo",
      };
    } else {
      return {
        text: "Most accurate setting. AI rarely makes mistakes but will skip tickets when uncertain. Fewer automatic responses.",
        color: "emerald",
      };
    }
  };

  const thresholdInfo = getThresholdInfo();

  return (
    <div className="w-full max-w-6xl mx-auto space-y-4 md:space-y-6 px-4 md:px-0">
      {/* Header - Matching Training Page Style */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1
            className="text-slate-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.875rem",
              fontWeight: 700,
            }}
          >
            AI Response Settings
          </h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1">
            <div className="flex items-center gap-1.5">
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  learnFromTickets ? "bg-indigo-500" : "bg-slate-300"
                }`}
              />
              <span
                className="text-slate-500"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                }}
              >
                {learnFromTickets ? "Learning Enabled" : "Learning Disabled"}
              </span>
            </div>
            <span
              className="text-slate-400"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              •
            </span>
            <span
              className="text-slate-500"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              {confidenceThreshold}% Confidence
            </span>
            <span
              className="text-slate-400 hidden sm:inline"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              •
            </span>
            <span
              className="text-slate-500 hidden sm:inline"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              {restrictedTopics.length} Restricted Topics
            </span>
          </div>
        </div>
        <AnimatedActionButton
          idleText="Save Changes"
          loadingText="Saving..."
          idleIcon={Check}
          loadingIcon={Loader2}
          isLoading={isSaving}
          disabled={!hasChanges}
          onClick={saveSettings}
          variant="primary"
          size="md"
          fullWidth={false}
          className="w-full sm:w-auto"
        />
      </div>

      {/* Section 1: Learning Behavior - Ultra-Premium Control Row */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex items-center justify-between p-6 hover:border-slate-300 transition-all">
        <div className="flex-1">
          <div
            className="text-slate-800"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.9375rem",
              fontWeight: 600,
            }}
          >
            Continuous Learning
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            AI learns from how agents respond to tickets and improves over time.
          </p>
        </div>
        <button
          onClick={() => setLearnFromTickets(!learnFromTickets)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
            learnFromTickets ? "bg-indigo-600" : "bg-slate-200"
          }`}
          aria-label="Toggle learning behavior"
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform duration-200 ${
              learnFromTickets ? "translate-x-5.5" : "translate-x-0.5"
            }`}
          />
        </button>
      </div>

      {/* Section 2: Channel Autonomy */}
      <div>
        <h2
          className="text-sm text-slate-900 uppercase tracking-wide mb-4"
          style={{ fontFamily: "Inter, sans-serif", fontWeight: 700 }}
        >
          Auto-Respond to Tickets
        </h2>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Email Row */}
          <div className="flex items-center justify-between p-5 border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-3 flex-1">
              <Mail className="w-5 h-5 text-slate-400" strokeWidth={2} />
              <div>
                <div
                  className="text-slate-800"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                  }}
                >
                  Email
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Gmail, Microsoft 365, IMAP/SMTP
                </p>
              </div>
            </div>
            <button
              onClick={() => setEmailAutoRespond(!emailAutoRespond)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                emailAutoRespond ? "bg-emerald-500" : "bg-slate-200"
              }`}
              aria-label="Toggle email auto-respond"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  emailAutoRespond ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Social Media Row */}
          <div className="flex items-center justify-between p-5 border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-3 flex-1">
              <MessageCircle
                className="w-5 h-5 text-slate-400"
                strokeWidth={2}
              />
              <div>
                <div
                  className="text-slate-800"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                  }}
                >
                  Social Media
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  WhatsApp, Instagram, Facebook Messenger, X, LinkedIn
                </p>
              </div>
            </div>
            <button
              onClick={() => setSocialMediaAutoRespond(!socialMediaAutoRespond)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                socialMediaAutoRespond ? "bg-emerald-500" : "bg-slate-200"
              }`}
              aria-label="Toggle social media auto-respond"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  socialMediaAutoRespond ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Live Chat Row */}
          <div className="flex items-center justify-between p-5 hover:bg-slate-50/50 transition-colors">
            <div className="flex items-center gap-3 flex-1">
              <MessageSquare
                className="w-5 h-5 text-slate-400"
                strokeWidth={2}
              />
              <div>
                <div
                  className="text-slate-800"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.9375rem",
                    fontWeight: 600,
                  }}
                >
                  Live Chat
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Live Chat Widget
                </p>
              </div>
            </div>
            <button
              onClick={() => setLiveChatAutoRespond(!liveChatAutoRespond)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                liveChatAutoRespond ? "bg-emerald-500" : "bg-slate-200"
              }`}
              aria-label="Toggle live chat auto-respond"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  liveChatAutoRespond ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Section 3: Confidence Threshold - Ultra-Premium Gradient Slider */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 relative overflow-hidden mb-6">
        {/* Header Row */}
        <div className="flex justify-between items-end mb-6">
          <div>
            <h3
              className="text-sm text-slate-900 uppercase tracking-wide"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 700 }}
            >
              Confidence Threshold
            </h3>
            <p
              className="text-xs text-slate-400 mt-1"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              Minimum certainty required for auto-responses
            </p>
          </div>
          <div className="flex items-baseline">
            <span
              className="text-indigo-600 font-mono tabular-nums"
              style={{
                fontSize: "1.5rem",
                fontWeight: 600,
                letterSpacing: "-0.02em",
              }}
            >
              {confidenceThreshold}
            </span>
            <span
              className="text-indigo-400 ml-0.5"
              style={{ fontSize: "0.75rem", fontWeight: 600 }}
            >
              %
            </span>
          </div>
        </div>

        {/* The Premium Gradient Slider */}
        <div className="relative w-full h-6 flex items-center group mb-3">
          {/* Track Background */}
          <div className="absolute w-full h-1.5 bg-slate-100 rounded-full overflow-hidden shadow-sm">
            {/* Active Fill - Gradient */}
            <div
              className="h-full bg-gradient-to-r from-indigo-400 to-violet-600 transition-all duration-150 ease-out relative"
              style={{ width: `${confidenceThreshold}%` }}
            >
              {/* Shimmer Effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
            </div>
          </div>

          {/* Hidden Input for Accessibility */}
          <input
            type="range"
            min="0"
            max="100"
            value={confidenceThreshold}
            onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
            className="absolute w-full h-6 opacity-0 cursor-grab active:cursor-grabbing z-20"
          />

          {/* The Premium Thumb */}
          <div
            className="absolute w-5 h-5 bg-white rounded-full shadow-md border-2 border-indigo-500 pointer-events-none transition-transform group-hover:scale-110 flex items-center justify-center z-10"
            style={{ left: `calc(${confidenceThreshold}% - 10px)` }}
          >
            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full" />
          </div>
        </div>

        {/* Context Labels */}
        <div
          className="flex justify-between px-1 text-slate-400 mb-4"
          style={{
            fontSize: "9px",
            fontFamily: "Inter, sans-serif",
            fontWeight: 600,
            letterSpacing: "0.05em",
            textTransform: "uppercase",
          }}
        >
          <span>Experimental (0%)</span>
          <span>Balanced</span>
          <span>Precise (100%)</span>
        </div>

        {/* Info Box */}
        <div
          className={`flex gap-2.5 p-3 rounded-lg ${
            thresholdInfo.color === "rose"
              ? "bg-rose-50/50 border border-rose-100"
              : thresholdInfo.color === "amber"
              ? "bg-amber-50/50 border border-amber-100"
              : thresholdInfo.color === "blue"
              ? "bg-blue-50/50 border border-blue-100"
              : thresholdInfo.color === "indigo"
              ? "bg-indigo-50/50 border border-indigo-100"
              : "bg-emerald-50/50 border border-emerald-100"
          }`}
        >
          <Info
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              thresholdInfo.color === "rose"
                ? "text-rose-500"
                : thresholdInfo.color === "amber"
                ? "text-amber-500"
                : thresholdInfo.color === "blue"
                ? "text-blue-500"
                : thresholdInfo.color === "indigo"
                ? "text-indigo-500"
                : "text-emerald-500"
            }`}
            strokeWidth={2}
          />
          <p
            className={`text-xs leading-relaxed ${
              thresholdInfo.color === "rose"
                ? "text-rose-900/80"
                : thresholdInfo.color === "amber"
                ? "text-amber-900/80"
                : thresholdInfo.color === "blue"
                ? "text-blue-900/80"
                : thresholdInfo.color === "indigo"
                ? "text-indigo-900/80"
                : "text-emerald-900/80"
            }`}
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            {thresholdInfo.text}
          </p>
        </div>
      </div>

      {/* Section 4: Restricted Topics - Security Token Design */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8">
        {/* Header */}
        <div className="mb-6">
          <h3
            className="text-sm text-slate-900 uppercase tracking-wide"
            style={{ fontFamily: "Inter, sans-serif", fontWeight: 700 }}
          >
            Restricted Topics
          </h3>
          <p
            className="text-xs text-slate-400 mt-1"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            AI is strictly prohibited from discussing these subjects.
          </p>
        </div>

        {/* The Command Line Input */}
        <div className="relative">
          <input
            type="text"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type topic to restrict and press Enter..."
            className="w-full py-4 bg-transparent border-b border-slate-200 focus:border-indigo-500 outline-none text-slate-900 placeholder:text-slate-300 transition-colors"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "1rem",
              fontWeight: 500,
            }}
          />
          {newTopic.trim() && (
            <span
              className="absolute right-0 bottom-4 text-slate-300 flex items-center gap-1.5"
              style={{
                fontSize: "11px",
                fontFamily: "Inter, sans-serif",
                fontWeight: 600,
              }}
            >
              <span className="opacity-60">Press</span>
              <kbd className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-slate-500">
                ↵
              </kbd>
            </span>
          )}
        </div>

        {/* Security Tokens */}
        <div className="flex flex-wrap gap-2 mt-6 min-h-[2rem]">
          <AnimatePresence mode="popLayout">
            {restrictedTopics.map((topic) => (
              <motion.div
                key={topic}
                layout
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
                <span className="truncate">{topic}</span>
                <button
                  onClick={() => handleRemoveTopic(topic)}
                  className="p-0.5 rounded-full hover:bg-slate-100 transition-colors flex items-center justify-center"
                  aria-label={`Remove ${topic}`}
                >
                  <X size={12} className="text-slate-500" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
