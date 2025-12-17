"use client";

import { useState, useRef, useEffect } from "react";
import { Send, RotateCcw, Sparkles, Paperclip } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";
import ReactMarkdown from "react-markdown";
import { api } from "@/lib/api";

interface Message {
  id: number;
  type: "user" | "ai";
  name: string;
  content: string;
  timestamp: string;
  avatar: string;
}

export function PlaygroundPage() {
  const toast = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [composerText, setComposerText] = useState("");
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [typingMessageId, setTypingMessageId] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Resizable Composer State
  const [composerHeight, setComposerHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);
  const resizeStartY = useRef(0);
  const resizeStartHeight = useRef(0);

  const MIN_HEIGHT = 180;
  const MAX_HEIGHT = 700;

  // Focus textarea on mount and add welcome message
  useEffect(() => {
    textareaRef.current?.focus();

    // Add initial welcome message from AI
    const welcomeMessage: Message = {
      id: 1,
      type: "ai",
      name: "Morpheus AI",
      content:
        "Hello! 👋 Welcome to the AI Playground. I'm your AI assistant, ready to help you test responses in real-time. Feel free to ask me anything about account verification, investments, fees, or any other questions you might have!",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      avatar: "https://i.pravatar.cc/150?u=morpheus",
    };

    setMessages([welcomeMessage]);
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAiThinking]);

  // Cleanup typing interval on unmount
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  // Resize Handlers
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaY = resizeStartY.current - e.clientY;
      const proposedHeight = resizeStartHeight.current + deltaY;
      const clampedHeight = Math.max(
        MIN_HEIGHT,
        Math.min(MAX_HEIGHT, proposedHeight)
      );
      setComposerHeight(clampedHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  // Custom Markdown Components
  const markdownComponents = {
    p: ({ children }: any) => (
      <p className="leading-relaxed mb-3 last:mb-0">{children}</p>
    ),
    strong: ({ children }: any) => (
      <strong className="font-semibold text-slate-900">{children}</strong>
    ),
    ul: ({ children }: any) => (
      <ul className="list-disc pl-5 mb-3 space-y-1 last:mb-0">{children}</ul>
    ),
    li: ({ children }: any) => <li className="leading-relaxed">{children}</li>,
  };

  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleSend = async () => {
    if (!composerText.trim() || isAiThinking) return;

    const timestamp = formatTime();

    const userMessage: Message = {
      id: messages.length + 1,
      type: "user",
      name: "You",
      content: composerText.trim(),
      timestamp,
      avatar: "https://i.pravatar.cc/150?u=tester",
    };

    const userQuery = composerText.trim();
    setMessages((prev) => [...prev, userMessage]);
    setComposerText("");
    setIsAiThinking(true);

    // Call real API
    try {
      const response = await api.ai.playgroundChat({ message: userQuery });
      const fullResponse = response.content;

      const aiMessageId = messages.length + 2;

      // Add AI message with empty content
      const aiMessage: Message = {
        id: aiMessageId,
        type: "ai",
        name: "Morpheus AI",
        content: "",
        timestamp: formatTime(),
        avatar: "https://i.pravatar.cc/150?u=morpheus",
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsAiThinking(false);
      setIsAiTyping(true);
      setTypingMessageId(aiMessageId);

      // Typing animation - character by character
      let currentIndex = 0;
      typingIntervalRef.current = setInterval(() => {
        if (currentIndex <= fullResponse.length) {
          const currentContent = fullResponse.substring(0, currentIndex);
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === aiMessageId ? { ...msg, content: currentContent } : msg
            )
          );
          currentIndex++;
        } else {
          if (typingIntervalRef.current) {
            clearInterval(typingIntervalRef.current);
          }
          setIsAiTyping(false);
          setTypingMessageId(null);
        }
      }, 15); // Faster typing 15ms
    } catch (error) {
      console.error("AI Chat failed", error);
      toast.error("Failed to get response from AI");
      setIsAiThinking(false);
    }
  };

  const handleReset = () => {
    const welcomeMessage: Message = {
      id: 1,
      type: "ai",
      name: "Morpheus AI",
      content:
        "Hello! 👋 Welcome to the AI Playground. I'm your AI assistant, ready to help you test responses in real-time. Feel free to ask me anything about account verification, investments, fees, or any other questions you might have!",
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      }),
      avatar: "https://i.pravatar.cc/150?u=morpheus",
    };

    setMessages([welcomeMessage]);
    setComposerText("");
    setIsAiThinking(false);
    toast.success("Conversation Reset", "Playground cleared successfully.");
    textareaRef.current?.focus();
  };

  const handleResizeStart = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsResizing(true);
    resizeStartY.current = e.clientY;
    resizeStartHeight.current = composerHeight;
  };

  // Tool Button Component (from TicketConversationView)
  const ToolButton = ({
    icon,
    onClick,
  }: {
    icon: any;
    onClick?: () => void;
  }) => (
    <button
      onClick={onClick}
      className="p-1.5 sm:p-2 hover:bg-slate-100 rounded-md transition-colors flex items-center justify-center"
      style={{
        fontFamily: "Inter, sans-serif",
        fontSize: "0.8125rem",
        fontWeight: 700,
        color: "#64748b",
      }}
    >
      {typeof icon === "string" ? icon : icon}
    </button>
  );

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-slate-900 mb-1"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.875rem",
              fontWeight: 700,
            }}
          >
            AI Playground
          </h1>
          <p
            className="text-slate-500"
            style={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem" }}
          >
            Test conversations with your AI assistant
          </p>
        </div>
        <motion.button
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          onClick={handleReset}
          className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "14px",
            fontWeight: 600,
          }}
        >
          <RotateCcw className="w-4 h-4" strokeWidth={2} />
          <span>Reset</span>
        </motion.button>
      </div>

      {/* Contained Box for Chat */}
      <div
        className="w-full bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden"
        style={{ height: "calc(100vh - 240px)" }}
      >
        {/* SCROLLABLE CONVERSATION AREA */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#FAFAFA]">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: "easeInOut" }}
              className="space-y-8"
            >
              {messages.map((item) => (
                <div
                  key={item.id}
                  className={`group flex gap-4 ${
                    item.type === "ai"
                      ? "max-w-4xl"
                      : "max-w-4xl ml-auto flex-row-reverse"
                  }`}
                >
                  <img
                    src={item.avatar}
                    alt=""
                    className="w-8 h-8 rounded-full bg-slate-200 mt-1 flex-shrink-0"
                  />
                  <div
                    className={`flex flex-col gap-1 min-w-0 flex-1 ${
                      item.type === "user" ? "items-end" : ""
                    }`}
                  >
                    <div
                      className={`flex items-baseline gap-2 ${
                        item.type === "user" ? "flex-row-reverse" : ""
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <span
                          className="tracking-tight"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            color: "#0f172a",
                          }}
                        >
                          {item.name}
                        </span>
                        {item.type === "ai" && (
                          <span className="text-xs font-medium text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded-md">
                            AI Assistant
                          </span>
                        )}
                        {item.type === "user" && (
                          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">
                            Tester
                          </span>
                        )}
                      </div>
                      <span
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "10px",
                          color: "#94a3b8",
                        }}
                      >
                        {item.timestamp}
                      </span>
                    </div>
                    <div
                      className={`p-4 rounded-3xl leading-relaxed tracking-tight inline-block ${
                        item.type === "ai"
                          ? "bg-white rounded-tl-none text-slate-600"
                          : "bg-cyan-500 text-white rounded-tr-none"
                      }`}
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.875rem",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                        maxWidth: "fit-content",
                      }}
                    >
                      <div
                        className={item.type === "user" ? "prose-invert" : ""}
                      >
                        <ReactMarkdown components={markdownComponents}>
                          {item.content}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {isAiThinking && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="group flex gap-4 max-w-4xl"
                >
                  <img
                    src="https://i.pravatar.cc/150?u=morpheus"
                    alt=""
                    className="w-8 h-8 rounded-full bg-slate-200 mt-1 flex-shrink-0"
                  />
                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span
                        className="tracking-tight"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          color: "#0f172a",
                        }}
                      >
                        Morpheus AI
                      </span>
                      <span className="text-xs font-medium text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded-md">
                        AI Assistant
                      </span>
                    </div>
                    <div
                      className="bg-white p-4 rounded-3xl rounded-tl-none inline-flex items-center gap-1"
                      style={{
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                        maxWidth: "fit-content",
                      }}
                    >
                      <motion.div
                        className="w-2 h-2 bg-slate-400 rounded-full"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: 0,
                        }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-slate-400 rounded-full"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: 0.2,
                        }}
                      />
                      <motion.div
                        className="w-2 h-2 bg-slate-400 rounded-full"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: 0.4,
                        }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Invisible element to scroll to */}
              <div ref={messagesEndRef} />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 3. STICKY COMPOSER - RESIZABLE */}
        <div className="px-4 sm:px-6 pt-1 pb-4 sm:pb-6 z-20 sticky bottom-0 bg-gradient-to-t from-[#FAFAFA] to-transparent pointer-events-none">
          <div
            className="pointer-events-auto bg-white rounded-2xl shadow-xl border border-slate-100 flex flex-col overflow-hidden min-h-[180px] max-h-[700px]"
            style={{
              height: `${composerHeight}px`,
              transition: isResizing
                ? "none"
                : "height 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          >
            {/* Resize Handle */}
            <div
              className="h-3 flex items-center justify-center cursor-row-resize group relative"
              onMouseDown={handleResizeStart}
            >
              <div className="w-8 h-1 bg-transparent" />
            </div>

            {/* Textarea */}
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                className="flex-1 w-full h-full p-4 resize-none focus:outline-none bg-transparent placeholder:text-slate-400 tracking-tight"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.875rem",
                  color: "#0f172a",
                }}
                placeholder="Write a message... (Press 'Enter' to send, 'Shift+Enter' for new line)"
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                disabled={isAiThinking}
              />
            </div>

            {/* Composer Footer */}
            <div className="flex items-center justify-between px-2 sm:px-3 py-2 sm:py-3 border-t border-slate-100">
              <div className="flex items-center gap-0.5 sm:gap-1">
                <ToolButton icon="B" />
                <ToolButton icon="I" />
                <div className="w-px h-4 bg-slate-200 mx-0.5 sm:mx-1" />
                <ToolButton icon={<Paperclip size={14} />} />
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                onClick={handleSend}
                disabled={!composerText.trim() || isAiThinking}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg transition-all ${
                  composerText.trim() && !isAiThinking
                    ? "bg-[#0F172A] text-white shadow-lg shadow-slate-900/10 hover:bg-[#1e293b]"
                    : "bg-slate-300 text-slate-500 cursor-not-allowed"
                }`}
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                <Send size={14} strokeWidth={2} />
                <span className="hidden sm:inline">Send</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
