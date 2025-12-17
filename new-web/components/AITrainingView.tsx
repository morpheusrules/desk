"use client";
import { useState, useRef, useEffect } from "react";
import {
  Upload,
  Globe,
  MessageSquare,
  FileQuestion,
  MoreHorizontal,
  Trash2,
  Edit,
  Search,
  X,
  Activity,
  Plus,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";
import { AddSourceModal } from "./AddSourceModal";
import { WebsiteScraperModal } from "./WebsiteScraperModal";
import { AnimatedActionButton } from "./AnimatedActionButton";
import { api } from "@/lib/api";
import { DataTable } from "./DataTable";

interface KnowledgeSource {
  id: string;
  name: string;
  type: "PDF" | "DOCX" | "WEB" | "TEXT" | "CSV";
  tokens: number;
  status: "learned" | "indexing" | "error";
  lastUpdated: string;
  errorMessage?: string;
}

// Count Animation Component for stable number transitions
function CountAnimation({ value }: { value: number }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={value}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="inline-block"
      >
        {value}
      </motion.span>
    </AnimatePresence>
  );
}

const mockSources: KnowledgeSource[] = [
  {
    id: "1",
    name: "pricing_policy_v2.pdf",
    type: "PDF",
    tokens: 12400,
    status: "learned",
    lastUpdated: "2 hours ago",
  },
  {
    id: "2",
    name: "Product Documentation",
    type: "WEB",
    tokens: 48200,
    status: "indexing",
    lastUpdated: "Just now",
  },
  {
    id: "3",
    name: "customer_support_faq.docx",
    type: "DOCX",
    tokens: 8600,
    status: "learned",
    lastUpdated: "1 day ago",
  },
  {
    id: "4",
    name: "refund_policy.txt",
    type: "TEXT",
    tokens: 3200,
    status: "error",
    lastUpdated: "3 days ago",
    errorMessage: "Invalid file format",
  },
  {
    id: "5",
    name: "product_catalog_2024.csv",
    type: "CSV",
    tokens: 15800,
    status: "learned",
    lastUpdated: "5 hours ago",
  },
  {
    id: "6",
    name: "onboarding_guide.pdf",
    type: "PDF",
    tokens: 9300,
    status: "learned",
    lastUpdated: "1 week ago",
  },
  {
    id: "7",
    name: "API Documentation",
    type: "WEB",
    tokens: 22100,
    status: "learned",
    lastUpdated: "3 days ago",
  },
  {
    id: "8",
    name: "employee_handbook_2024.pdf",
    type: "PDF",
    tokens: 34500,
    status: "learned",
    lastUpdated: "2 days ago",
  },
  {
    id: "9",
    name: "terms_of_service.docx",
    type: "DOCX",
    tokens: 6800,
    status: "learned",
    lastUpdated: "4 hours ago",
  },
  {
    id: "10",
    name: "security_guidelines.txt",
    type: "TEXT",
    tokens: 4200,
    status: "learned",
    lastUpdated: "1 day ago",
  },
  {
    id: "11",
    name: "Company Blog",
    type: "WEB",
    tokens: 67800,
    status: "learned",
    lastUpdated: "5 days ago",
  },
  {
    id: "12",
    name: "quarterly_report_q4.pdf",
    type: "PDF",
    tokens: 18900,
    status: "learned",
    lastUpdated: "1 week ago",
  },
  {
    id: "13",
    name: "customer_testimonials.csv",
    type: "CSV",
    tokens: 12300,
    status: "learned",
    lastUpdated: "3 hours ago",
  },
  {
    id: "14",
    name: "privacy_policy_v3.docx",
    type: "DOCX",
    tokens: 7600,
    status: "learned",
    lastUpdated: "2 weeks ago",
  },
  {
    id: "15",
    name: "feature_comparison.txt",
    type: "TEXT",
    tokens: 5400,
    status: "learned",
    lastUpdated: "6 hours ago",
  },
  {
    id: "16",
    name: "Help Center Articles",
    type: "WEB",
    tokens: 89200,
    status: "learned",
    lastUpdated: "1 day ago",
  },
  {
    id: "17",
    name: "sales_presentation.pdf",
    type: "PDF",
    tokens: 14700,
    status: "learned",
    lastUpdated: "8 hours ago",
  },
  {
    id: "18",
    name: "integration_guides.docx",
    type: "DOCX",
    tokens: 11200,
    status: "learned",
    lastUpdated: "4 days ago",
  },
  {
    id: "19",
    name: "user_feedback_data.csv",
    type: "CSV",
    tokens: 24600,
    status: "learned",
    lastUpdated: "12 hours ago",
  },
  {
    id: "20",
    name: "release_notes_v5.txt",
    type: "TEXT",
    tokens: 3900,
    status: "learned",
    lastUpdated: "2 days ago",
  },
  {
    id: "21",
    name: "Knowledge Base Portal",
    type: "WEB",
    tokens: 156700,
    status: "learned",
    lastUpdated: "1 week ago",
  },
  {
    id: "22",
    name: "training_manual_v2.pdf",
    type: "PDF",
    tokens: 42300,
    status: "learned",
    lastUpdated: "3 weeks ago",
  },
  {
    id: "23",
    name: "sla_agreements.docx",
    type: "DOCX",
    tokens: 9800,
    status: "learned",
    lastUpdated: "5 days ago",
  },
  {
    id: "24",
    name: "shipping_rates_2024.csv",
    type: "CSV",
    tokens: 8200,
    status: "learned",
    lastUpdated: "10 hours ago",
  },
  {
    id: "25",
    name: "troubleshooting_steps.txt",
    type: "TEXT",
    tokens: 6100,
    status: "learned",
    lastUpdated: "1 day ago",
  },
];

