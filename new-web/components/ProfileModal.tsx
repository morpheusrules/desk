import { useState, useEffect } from "react";
import { X, Camera, Check, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  onSave: (data: any) => Promise<void>;
}

export function ProfileModal({
  isOpen,
  onClose,
  user,
  onSave,
}: ProfileModalProps) {
  const toast = useToast();
  const [isSaving, setIsSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    location: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        company: user.company || "",
        jobTitle: user.jobTitle || "",
        location: user.location || "",
      });
    }
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(formData);
      toast.success("Profile updated successfully");
      onClose();
    } catch (error) {
      console.error("Failed to save profile", error);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = () => {
    toast.info("Avatar upload feature coming soon");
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
              className="bg-white w-[600px] max-h-[90vh] rounded-xl shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between rounded-t-xl bg-white">
                <h2
                  className="text-sm font-bold text-slate-800"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Profile & General
                </h2>
                <button
                  onClick={onClose}
                  className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              {/* Avatar Section */}
              <div className="px-6 py-4 border-b border-slate-50">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                      <span
                        className="text-white"
                        style={{
                          fontFamily: "Poppins, sans-serif",
                          fontSize: "1.25rem",
                          fontWeight: 700,
                        }}
                      >
                        {formData.firstName?.[0]}
                        {formData.lastName?.[0]}
                      </span>
                    </div>
                    <button
                      onClick={handleAvatarUpload}
                      className="absolute bottom-0 right-0 p-1 bg-white rounded-full shadow-lg hover:shadow-xl transition-all border border-slate-100"
                    >
                      <Camera
                        className="w-3 h-3 text-slate-600"
                        strokeWidth={2}
                      />
                    </button>
                  </div>
                  <div className="flex-1">
                    <p
                      className="text-sm text-slate-900 mb-0.5"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Profile Photo
                    </p>
                    <button
                      onClick={handleAvatarUpload}
                      className="text-xs text-cyan-600 hover:text-cyan-700 transition-colors"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      Upload new photo
                    </button>
                  </div>
                </div>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto">
                {/* First Name */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    placeholder="Enter first name"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {/* Last Name */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    placeholder="Enter last name"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {/* Email */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="Enter email address"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {/* Phone */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Phone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="Enter phone number"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {/* Company */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Company
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) =>
                      setFormData({ ...formData, company: e.target.value })
                    }
                    placeholder="Enter company name"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {/* Job Title */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={formData.jobTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, jobTitle: e.target.value })
                    }
                    placeholder="Enter job title"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
                </div>

                {/* Location */}
                <div className="px-6 py-3 border-b border-slate-50 flex items-center gap-3">
                  <label
                    className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Location
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder="Enter location"
                    className="outline-none text-sm text-slate-800 placeholder:text-slate-400 w-full bg-transparent"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  />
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
                          Save Changes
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
