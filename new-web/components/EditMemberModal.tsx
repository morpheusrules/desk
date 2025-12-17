import { useState, useEffect, useRef } from "react";
import { X, Save, ChevronDown, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Agent" | "Lite Agent" | "Viewer";
  team: string;
  status: "Active" | "Inactive";
  joinDate: string;
}

interface EditMemberModalProps {
  isOpen: boolean;
  member: TeamMember | null;
  onClose: () => void;
  onSave: (member: TeamMember) => void;
}

export function EditMemberModal({
  isOpen,
  member,
  onClose,
  onSave,
}: EditMemberModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamMember["role"]>("Agent");
  const [team, setTeam] = useState("Support");
  const [status, setStatus] = useState<TeamMember["status"]>("Active");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});

  const roleRef = useRef<HTMLDivElement>(null);
  const teamRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const roles: TeamMember["role"][] = [
    "Admin",
    "Agent",
    "Lite Agent",
    "Viewer",
  ];
  const teams = ["Support", "Technical", "Management", "Sales"];
  const statuses: TeamMember["status"][] = ["Active", "Inactive"];

  // Validation functions
  const validateName = (value: string): string | undefined => {
    if (!value.trim()) {
      return "Full name is required";
    }
    if (value.trim().length < 2) {
      return "Name must be at least 2 characters";
    }
    return undefined;
  };

  const validateEmail = (value: string): string | undefined => {
    if (!value.trim()) {
      return "Email is required";
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return "Please enter a valid email address";
    }
    return undefined;
  };

  const validateForm = (): boolean => {
    const nameError = validateName(name);
    const emailError = validateEmail(email);

    setErrors({
      name: nameError,
      email: emailError,
    });

    return !nameError && !emailError;
  };

  // Update form when member changes
  useEffect(() => {
    if (member) {
      setName(member.name);
      setEmail(member.email);
      setRole(member.role);
      setTeam(member.team);
      setStatus(member.status);
      setErrors({});
    }
  }, [member]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (
        roleRef.current &&
        !roleRef.current.contains(target) &&
        teamRef.current &&
        !teamRef.current.contains(target) &&
        statusRef.current &&
        !statusRef.current.contains(target)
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!member) return;

    const updatedMember: TeamMember = {
      ...member,
      name,
      email,
      role,
      team,
      status,
    };

    if (!validateForm()) return;

    setIsSaving(true);

    // Simulate save operation with smooth animation
    setTimeout(() => {
      onSave(updatedMember);
      setIsSaving(false);
    }, 1200);
  };

  const handleCancel = () => {
    onClose();
  };

  if (!member) return null;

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
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white w-full max-w-md max-h-[90vh] rounded-xl shadow-2xl flex flex-col relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-slate-50 flex items-center justify-between rounded-t-xl bg-white shrink-0">
                <h2
                  className="text-sm font-bold text-slate-800"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Edit Team Member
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
              <div className="flex-1 overflow-y-auto overflow-x-hidden">
                {/* Full Name */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Full Name
                    </label>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }));
                          }
                        }}
                        placeholder="Enter full name"
                        className={`outline-none text-sm placeholder:text-slate-400 w-full bg-transparent ${
                          errors.name ? "text-red-600" : "text-slate-800"
                        }`}
                        style={{ fontFamily: "Inter, sans-serif" }}
                      />
                      <AnimatePresence>
                        {errors.name && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-xs text-red-500 mt-1"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            {errors.name}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Email Address */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Email
                    </label>
                    <div className="flex-1">
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({
                              ...prev,
                              email: undefined,
                            }));
                          }
                        }}
                        placeholder="name@company.com"
                        className={`outline-none text-sm placeholder:text-slate-400 w-full bg-transparent ${
                          errors.email ? "text-red-600" : "text-slate-800"
                        }`}
                        style={{ fontFamily: "Inter, sans-serif" }}
                      />
                      <AnimatePresence>
                        {errors.email && (
                          <motion.p
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="text-xs text-red-500 mt-1"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            {errors.email}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Role */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-start gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0 pt-2.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Role
                    </label>
                    <div className="flex-1 relative" ref={roleRef}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown(
                            openDropdown === "role" ? null : "role"
                          )
                        }
                        className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                      >
                        <span
                          className="text-sm font-medium text-slate-800"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          {role}
                        </span>
                        <ChevronDown
                          size={14}
                          strokeWidth={2}
                          className="text-slate-400"
                        />
                      </button>
                      <AnimatePresence>
                        {openDropdown === "role" && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 25,
                            }}
                            className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1"
                          >
                            {roles.map((r) => (
                              <button
                                key={r}
                                onClick={() => {
                                  setRole(r);
                                  setOpenDropdown(null);
                                }}
                                className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                {r}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Team */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-start gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0 pt-2.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Team
                    </label>
                    <div className="flex-1 relative" ref={teamRef}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown(
                            openDropdown === "team" ? null : "team"
                          )
                        }
                        className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                      >
                        <span
                          className="text-sm font-medium text-slate-800"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          {team}
                        </span>
                        <ChevronDown
                          size={14}
                          strokeWidth={2}
                          className="text-slate-400"
                        />
                      </button>
                      <AnimatePresence>
                        {openDropdown === "team" && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 25,
                            }}
                            className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1"
                          >
                            {teams.map((t) => (
                              <button
                                key={t}
                                onClick={() => {
                                  setTeam(t);
                                  setOpenDropdown(null);
                                }}
                                className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                {t}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Status */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-start gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0 pt-2.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Status
                    </label>
                    <div className="flex-1 relative" ref={statusRef}>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown(
                            openDropdown === "status" ? null : "status"
                          )
                        }
                        className="w-full px-3 py-2.5 bg-slate-50 border border-transparent rounded-lg text-left hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all flex items-center justify-between"
                      >
                        <span
                          className="text-sm font-medium text-slate-800"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          {status}
                        </span>
                        <ChevronDown
                          size={14}
                          strokeWidth={2}
                          className="text-slate-400"
                        />
                      </button>
                      <AnimatePresence>
                        {openDropdown === "status" && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            transition={{
                              type: "spring",
                              stiffness: 400,
                              damping: 25,
                            }}
                            className="absolute top-full mt-1 left-0 right-0 bg-white border border-slate-200 rounded-lg shadow-lg z-[100] py-1"
                          >
                            {statuses.map((s) => (
                              <button
                                key={s}
                                onClick={() => {
                                  setStatus(s);
                                  setOpenDropdown(null);
                                }}
                                className="w-full px-3 py-2 text-sm text-left hover:bg-slate-50 transition-colors text-slate-800"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                {s}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>

                {/* Join Date */}
                <div className="px-6 py-3 border-b border-slate-50">
                  <div className="flex items-center gap-3">
                    <label
                      className="text-xs font-semibold text-slate-400 w-24 shrink-0"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Join Date
                    </label>
                    <input
                      type="text"
                      value={member.joinDate}
                      disabled
                      className="outline-none text-sm text-slate-500 w-full bg-transparent cursor-not-allowed"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    />
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end gap-2 rounded-b-xl shrink-0">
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
                  onClick={handleCancel}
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
                  onClick={handleSubmit}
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
                            className="w-3.5 h-3.5 animate-spin"
                            strokeWidth={2}
                          />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" strokeWidth={2} />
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
