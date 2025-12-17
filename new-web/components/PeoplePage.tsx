"use client";
import { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  Shield,
  UserCog,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  UserX,
  UserCheck2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence, LayoutGroup } from "motion/react";
import { useToast } from "./ToastContext";
import { EditMemberModal } from "./EditMemberModal";
import { AddMemberModal } from "./AddMemberModal";
import { api } from "@/lib/api";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Agent" | "Lite Agent" | "Viewer";
  team: string;
  status: "Active" | "Inactive";
  joinDate: string;
  avatar?: string;
  type: "user" | "invitation";
}

type ActionType = "edit" | "activate" | "deactivate" | "delete" | null;

function RoleBadge({ role }: { role: TeamMember["role"] }) {
  const roleConfig = {
    Admin: {
      bg: "bg-purple-50",
      text: "text-purple-700",
    },
    Agent: {
      bg: "bg-cyan-50",
      text: "text-cyan-700",
    },
    "Lite Agent": {
      bg: "bg-blue-50",
      text: "text-blue-700",
    },
    Viewer: {
      bg: "bg-slate-50",
      text: "text-slate-700",
    },
  };

  const config = roleConfig[role] || roleConfig.Viewer;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md ${config.bg} ${config.text}`}
      style={{
        fontFamily: "Inter, sans-serif",
        fontSize: "0.75rem",
        fontWeight: 600,
      }}
    >
      {role}
    </span>
  );
}

function StatusIndicator({ status }: { status: TeamMember["status"] }) {
  if (status === "Active") {
    return (
      <div className="flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
        <span
          className="text-emerald-600"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          Active
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <div className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0" />
      <span
        className="text-slate-500"
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        Inactive
      </span>
    </div>
  );
}

export function PeoplePage() {
  const toast = useToast();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isRowsMenuOpen, setIsRowsMenuOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [confirmingAction, setConfirmingAction] = useState<{
    memberId: string;
    action: ActionType;
  } | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, invitesRes] = await Promise.all([
        api.users.list(),
        api.invitations.list(),
      ]);

      console.log("usersRes:", usersRes);
      console.log("invitesRes:", invitesRes);

      const users = (
        Array.isArray(usersRes) ? usersRes : (usersRes as any).data || []
      ).map((u: any) => ({
        id: u._id,
        name: `${u.firstName} ${u.lastName}`,
        email: u.email,
        role:
          u.role === "admin"
            ? "Admin"
            : u.role === "agent"
            ? "Agent"
            : "Viewer",
        team: "General",
        status: u.isActive ? "Active" : "Inactive",
        joinDate: new Date(u.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
        type: "user",
      }));

      const invites = (
        Array.isArray(invitesRes) ? invitesRes : (invitesRes as any).data || []
      ).map((i: any) => ({
        id: i._id,
        name: `${i.firstName} ${i.lastName}`,
        email: i.email,
        role:
          i.role === "admin"
            ? "Admin"
            : i.role === "agent"
            ? "Agent"
            : "Viewer",
        team: "Invited",
        status: "Inactive",
        joinDate: new Date(i.createdAt).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
        type: "invitation",
      }));

      setMembers([...users, ...invites]);
    } catch (error: any) {
      console.error("Failed to fetch people:", error);
      if (error?.response?.status === 403) {
        toast.error("You don't have permission to view team members");
      } else {
        toast.error("Failed to load team members");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter members based on search query
  const filteredMembers = members.filter(
    (member) =>
      member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.team.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredMembers.length / rowsPerPage);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const goToFirstPage = () => setCurrentPage(1);
  const goToLastPage = () => setCurrentPage(totalPages);
  const goToPreviousPage = () =>
    setCurrentPage((prev) => Math.max(1, prev - 1));
  const goToNextPage = () =>
    setCurrentPage((prev) => Math.min(totalPages, prev + 1));

  const changeRowsPerPage = (rows: number) => {
    setRowsPerPage(rows);
    setCurrentPage(1);
    setIsRowsMenuOpen(false);
  };

  // Statistics
  const totalMembers = members.length;
  const activeMembers = members.filter((m) => m.status === "Active").length;
  const adminCount = members.filter((m) => m.role === "Admin").length;
  const agentCount = members.filter((m) => m.role === "Agent").length;

  const handleEdit = (member: TeamMember) => {
    setSelectedMember(member);
    setIsEditModalOpen(true);
    setOpenMenuId(null);
  };

  const handleActivate = (memberId: string) => {
    setConfirmingAction({ memberId, action: "activate" });
    setOpenMenuId(null);
  };

  const handleDeactivate = (memberId: string) => {
    setConfirmingAction({ memberId, action: "deactivate" });
    setOpenMenuId(null);
  };

  const handleDelete = (memberId: string) => {
    setConfirmingAction({ memberId, action: "delete" });
    setOpenMenuId(null);
  };

  const confirmAction = async () => {
    if (!confirmingAction) return;

    const { memberId, action } = confirmingAction;
    const member = members.find((m) => m.id === memberId);

    setIsProcessingAction(true);

    try {
      if (action === "delete") {
        if (member?.type === "invitation") {
          await api.invitations.cancel(memberId);
        } else {
          await api.users.remove(memberId);
        }
        toast.success(`${member?.name} has been removed`);
      } else if (action === "activate") {
        await api.users.update(memberId, { isActive: true });
        toast.success(`${member?.name} has been activated`);
      } else if (action === "deactivate") {
        await api.users.update(memberId, { isActive: false });
        toast.success(`${member?.name} has been deactivated`);
      }
      fetchData();
    } catch (error) {
      console.error("Action failed", error);
      toast.error("Failed to update status");
    } finally {
      setConfirmingAction(null);
      setIsProcessingAction(false);
    }
  };

  const cancelAction = () => {
    setConfirmingAction(null);
  };

  const handleAddMember = async (newMemberData: any) => {
    try {
      const parts = newMemberData.name.split(" ");
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || "User";

      await api.invitations.create({
        email: newMemberData.email,
        firstName,
        lastName,
        role:
          newMemberData.role.toLowerCase() === "admin"
            ? "admin"
            : newMemberData.role.toLowerCase() === "agent"
            ? "agent"
            : "customer",
      });

      toast.success(`Invitation sent to ${newMemberData.name}`);
      setIsAddModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Failed to add member", error);
      toast.error("Failed to send invitation");
    }
  };

  const handleUpdateMember = async (updatedMember: TeamMember) => {
    try {
      const parts = updatedMember.name.split(" ");
      const firstName = parts[0];
      const lastName = parts.slice(1).join(" ") || "";

      await api.users.update(updatedMember.id, {
        firstName,
        lastName,
        isActive: updatedMember.status === "Active",
        role:
          updatedMember.role.toLowerCase() === "admin"
            ? "admin"
            : updatedMember.role.toLowerCase() === "agent"
            ? "agent"
            : "customer",
      } as any);

      toast.success("Member updated successfully");
      setIsEditModalOpen(false);
      fetchData();
    } catch (error) {
      console.error("Failed to update member", error);
      toast.error("Failed to update member");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-0">
      {/* Header */}
      <div className="mb-12">
        <h1
          className="text-slate-900 mb-2"
          style={{
            fontFamily: "Poppins, sans-serif",
            fontSize: "2rem",
            fontWeight: 700,
            letterSpacing: "-0.02em",
          }}
        >
          People
        </h1>
        <p
          className="text-slate-600 text-sm"
          style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
        >
          Manage your team members, roles, and permissions
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div
          className="bg-white/50 backdrop-blur-sm rounded-2xl p-6 hover:bg-white transition-all duration-300"
          style={{
            boxShadow:
              "0 1px 3px rgba(15, 32, 53, 0.02), 0 2px 8px rgba(15, 32, 53, 0.04)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs uppercase tracking-wider text-slate-500"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
            >
              Total
            </span>
            <Users className="w-4 h-4 text-slate-600" strokeWidth={2} />
          </div>
          <div
            className="text-slate-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.75rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {loading ? "-" : totalMembers}
          </div>
        </div>

        <div
          className="bg-gradient-to-br from-emerald-500/5 to-green-500/5 backdrop-blur-sm rounded-2xl p-6 hover:from-emerald-500/8 hover:to-green-500/8 transition-all duration-300"
          style={{
            boxShadow:
              "0 1px 3px rgba(16, 185, 129, 0.08), 0 2px 8px rgba(16, 185, 129, 0.06)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs uppercase tracking-wider text-emerald-700"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
            >
              Active
            </span>
            <UserCheck className="w-4 h-4 text-emerald-600" strokeWidth={2} />
          </div>
          <div
            className="text-emerald-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.75rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {loading ? "-" : activeMembers}
          </div>
        </div>

        <div
          className="bg-gradient-to-br from-purple-500/5 to-violet-500/5 backdrop-blur-sm rounded-2xl p-6 hover:from-purple-500/8 hover:to-violet-500/8 transition-all duration-300"
          style={{
            boxShadow:
              "0 1px 3px rgba(139, 92, 246, 0.08), 0 2px 8px rgba(139, 92, 246, 0.06)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs uppercase tracking-wider text-purple-700"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
            >
              Admins
            </span>
            <Shield className="w-4 h-4 text-purple-600" strokeWidth={2} />
          </div>
          <div
            className="text-purple-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.75rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {loading ? "-" : adminCount}
          </div>
        </div>

        <div
          className="bg-gradient-to-br from-cyan-500/5 to-blue-500/5 backdrop-blur-sm rounded-2xl p-6 hover:from-cyan-500/8 hover:to-blue-500/8 transition-all duration-300"
          style={{
            boxShadow:
              "0 1px 3px rgba(6, 182, 212, 0.08), 0 2px 8px rgba(6, 182, 212, 0.06)",
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <span
              className="text-xs uppercase tracking-wider text-cyan-700"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 600 }}
            >
              Agents
            </span>
            <UserCog className="w-4 h-4 text-cyan-600" strokeWidth={2} />
          </div>
          <div
            className="text-cyan-900"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.75rem",
              fontWeight: 700,
              letterSpacing: "-0.02em",
            }}
          >
            {loading ? "-" : agentCount}
          </div>
        </div>
      </div>

      {/* Search and Add Member */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md w-full">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            strokeWidth={2}
          />
          <input
            type="text"
            placeholder="Search members..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
            style={{ fontFamily: "Inter, sans-serif" }}
          />
        </div>

        {/* Add Member Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsAddModalOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 rounded-lg shadow-sm flex items-center gap-2 transition-colors"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 600,
          }}
        >
          <Plus className="w-4 h-4" strokeWidth={2.5} />
          Add Member
        </motion.button>
      </div>

      {/* Members Table */}
      <LayoutGroup>
        <motion.div
          layout
          className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
          style={{ minHeight: "500px" }}
        >
          {/* Desktop Table */}
          <div className="hidden md:flex flex-col flex-1 overflow-hidden">
            <table className="w-full">
              <thead style={{ backgroundColor: "rgba(248, 250, 252, 0.5)" }}>
                <tr className="border-b border-slate-100">
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Name
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Email
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Role
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Team
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Status
                  </th>
                  <th
                    className="text-left px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Join Date
                  </th>
                  <th
                    className="text-right px-6 py-3 text-slate-400 uppercase"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      fontSize: "0.6875rem",
                      fontWeight: 700,
                      letterSpacing: "0.05em",
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
            </table>

            {/* Scrollable Table Body */}
            <div className="flex-1 overflow-y-auto">
              <table className="w-full">
                <tbody>
                  <AnimatePresence initial={false}>
                    {paginatedMembers.map((member) => (
                      <motion.tr
                        key={member.id}
                        layout
                        initial={{ opacity: 0, x: -20 }}
                        animate={{
                          opacity: 1,
                          x: 0,
                          transition: {
                            duration: 0.2,
                            ease: "easeOut",
                          },
                        }}
                        exit={{
                          opacity: 0,
                          x: 20,
                          transition: {
                            duration: 0.15,
                            ease: "easeIn",
                          },
                        }}
                        className="border-b border-slate-50 hover:bg-slate-50/80 transition-colors group"
                      >
                        <td className="px-6 py-3">
                          <p
                            className="text-slate-900"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.875rem",
                              fontWeight: 600,
                            }}
                          >
                            {member.name}
                          </p>
                        </td>
                        <td className="px-6 py-3">
                          <p
                            className="text-slate-600"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.875rem",
                            }}
                          >
                            {member.email}
                          </p>
                        </td>
                        <td className="px-6 py-3">
                          <RoleBadge role={member.role} />
                        </td>
                        <td className="px-6 py-3">
                          <p
                            className="text-slate-600"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.875rem",
                            }}
                          >
                            {member.team}
                          </p>
                        </td>
                        <td className="px-6 py-3">
                          <StatusIndicator status={member.status} />
                        </td>
                        <td className="px-6 py-3">
                          <span
                            className="text-slate-400"
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.6875rem",
                            }}
                          >
                            {member.joinDate}
                          </span>
                        </td>
                        <td className="px-6 py-3">
                          <div className="flex items-center justify-end gap-2 w-[160px] h-9">
                            <AnimatePresence mode="wait">
                              {confirmingAction?.memberId === member.id ? (
                                // CONFIRMATION STATE
                                <motion.div
                                  key="confirm"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.15 }}
                                  className="flex items-center gap-2 h-full w-full justify-end"
                                >
                                  <button
                                    onClick={cancelAction}
                                    disabled={isProcessingAction}
                                    className="px-3 h-8 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors flex items-center justify-center shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    style={{
                                      fontFamily: "Inter, sans-serif",
                                      fontSize: "0.75rem",
                                      fontWeight: 500,
                                    }}
                                  >
                                    Cancel
                                  </button>
                                  <motion.button
                                    onClick={confirmAction}
                                    disabled={isProcessingAction}
                                    layout
                                    transition={{
                                      layout: {
                                        duration: 0.3,
                                        type: "spring",
                                        stiffness: 300,
                                        damping: 30,
                                      },
                                    }}
                                    whileTap={
                                      isProcessingAction ? {} : { scale: 0.95 }
                                    }
                                    className="px-3 h-8 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 rounded-lg transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                                    style={{
                                      fontFamily: "Inter, sans-serif",
                                      fontSize: "0.75rem",
                                      fontWeight: 700,
                                    }}
                                  >
                                    <AnimatePresence
                                      mode="popLayout"
                                      initial={false}
                                    >
                                      <motion.span
                                        key={
                                          isProcessingAction
                                            ? "processing"
                                            : "action"
                                        }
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
                                        className="flex items-center gap-1.5"
                                      >
                                        {isProcessingAction ? (
                                          <>
                                            <Loader2
                                              className="w-3 h-3 animate-spin"
                                              strokeWidth={2.5}
                                            />
                                            {confirmingAction.action ===
                                              "delete" && "Deleting..."}
                                            {confirmingAction.action ===
                                              "activate" && "Activating..."}
                                            {confirmingAction.action ===
                                              "deactivate" && "Deactivating..."}
                                          </>
                                        ) : (
                                          <>
                                            {confirmingAction.action ===
                                              "delete" && "Delete"}
                                            {confirmingAction.action ===
                                              "activate" && "Activate"}
                                            {confirmingAction.action ===
                                              "deactivate" && "Deactivate"}
                                          </>
                                        )}
                                      </motion.span>
                                    </AnimatePresence>
                                  </motion.button>
                                </motion.div>
                              ) : (
                                // DEFAULT STATE - Three dot menu
                                <motion.div
                                  key="default"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.15 }}
                                  className="flex items-center justify-end h-full relative w-full"
                                >
                                  <button
                                    onClick={() =>
                                      setOpenMenuId(
                                        openMenuId === member.id
                                          ? null
                                          : member.id
                                      )
                                    }
                                    className="p-2 h-8 w-8 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                  >
                                    <MoreHorizontal
                                      className="w-4 h-4"
                                      strokeWidth={2}
                                    />
                                  </button>

                                  {/* Dropdown Menu */}
                                  <AnimatePresence>
                                    {openMenuId === member.id && (
                                      <>
                                        {/* Backdrop */}
                                        <div
                                          className="fixed inset-0 z-40"
                                          onClick={() => setOpenMenuId(null)}
                                        />

                                        {/* Menu */}
                                        <motion.div
                                          initial={{ opacity: 0, scale: 0.95 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          exit={{ opacity: 0, scale: 0.95 }}
                                          transition={{ duration: 0.1 }}
                                          className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden z-50 py-1"
                                        >
                                          <button
                                            onClick={() => handleEdit(member)}
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 transition-colors"
                                          >
                                            <Edit
                                              className="w-4 h-4 text-slate-400"
                                              strokeWidth={2}
                                            />
                                            <span
                                              style={{
                                                fontFamily: "Inter, sans-serif",
                                                fontSize: "0.875rem",
                                                fontWeight: 500,
                                              }}
                                            >
                                              Edit Member
                                            </span>
                                          </button>

                                          {member.status === "Inactive" ? (
                                            <button
                                              onClick={() =>
                                                handleActivate(member.id)
                                              }
                                              className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 transition-colors"
                                            >
                                              <UserCheck2
                                                className="w-4 h-4 text-emerald-500"
                                                strokeWidth={2}
                                              />
                                              <span
                                                style={{
                                                  fontFamily:
                                                    "Inter, sans-serif",
                                                  fontSize: "0.875rem",
                                                  fontWeight: 500,
                                                }}
                                              >
                                                Activate
                                              </span>
                                            </button>
                                          ) : (
                                            <button
                                              onClick={() =>
                                                handleDeactivate(member.id)
                                              }
                                              className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 transition-colors"
                                            >
                                              <UserX
                                                className="w-4 h-4 text-amber-500"
                                                strokeWidth={2}
                                              />
                                              <span
                                                style={{
                                                  fontFamily:
                                                    "Inter, sans-serif",
                                                  fontSize: "0.875rem",
                                                  fontWeight: 500,
                                                }}
                                              >
                                                Deactivate
                                              </span>
                                            </button>
                                          )}

                                          <div className="my-1 border-t border-slate-100" />

                                          <button
                                            onClick={() =>
                                              handleDelete(member.id)
                                            }
                                            className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors"
                                          >
                                            <Trash2
                                              className="w-4 h-4"
                                              strokeWidth={2}
                                            />
                                            <span
                                              style={{
                                                fontFamily: "Inter, sans-serif",
                                                fontSize: "0.875rem",
                                                fontWeight: 500,
                                              }}
                                            >
                                              Delete Member
                                            </span>
                                          </button>
                                        </motion.div>
                                      </>
                                    )}
                                  </AnimatePresence>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden flex-1 overflow-y-auto">
            <AnimatePresence mode="popLayout">
              {paginatedMembers.map((member) => (
                <motion.div
                  key={member.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p
                        className="text-slate-900 mb-1"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.875rem",
                          fontWeight: 600,
                        }}
                      >
                        {member.name}
                      </p>
                      <p
                        className="text-slate-600 mb-2"
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontSize: "0.75rem",
                        }}
                      >
                        {member.email}
                      </p>
                      <RoleBadge role={member.role} />
                    </div>
                    <button
                      onClick={() =>
                        setOpenMenuId(
                          openMenuId === member.id ? null : member.id
                        )
                      }
                      className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <MoreHorizontal className="w-4 h-4" strokeWidth={2} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4">
                      <span
                        className="text-slate-500"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        {member.team}
                      </span>
                      <StatusIndicator status={member.status} />
                    </div>
                    <span
                      className="text-slate-400"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {member.joinDate}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Pagination Footer */}
          <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
            {/* Rows per page */}
            <div className="flex items-center gap-2">
              <span
                className="text-slate-500 text-xs hidden sm:inline"
                style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
              >
                Rows per page:
              </span>
              <div className="relative">
                <button
                  onClick={() => setIsRowsMenuOpen(!isRowsMenuOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: "0.875rem",
                    fontWeight: 600,
                  }}
                >
                  <span>{rowsPerPage}</span>
                  <ChevronDown className="w-4 h-4" strokeWidth={2} />
                </button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {isRowsMenuOpen && (
                    <>
                      {/* Backdrop */}
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsRowsMenuOpen(false)}
                      />

                      {/* Dropdown */}
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="absolute bottom-full right-0 mb-2 w-20 bg-white rounded-lg shadow-xl border border-slate-100 overflow-hidden z-50 p-1"
                      >
                        {[10, 25, 50].map((rows) => (
                          <button
                            key={rows}
                            onClick={() => changeRowsPerPage(rows)}
                            className={`w-full px-3 py-2 text-center hover:bg-slate-50 rounded-md cursor-pointer transition-colors ${
                              rowsPerPage === rows ? "bg-slate-50" : ""
                            }`}
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontSize: "0.875rem",
                              fontWeight: rowsPerPage === rows ? 700 : 600,
                              color:
                                rowsPerPage === rows ? "#0F172A" : "#475569",
                            }}
                          >
                            {rows}
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Page Navigation */}
            <div className="flex items-center gap-1">
              <button
                onClick={goToFirstPage}
                disabled={currentPage === 1}
                className="p-1.5 w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                title="First page"
              >
                <ChevronsLeft className="w-4 h-4" strokeWidth={2} />
              </button>
              <button
                onClick={goToPreviousPage}
                disabled={currentPage === 1}
                className="p-1.5 w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} />
              </button>
              <span
                className="mx-4 text-slate-500 tabular-nums"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                }}
              >
                Page{" "}
                <span className="text-slate-900" style={{ fontWeight: 700 }}>
                  {currentPage}
                </span>{" "}
                of{" "}
                <span className="text-slate-900" style={{ fontWeight: 700 }}>
                  {totalPages}
                </span>
              </span>
              <button
                onClick={goToNextPage}
                disabled={currentPage === totalPages}
                className="p-1.5 w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </button>
              <button
                onClick={goToLastPage}
                disabled={currentPage === totalPages}
                className="p-1.5 w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                title="Last page"
              >
                <ChevronsRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          </div>
        </motion.div>
      </LayoutGroup>

      {/* Modals */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddMember}
      />

      <EditMemberModal
        isOpen={isEditModalOpen}
        member={selectedMember}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedMember(null);
        }}
        onSave={handleUpdateMember}
      />
    </div>
  );
}
