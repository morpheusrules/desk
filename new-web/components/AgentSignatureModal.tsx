import { useState, useRef, useEffect } from "react";
import {
  X,
  Mail,
  Save,
  Upload,
  Trash2,
  Image as ImageIcon,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";
import { Resizable } from "re-resizable";

interface SignatureImage {
  id: string;
  src: string;
  width: number;
  height: number;
}

interface AgentSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  user?: any;
  onSave?: (data: any) => Promise<any>;
}

export function AgentSignatureModal({
  isOpen,
  onClose,
  user,
  onSave,
}: AgentSignatureModalProps) {
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // State for signatures
  const [emailSignature, setEmailSignature] = useState(
    "Best regards,\nJohn Doe\nSupport Agent\nMorpheus Desk"
  );
  const [signatureImages, setSignatureImages] = useState<SignatureImage[]>([]);
  const [useChatSignature, setUseChatSignature] = useState(false);

  useEffect(() => {
    if (user?.signature) {
      // Assuming backend stores simplified structure, map it
      setEmailSignature(user.signature.text || "");
      if (user.signature.imageUrl) {
        setSignatureImages([
          {
            id: "1",
            src: user.signature.imageUrl,
            width: 200, // Default width if not stored
            height: 100,
          },
        ]);
      }
    }
  }, [user]);

  // Handle paste event for images
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          e.preventDefault();
          const blob = items[i].getAsFile();
          if (blob) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const img = new Image();
              img.onload = () => {
                const newImage: SignatureImage = {
                  id: Date.now().toString(),
                  src: event.target?.result as string,
                  width: Math.min(img.width, 200),
                  height: Math.min(img.height, 100),
                };
                setSignatureImages((prev) => [...prev, newImage]);
                toast.success("Image pasted successfully");
              };
              img.src = event.target?.result as string;
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    };

    if (isOpen && textareaRef.current) {
      textareaRef.current.addEventListener("paste", handlePaste);
    }

    return () => {
      if (textareaRef.current) {
        textareaRef.current.removeEventListener("paste", handlePaste);
      }
    };
  }, [isOpen, toast]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const newImage: SignatureImage = {
          id: Date.now().toString(),
          src: event.target?.result as string,
          width: Math.min(img.width, 200),
          height: Math.min(img.height, 100),
        };
        setSignatureImages((prev) => [...prev, newImage]);
        toast.success("Image uploaded successfully");
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const updateImageDimensions = (id: string, width: number, height: number) => {
    setSignatureImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, width, height } : img))
    );
  };

  const removeImage = (id: string) => {
    setSignatureImages((prev) => prev.filter((img) => img.id !== id));
    toast.info("Image removed");
  };

  const handleSave = async () => {
    if (!onSave) return;
    try {
      // For now, take the first image as the signature image URL (base64)
      // Ideally we would upload to S3/Cloud storage first
      const imageUrl = signatureImages.length > 0 ? signatureImages[0].src : "";

      await onSave({
        signature: {
          text: emailSignature,
          imageUrl: imageUrl,
          enabled: true,
        },
      });
      toast.success("Signatures saved successfully");
      onClose();
    } catch (error) {
      toast.error("Failed to save signatures");
    }
  };

  const handleReset = () => {
    setEmailSignature("Best regards,\nJohn Doe\nSupport Agent\nMorpheus Desk");
    setSignatureImages([]);
    toast.info("Signatures reset to default");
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
                  Agent Signature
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
                {/* Email Signature Section */}
                <div className="px-6 py-4 border-b border-slate-50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Mail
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
                          Email Signature
                        </p>
                        <p
                          className="text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          Appears at the end of all your email responses
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <textarea
                      value={emailSignature}
                      onChange={(e) => setEmailSignature(e.target.value)}
                      placeholder="Enter your email signature..."
                      rows={6}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all resize-none"
                      style={{ fontFamily: "Inter, sans-serif" }}
                      ref={textareaRef}
                    />
                    <div
                      className="absolute bottom-2 right-2 text-xs text-slate-400"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {emailSignature.length} characters
                    </div>
                  </div>

                  {/* Preview */}
                  {emailSignature && (
                    <div className="mt-4 p-4 bg-gradient-to-br from-slate-50 to-slate-100/50 rounded-lg border border-slate-200">
                      <p
                        className="text-xs text-slate-600 mb-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontWeight: 600,
                        }}
                      >
                        Preview:
                      </p>
                      <div
                        className="text-sm text-slate-700 whitespace-pre-wrap"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        {emailSignature}
                      </div>
                      {signatureImages.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-200">
                          {signatureImages.map((img) => (
                            <img
                              key={img.id}
                              src={img.src}
                              alt="Signature"
                              style={{
                                width: `${img.width}px`,
                                height: `${img.height}px`,
                              }}
                              className="mt-2"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Signature Images Header */}
                <div className="px-6 py-3 border-b border-slate-50 bg-slate-50/30">
                  <div className="flex items-center justify-between">
                    <h3
                      className="text-xs font-semibold text-slate-600"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      SIGNATURE IMAGES
                    </h3>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs rounded-lg transition-colors"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      <Upload className="w-3.5 h-3.5" strokeWidth={2} />
                      Upload Image
                    </motion.button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Images List or Empty State */}
                {signatureImages.length > 0 ? (
                  signatureImages.map((img) => (
                    <div
                      key={img.id}
                      className="px-6 py-4 border-b border-slate-50"
                    >
                      {/* Image Preview Section */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between mb-3">
                          <p
                            className="text-xs text-slate-600"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            Drag edges to resize
                          </p>
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => removeImage(img.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            aria-label="Remove image"
                          >
                            <Trash2 className="w-4 h-4" strokeWidth={2} />
                          </motion.button>
                        </div>

                        {/* Scrollable container for large images */}
                        <div className="overflow-auto max-h-[300px] bg-white rounded border border-slate-200 p-4">
                          <Resizable
                            size={{ width: img.width, height: img.height }}
                            onResizeStop={(e, direction, ref, d) => {
                              updateImageDimensions(
                                img.id,
                                img.width + d.width,
                                img.height + d.height
                              );
                            }}
                            minWidth={10}
                            minHeight={10}
                            maxWidth={600}
                            maxHeight={400}
                            lockAspectRatio={false}
                            className="group mx-auto"
                            style={{ position: "relative" }}
                            handleStyles={{
                              right: {
                                right: -10,
                                top: 0,
                                width: 20,
                                height: "100%",
                                cursor: "ew-resize",
                                zIndex: 10,
                                backgroundColor: "rgba(6, 182, 212, 0.1)",
                                borderRadius: "0 4px 4px 0",
                                transition: "background-color 0.2s",
                              },
                              bottom: {
                                bottom: -10,
                                left: 0,
                                height: 20,
                                width: "100%",
                                cursor: "ns-resize",
                                zIndex: 10,
                                backgroundColor: "rgba(6, 182, 212, 0.1)",
                                borderRadius: "0 0 4px 4px",
                                transition: "background-color 0.2s",
                              },
                              bottomRight: {
                                right: -10,
                                bottom: -10,
                                width: 24,
                                height: 24,
                                cursor: "nwse-resize",
                                zIndex: 20,
                                backgroundColor: "rgba(6, 182, 212, 0.3)",
                                borderRadius: "50%",
                                transition: "background-color 0.2s",
                                border: "2px solid white",
                                boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                              },
                            }}
                            handleClasses={{
                              right: "hover:!bg-cyan-500/40",
                              bottom: "hover:!bg-cyan-500/40",
                              bottomRight: "hover:!bg-cyan-500",
                            }}
                            enable={{
                              top: false,
                              right: true,
                              bottom: true,
                              left: false,
                              topRight: false,
                              bottomRight: true,
                              bottomLeft: false,
                              topLeft: false,
                            }}
                          >
                            <div className="relative bg-white rounded border-2 border-slate-300 group-hover:border-cyan-400 transition-colors p-1 shadow-sm">
                              <img
                                src={img.src}
                                alt="Signature"
                                className="w-full h-full object-contain pointer-events-none select-none"
                                style={{ display: "block" }}
                              />
                            </div>
                          </Resizable>
                        </div>
                      </div>

                      {/* Dimension Controls */}
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <label
                            className="text-xs text-slate-600 mb-1.5 block"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 500,
                            }}
                          >
                            Width (px)
                          </label>
                          <input
                            type="number"
                            value={img.width}
                            onChange={(e) =>
                              updateImageDimensions(
                                img.id,
                                parseInt(e.target.value) || 10,
                                img.height
                              )
                            }
                            min="10"
                            max="600"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          />
                        </div>
                        <div className="flex-1">
                          <label
                            className="text-xs text-slate-600 mb-1.5 block"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 500,
                            }}
                          >
                            Height (px)
                          </label>
                          <input
                            type="number"
                            value={img.height}
                            onChange={(e) =>
                              updateImageDimensions(
                                img.id,
                                img.width,
                                parseInt(e.target.value) || 10
                              )
                            }
                            min="10"
                            max="400"
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          />
                        </div>
                      </div>
                      <div
                        className="mt-2 text-xs text-slate-500"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        Current size:{" "}
                        <span className="font-semibold text-slate-700">
                          {img.width} × {img.height} pixels
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-6 py-8 flex flex-col items-center justify-center">
                    <ImageIcon
                      className="w-8 h-8 text-slate-400 mb-2"
                      strokeWidth={1.5}
                    />
                    <p
                      className="text-xs text-slate-500 mb-1"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      No images added yet
                    </p>
                    <p
                      className="text-xs text-slate-400"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Click upload or paste an image (Ctrl/Cmd + V)
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between rounded-b-xl">
                <button
                  onClick={handleReset}
                  className="text-xs text-slate-600 hover:text-slate-800 font-semibold transition-colors"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Reset to Default
                </button>
                <div className="flex items-center gap-2">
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
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    <Save className="w-3.5 h-3.5" strokeWidth={2} />
                    Save Changes
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