function StatusIndicator({ status }: { status: KnowledgeSource["status"] }) {
  if (status === "learned") {
    return (
      <div className="flex items-center gap-1.5 w-24">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
        <AnimatePresence mode="wait">
          <motion.span
            key="learned"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-emerald-600"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            Learned
          </motion.span>
        </AnimatePresence>
      </div>
    );
  }

  if (status === "indexing") {
    return (
      <div className="flex items-center gap-1.5 w-24">
        <Loader2
          className="w-3.5 h-3.5 text-blue-600 animate-spin flex-shrink-0"
          strokeWidth={2.5}
        />
        <AnimatePresence mode="wait">
          <motion.span
            key="indexing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="text-blue-600"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            Indexing
          </motion.span>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 w-24">
      <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
      <AnimatePresence mode="wait">
        <motion.span
          key="error"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="text-red-600"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          Error
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function TypeBadge({ type }: { type: KnowledgeSource["type"] }) {
  // Icon + text design with color-coded icons
  const typeConfig = {
    PDF: {
      icon: FileQuestion,
      label: "PDF",
      color: "text-rose-600",
    },
    WEB: {
      icon: Globe,
      label: "Website",
      color: "text-emerald-600",
    },
    CSV: {
      icon: FileQuestion,
      label: "CSV",
      color: "text-emerald-700",
    },
    DOCX: {
      icon: FileQuestion,
      label: "Doc",
      color: "text-blue-600",
    },
    TEXT: {
      icon: FileQuestion,
      label: "Text",
      color: "text-slate-600",
    },
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2">
      <Icon className={`w-4 h-4 ${config.color}`} strokeWidth={2} />
      <span
        className={`${config.color} uppercase tracking-wider`}
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: "0.75rem",
          fontWeight: 700,
        }}
      >
        {config.label}
      </span>
    </div>
  );
}

export function AITrainingView() {
  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isWebsiteModalOpen, setIsWebsiteModalOpen] = useState(false);
  const [selectedSourceType, setSelectedSourceType] = useState<
    "upload" | "website" | "text" | "qa" | null
  >(null);
  const [isRetraining, setIsRetraining] = useState(false);

  const toast = useToast();

  // Load training sources from backend
  const loadSources = async () => {
    try {
      setIsLoading(true);
      const data: any = await api.training.list();

      // Map backend training sources to frontend format
      const mappedSources: KnowledgeSource[] = data.map((source: any) => ({
        id: source._id,
        name: source.name,
        type: mapBackendTypeToFrontend(source.type),
        tokens: estimateTokens(source),
        status: "learned" as const, // Backend doesn't track status yet
        lastUpdated: formatDate(source.updatedAt || source.createdAt),
      }));

      setSources(mappedSources);
    } catch (error) {
      console.error("Failed to load training sources:", error);
      toast.error("Failed to load training sources");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSources();
  }, []);

  // Helper function to map backend types to frontend types
  const mapBackendTypeToFrontend = (
    backendType: string
  ): "PDF" | "DOCX" | "WEB" | "TEXT" | "CSV" => {
    const typeMap: Record<string, "PDF" | "DOCX" | "WEB" | "TEXT" | "CSV"> = {
      file: "PDF",
      url: "WEB",
      text: "TEXT",
      image: "PDF",
      audio: "TEXT",
    };
    return typeMap[backendType] || "TEXT";
  };

  // Helper function to estimate tokens (rough approximation)
  const estimateTokens = (source: any): number => {
    if (source.content) {
      return Math.ceil(source.content.length / 4);
    }
    if (source.size) {
      // Parse size string like "2.4 MB" to bytes and estimate tokens
      const sizeMatch = source.size.match(/(\d+\.?\d*)\s*(KB|MB|GB)/i);
      if (sizeMatch) {
        const value = parseFloat(sizeMatch[1]);
        const unit = sizeMatch[2].toUpperCase();
        let bytes = value;
        if (unit === "KB") bytes *= 1024;
        if (unit === "MB") bytes *= 1024 * 1024;
        if (unit === "GB") bytes *= 1024 * 1024 * 1024;
        return Math.ceil(bytes / 4); // Rough estimate: 4 bytes per token
      }
    }
    return 1000; // Default estimate
  };

  // Helper function to format dates
  const formatDate = (dateString: string): string => {
    if (!dateString) return "Unknown";
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffWeeks = Math.floor(diffMs / 604800000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60)
      return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
    if (diffWeeks < 4)
      return `${diffWeeks} week${diffWeeks > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  const isIndexing = sources.some((s) => s.status === "indexing");
  const totalDocuments = sources.length;
  const totalTokens = sources.reduce((sum, s) => sum + s.tokens, 0);
  const storageUsedMB = Math.round(totalTokens / 1000); // Rough estimate
  const storageMaxMB = 1024;
  const storagePercent = (storageUsedMB / storageMaxMB) * 100;

  const confirmDelete = async (id: string) => {
    const deletedSource = sources.find((s) => s.id === id);

    try {
      await api.training.remove(id);
      setSources(sources.filter((s) => s.id !== id));
      setDeletingId(null);

      // Show success toast
      if (deletedSource) {
        toast.success(
          "Knowledge source deleted",
          `${deletedSource.name} has been removed from the knowledge base.`
        );
      }
    } catch (error) {
      console.error("Failed to delete training source:", error);
      toast.error("Failed to delete training source");
      setDeletingId(null);
    }
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
  };

  const handleRefresh = (id: string) => {
    setSources(
      sources.map((s) =>
        s.id === id
          ? { ...s, status: "indexing" as const, lastUpdated: "Just now" }
          : s
      )
    );

    // Simulate indexing completion after 3 seconds
    setTimeout(() => {
      setSources((prev) =>
        prev.map((s) =>
          s.id === id
            ? { ...s, status: "learned" as const, lastUpdated: "Just now" }
            : s
        )
      );
    }, 3000);
  };

  const handleRetrain = async () => {
    if (isRetraining || sources.length === 0) return;

    setIsRetraining(true);
    toast.info(
      "AI Retraining Started",
      `Reprocessing all ${sources.length} sources...`
    );

    // Set all sources to indexing
    setSources((prev) =>
      prev.map((s) => ({
        ...s,
        status: "indexing" as const,
        lastUpdated: "Just now",
      }))
    );

    // Simulate retraining completion after 4 seconds
    setTimeout(() => {
      setSources((prev) =>
        prev.map((s) => ({
          ...s,
          status: "learned" as const,
          lastUpdated: "Just now",
        }))
      );
      setIsRetraining(false);
      toast.success(
        "AI Retrained Successfully",
        `All ${sources.length} sources have been reprocessed and learned.`
      );
    }, 4000);
  };

  const addSourceOptions = [
    {
      id: "upload",
      label: "Upload Files",
      description: "PDF, DOCX, CSV",
      icon: Upload,
      color: "text-blue-600",
    },
    {
      id: "website",
      label: "Add Website",
      description: "Scrape URLs",
      icon: Globe,
      color: "text-emerald-600",
    },
    {
      id: "text",
      label: "Paste Text",
      description: "Manual input",
      icon: MessageSquare,
      color: "text-amber-600",
    },
    {
      id: "qa",
      label: "Q&A Rules",
      description: "Force answers",
      icon: FileQuestion,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="space-y-4 md:space-y-6 px-4 md:px-0">
      {/* Unified Header - Toolbar Style */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Left: Title & Stats */}
        <div className="flex-1 min-w-0">
          <h1
            className="text-slate-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.25rem",
              fontWeight: 700,
            }}
          >
            Knowledge Base
          </h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-1 tabular-nums">
            <div className="flex items-center gap-1.5">
              <div
                className={`w-1.5 h-1.5 rounded-full ${
                  isIndexing ? "bg-blue-500 animate-pulse" : "bg-emerald-500"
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
                {isIndexing ? "Indexing" : "Ready"}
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
              className="text-slate-500 flex items-center gap-1"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              <CountAnimation value={totalDocuments} /> Documents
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
              className="text-slate-500 flex items-center gap-1"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              <CountAnimation value={storageUsedMB} />
              MB Used
            </span>
            <span
              className="text-slate-400 hidden lg:inline"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              •
            </span>
            <span
              className="text-slate-500 hidden lg:inline"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.75rem",
                fontWeight: 500,
              }}
            >
              Last Sync: 12m ago
            </span>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Retrain AI Button */}
          <button
            onClick={handleRetrain}
            disabled={isRetraining || sources.length === 0}
            className={`
              relative w-full sm:w-auto px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-all duration-300
              ${
                isRetraining || sources.length === 0
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed shadow-none"
                  : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98]"
              }
            `}
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.75rem",
              fontWeight: 700,
            }}
            title={
              sources.length === 0
                ? "No sources to retrain"
                : "Retrain all sources"
            }
          >
            {isRetraining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                <span className="tracking-wide">Retraining...</span>
              </>
            ) : (
              <>
                <Activity
                  className={`w-4 h-4 ${
                    sources.length > 0 ? "text-white/90 animate-pulse" : ""
                  }`}
                  strokeWidth={2.5}
                />
                <span className="tracking-wide">Retrain AI</span>
              </>
            )}
          </button>

          {/* Add Source Button with Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg shadow-sm flex items-center justify-center gap-2 transition-colors"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.875rem",
                fontWeight: 600,
              }}
            >
              <Plus className="w-4 h-4" strokeWidth={2.5} />
              Add Source
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isAddMenuOpen && (
                <>
                  {/* Backdrop to close dropdown */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsAddMenuOpen(false)}
                  />

                  {/* Dropdown */}
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden z-50 p-1"
                  >
                    {addSourceOptions.map((option) => {
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.id}
                          onClick={() => {
                            setIsAddMenuOpen(false);
                            setSelectedSourceType(
                              option.id as "upload" | "website" | "text" | "qa"
                            );
                            if (option.id === "website") {
                              setIsWebsiteModalOpen(true);
                            } else {
                              setIsModalOpen(true);
                            }
                          }}
                          className="w-full flex items-center gap-3 px-3 py-2.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                        >
                          <Icon
                            className={`w-4 h-4 ${option.color}`}
                            strokeWidth={2}
                          />
                          <div className="flex-1 text-left">
                            <p
                              className="text-slate-900"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                                fontWeight: 600,
                              }}
                            >
                              {option.label}
                            </p>
                            <p
                              className="text-slate-500"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.6875rem",
                              }}
                            >
                              {option.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Active Sources Table */}
      <div style={{ height: "calc(100vh - 280px)", minHeight: "500px" }}>
        <DataTable
          data={sources}
          loading={isLoading}
          columns={[
            {
              key: "name",
              header: "Source",
              width: "35%",
              render: (source) => (
                <div>
                  <p
                    className="text-slate-900 truncate"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.875rem",
                      fontWeight: 600,
                    }}
                  >
                    {source.name}
                  </p>
                  {source.errorMessage && (
                    <p
                      className="text-red-500 flex items-center gap-1 mt-1"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem",
                      }}
                    >
                      <AlertCircle className="w-3 h-3" strokeWidth={2} />
                      {source.errorMessage}
                    </p>
                  )}
                </div>
              ),
            },
            {
              key: "type",
              header: "Type",
              width: "10%",
              render: (source) => <TypeBadge type={source.type} />,
            },
            {
              key: "tokens",
              header: "Tokens",
              width: "10%",
              render: (source) => (
                <span
                  className="text-slate-500 font-mono"
                  style={{
                    fontFamily:
                      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                    fontSize: "0.75rem",
                    fontWeight: 500,
                  }}
                >
                  {(source.tokens / 1000).toFixed(1)}k
                </span>
              ),
            },
            {
              key: "status",
              header: "Status",
              width: "15%",
              render: (source) => <StatusIndicator status={source.status} />,
            },
            {
              key: "lastUpdated",
              header: "Last Updated",
              width: "15%",
              render: (source) => (
                <span
                  className="text-slate-400"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.6875rem",
                  }}
                >
                  {source.lastUpdated}
                </span>
              ),
            },
            {
              key: "actions",
              header: "Actions",
              width: "15%",
              align: "right",
              render: (source) => (
                <div className="flex items-center justify-end gap-2 min-w-[100px] h-9">
                  <AnimatePresence mode="wait">
                    {deletingId === source.id ? (
                      <motion.div
                        key="confirm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center gap-2 h-full justify-end"
                      >
                        <button
                          onClick={() => setDeletingId(null)}
                          className="px-3 h-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.75rem",
                            fontWeight: 500,
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => confirmDelete(source.id)}
                          className="px-3 h-8 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-lg transition-colors flex items-center justify-center"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                          }}
                        >
                          Delete
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="default"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center gap-2 h-full justify-end"
                      >
                        {source.status !== "indexing" && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleRefresh(source.id)}
                            className="p-2 h-8 w-8 flex items-center justify-center text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            title="Refresh"
                          >
                            <RefreshCw className="w-4 h-4" strokeWidth={2} />
                          </motion.button>
                        )}
                        {source.status === "indexing" && (
                          <div className="p-2 h-8 w-8 flex items-center justify-center">
                            <Loader2
                              className="w-4 h-4 text-blue-600 animate-spin"
                              strokeWidth={2}
                            />
                          </div>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleDelete(source.id)}
                          className="p-2 h-8 w-8 flex items-center justify-center text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={2} />
                        </motion.button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Add Source Modal */}
      <AddSourceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        sourceType={selectedSourceType}
        onSuccess={loadSources}
      />

      {/* Website Scraper Modal */}
      <WebsiteScraperModal
        isOpen={isWebsiteModalOpen}
        onClose={() => setIsWebsiteModalOpen(false)}
      />
    </div>
  );
}
