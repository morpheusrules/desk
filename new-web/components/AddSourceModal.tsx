import { useState, useRef, useEffect } from "react";
import {
  X,
  Upload,
  Globe,
  MessageSquare,
  FileQuestion,
  CheckCircle2,
  Loader2,
  AlertCircle,
  UploadCloud,
  FileText,
  File,
  FileSpreadsheet,
  FileType,
  MessageSquarePlus,
  Trash2,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";
import { AnimatedActionButton } from "./AnimatedActionButton";
import { api } from "@/lib/api";

interface AddSourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceType: "upload" | "website" | "text" | "qa" | null;
  onSuccess?: () => void; // Callback to refresh the sources list
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: "PDF" | "DOCX" | "CSV" | "TEXT";
}

interface QAPair {
  id: string;
  question: string;
  answer: string;
}

export function AddSourceModal({
  isOpen,
  onClose,
  sourceType,
  onSuccess,
}: AddSourceModalProps) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<HTMLDivElement>(null);

  // Upload Files state
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Add Website state
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [maxPages, setMaxPages] = useState("10");
  const [includeSubdomains, setIncludeSubdomains] = useState(false);

  // Paste Text state
  const [textContent, setTextContent] = useState("");
  const [textTitle, setTextTitle] = useState("");

  // Q&A Rules state
  const [qaPairs, setQaPairs] = useState<QAPair[]>([
    { id: "1", question: "", answer: "" },
  ]);

  // Loading state
  const [isProcessing, setIsProcessing] = useState(false);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setTimeout(() => {
        setUploadedFiles([]);
        setWebsiteUrl("");
        setMaxPages("10");
        setIncludeSubdomains(false);
        setTextContent("");
        setTextTitle("");
        setQaPairs([{ id: "1", question: "", answer: "" }]);
        setIsDragging(false);
      }, 300);
    }
  }, [isOpen]);

  // Drag and drop handlers
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(true);
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      if (!dragRef.current?.contains(e.relatedTarget as Node)) {
        setIsDragging(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      if (e.dataTransfer?.files) {
        handleFiles(Array.from(e.dataTransfer.files));
      }
    };

    const dragElement = dragRef.current;
    if (dragElement && sourceType === "upload") {
      dragElement.addEventListener("dragover", handleDragOver);
      dragElement.addEventListener("dragleave", handleDragLeave);
      dragElement.addEventListener("drop", handleDrop);

      return () => {
        dragElement.removeEventListener("dragover", handleDragOver);
        dragElement.removeEventListener("dragleave", handleDragLeave);
        dragElement.removeEventListener("drop", handleDrop);
      };
    }
  }, [sourceType]);

  const handleFiles = (files: File[]) => {
    const newFiles: UploadedFile[] = files.map((file, index) => {
      let fileType: "PDF" | "DOCX" | "CSV" | "TEXT" = "TEXT";

      if (file.name.endsWith(".pdf")) fileType = "PDF";
      else if (file.name.endsWith(".docx") || file.name.endsWith(".doc"))
        fileType = "DOCX";
      else if (file.name.endsWith(".csv")) fileType = "CSV";

      return {
        id: `${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        type: fileType,
      };
    });

    setUploadedFiles((prev) => [...prev, ...newFiles]);
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const addQAPair = () => {
    setQaPairs((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        question: "",
        answer: "",
      },
    ]);
  };

  const removeQAPair = (id: string) => {
    if (qaPairs.length > 1) {
      setQaPairs((prev) => prev.filter((pair) => pair.id !== id));
    }
  };

  const updateQAPair = (
    id: string,
    field: "question" | "answer",
    value: string
  ) => {
    setQaPairs((prev) =>
      prev.map((pair) => (pair.id === id ? { ...pair, [field]: value } : pair))
    );
  };

  const handleSubmit = async () => {
    setIsProcessing(true);

    try {
      let successMessage = "";
      let createdCount = 0;

      if (sourceType === "upload") {
        // Create a training source for each file
        // Note: For actual file upload, you'd need to implement file upload to storage first
        // For now, we'll create text-based sources with file metadata
        for (const file of uploadedFiles) {
          await api.training.create({
            name: file.name,
            type: "file",
            size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
            // In production, you'd upload the file and store the URL/path here
            content: `File: ${file.name} (${file.type})`,
          });
          createdCount++;
        }
        successMessage = `${createdCount} file${
          createdCount > 1 ? "s" : ""
        } uploaded successfully`;
      } else if (sourceType === "website") {
        // Create a URL-type training source
        await api.training.create({
          name: new URL(websiteUrl).hostname,
          type: "url",
          content: websiteUrl,
          // Store scraping config in metadata if needed
        });
        successMessage = `Website "${websiteUrl}" added to knowledge base`;
      } else if (sourceType === "text") {
        // Create a text-type training source
        await api.training.create({
          name: textTitle || "Untitled Document",
          type: "text",
          content: textContent,
          size: `${(textContent.length / 1024).toFixed(2)} KB`,
        });
        successMessage = `Text document "${
          textTitle || "Untitled"
        }" added successfully`;
      } else if (sourceType === "qa") {
        // Create Q&A training sources
        const validPairs = qaPairs.filter(
          (pair) => pair.question && pair.answer
        );
        for (const pair of validPairs) {
          await api.training.create({
            name:
              pair.question.substring(0, 50) +
              (pair.question.length > 50 ? "..." : ""),
            type: "text",
            content: `Q: ${pair.question}\n\nA: ${pair.answer}`,
          });
          createdCount++;
        }
        successMessage = `${createdCount} Q&A rule${
          createdCount > 1 ? "s" : ""
        } added successfully`;
      }

      toast.success("Source Added", successMessage);

      // Call onSuccess callback to refresh the list
      if (onSuccess) {
        onSuccess();
      }

      // Small delay before closing to show success state
      await new Promise((resolve) => setTimeout(resolve, 300));
      onClose();
    } catch (error) {
      console.error("Failed to add source:", error);
      toast.error(
        "Failed to Add Source",
        "Please try again or contact support."
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const getFileIcon = (type: UploadedFile["type"]) => {
    switch (type) {
      case "PDF":
        return <FileText className="w-4 h-4 text-rose-600" strokeWidth={2} />;
      case "DOCX":
        return <File className="w-4 h-4 text-blue-600" strokeWidth={2} />;
      case "CSV":
        return (
          <FileSpreadsheet
            className="w-4 h-4 text-emerald-600"
            strokeWidth={2}
          />
        );
      default:
        return <File className="w-4 h-4 text-slate-600" strokeWidth={2} />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const getModalConfig = () => {
    switch (sourceType) {
      case "upload":
        return {
          title: "Upload Files",
          icon: UploadCloud,
          iconColor: "text-blue-600",
          description: "Upload PDF, DOCX, or CSV files",
        };
      case "website":
        return {
          title: "Add Website",
          icon: Globe,
          iconColor: "text-emerald-600",
          description: "Scrape content from a website",
        };
      case "text":
        return {
          title: "Paste Text",
          icon: FileType,
          iconColor: "text-amber-600",
          description: "Add text content manually",
        };
      case "qa":
        return {
          title: "Q&A Rules",
          icon: MessageSquarePlus,
          iconColor: "text-purple-600",
          description: "Define specific question-answer pairs",
        };
      default:
        return { title: "", icon: X, iconColor: "", description: "" };
    }
  };

  const canSubmit = () => {
    if (sourceType === "upload") return uploadedFiles.length > 0;
    if (sourceType === "website") return websiteUrl.trim().length > 0;
    if (sourceType === "text") return textContent.trim().length > 0;
    if (sourceType === "qa")
      return qaPairs.some((pair) => pair.question.trim() && pair.answer.trim());
    return false;
  };

  const config = getModalConfig();
  const ModalIcon = config.icon;

  if (!sourceType) return null;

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
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[200] flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white w-full max-w-2xl max-h-[90vh] rounded-xl shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-slate-50`}>
                    <ModalIcon
                      className={`w-5 h-5 ${config.iconColor}`}
                      strokeWidth={2}
                    />
                  </div>
                  <div>
                    <h2
                      className="text-slate-900"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontSize: "1rem",
                        fontWeight: 700,
                      }}
                    >
                      {config.title}
                    </h2>
                    <p
                      className="text-slate-500"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.75rem",
                      }}
                    >
                      {config.description}
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {/* UPLOAD FILES */}
                {sourceType === "upload" && (
                  <div className="space-y-4">
                    {/* Drag & Drop Zone */}
                    <div
                      ref={dragRef}
                      onClick={handleFileSelect}
                      className={`
                        border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                        transition-all duration-200
                        ${
                          isDragging
                            ? "border-blue-500 bg-blue-50"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }
                      `}
                    >
                      <UploadCloud
                        className={`w-12 h-12 mx-auto mb-3 ${
                          isDragging ? "text-blue-600" : "text-slate-400"
                        }`}
                        strokeWidth={1.5}
                      />
                      <p
                        className="text-slate-900 mb-1"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        Drop files here or click to browse
                      </p>
                      <p
                        className="text-slate-500"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                        }}
                      >
                        Supports PDF, DOCX, CSV files up to 10MB each
                      </p>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.doc,.docx,.csv,.txt"
                      onChange={handleFileInputChange}
                      className="hidden"
                    />

                    {/* Uploaded Files List */}
                    {uploadedFiles.length > 0 && (
                      <div className="space-y-2">
                        <p
                          className="text-slate-600"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "0.75rem",
                            fontWeight: 600,
                          }}
                        >
                          Uploaded Files ({uploadedFiles.length})
                        </p>
                        <AnimatePresence>
                          {uploadedFiles.map((file) => (
                            <motion.div
                              key={file.id}
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg group"
                            >
                              {getFileIcon(file.type)}
                              <div className="flex-1 min-w-0">
                                <p
                                  className="text-slate-900 truncate"
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.875rem",
                                    fontWeight: 500,
                                  }}
                                >
                                  {file.name}
                                </p>
                                <p
                                  className="text-slate-500"
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "0.6875rem",
                                  }}
                                >
                                  {file.type} • {formatFileSize(file.size)}
                                </p>
                              </div>
                              <button
                                onClick={() => removeFile(file.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" strokeWidth={2} />
                              </button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                )}

                {/* ADD WEBSITE */}
                {sourceType === "website" && (
                  <div className="space-y-4">
                    {/* URL Input */}
                    <div>
                      <label
                        className="block text-slate-700 mb-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        Website URL
                      </label>
                      <input
                        type="url"
                        value={websiteUrl}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                        placeholder="https://example.com/docs"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                        }}
                      />
                    </div>

                    {/* Max Pages */}
                    <div>
                      <label
                        className="block text-slate-700 mb-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        Maximum Pages to Scrape
                      </label>
                      <input
                        type="number"
                        value={maxPages}
                        onChange={(e) => setMaxPages(e.target.value)}
                        min="1"
                        max="100"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                        }}
                      />
                    </div>

                    {/* Include Subdomains Checkbox */}
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeSubdomains}
                        onChange={(e) => setIncludeSubdomains(e.target.checked)}
                        className="w-4 h-4 text-cyan-600 border-slate-300 rounded focus:ring-cyan-500 cursor-pointer"
                      />
                      <span
                        className="text-slate-700"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                        }}
                      >
                        Include subdomains
                      </span>
                    </label>

                    {/* Info Box */}
                    <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg">
                      <p
                        className="text-blue-900"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                        }}
                      >
                        We'll crawl the website and extract text content from
                        all linked pages up to the maximum limit.
                      </p>
                    </div>
                  </div>
                )}

                {/* PASTE TEXT */}
                {sourceType === "text" && (
                  <div className="space-y-4">
                    {/* Title Input */}
                    <div>
                      <label
                        className="block text-slate-700 mb-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        Document Title
                      </label>
                      <input
                        type="text"
                        value={textTitle}
                        onChange={(e) => setTextTitle(e.target.value)}
                        placeholder="e.g., Return Policy"
                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                        }}
                      />
                    </div>

                    {/* Text Content */}
                    <div>
                      <label
                        className="block text-slate-700 mb-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        Content
                      </label>
                      <textarea
                        value={textContent}
                        onChange={(e) => setTextContent(e.target.value)}
                        placeholder="Paste your text content here..."
                        rows={12}
                        className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors resize-none"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          lineHeight: "1.6",
                        }}
                      />
                      <p
                        className="text-slate-500 mt-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.6875rem",
                        }}
                      >
                        {textContent.length} characters
                      </p>
                    </div>
                  </div>
                )}

                {/* Q&A RULES */}
                {sourceType === "qa" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <p
                        className="text-slate-700"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        Question & Answer Pairs
                      </p>
                      <button
                        onClick={addQAPair}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-cyan-600 hover:bg-cyan-50 rounded-lg transition-colors"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
                        Add Pair
                      </button>
                    </div>

                    <AnimatePresence>
                      {qaPairs.map((pair, index) => (
                        <motion.div
                          key={pair.id}
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="p-4 bg-slate-50 rounded-lg space-y-3 relative group"
                        >
                          {/* Pair Number */}
                          <div className="flex items-center justify-between">
                            <span
                              className="text-slate-500"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.6875rem",
                                fontWeight: 700,
                              }}
                            >
                              PAIR {index + 1}
                            </span>
                            {qaPairs.length > 1 && (
                              <button
                                onClick={() => removeQAPair(pair.id)}
                                className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                              >
                                <Trash2
                                  className="w-3.5 h-3.5"
                                  strokeWidth={2}
                                />
                              </button>
                            )}
                          </div>

                          {/* Question */}
                          <div>
                            <label
                              className="block text-slate-600 mb-1.5"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                              }}
                            >
                              Question
                            </label>
                            <input
                              type="text"
                              value={pair.question}
                              onChange={(e) =>
                                updateQAPair(
                                  pair.id,
                                  "question",
                                  e.target.value
                                )
                              }
                              placeholder="What is your refund policy?"
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors bg-white"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                              }}
                            />
                          </div>

                          {/* Answer */}
                          <div>
                            <label
                              className="block text-slate-600 mb-1.5"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.75rem",
                                fontWeight: 600,
                              }}
                            >
                              Answer
                            </label>
                            <textarea
                              value={pair.answer}
                              onChange={(e) =>
                                updateQAPair(pair.id, "answer", e.target.value)
                              }
                              placeholder="We offer a 30-day money-back guarantee..."
                              rows={3}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100 transition-colors resize-none bg-white"
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "0.875rem",
                                lineHeight: "1.6",
                              }}
                            />
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>

                    {/* Info Box */}
                    <div className="p-4 bg-purple-50 border border-purple-100 rounded-lg">
                      <p
                        className="text-purple-900"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                        }}
                      >
                        Q&A rules force the AI to respond with your exact answer
                        when customers ask matching questions.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                  }}
                >
                  Cancel
                </button>
                <AnimatedActionButton
                  idleText="Add Source"
                  loadingText="Processing..."
                  idleIcon={CheckCircle2}
                  loadingIcon={Loader2}
                  isLoading={isProcessing}
                  disabled={!canSubmit()}
                  onClick={handleSubmit}
                  variant="primary"
                  size="md"
                />
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
