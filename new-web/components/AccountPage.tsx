"use client";
import { useState, useEffect } from "react";
import {
  User,
  Shield,
  CreditCard,
  Bell,
  Globe,
  Mail,
  CheckCircle,
  ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";
import { ProfileModal } from "./ProfileModal";
import { SecurityModal } from "./SecurityModal";
import { BillingModal } from "./BillingModal";
import { NotificationsModal } from "./NotificationsModal";
import { RegionalModal } from "./RegionalModal";
import { AgentSignatureModal } from "./AgentSignatureModal";
import { api } from "@/lib/api";
import { useToast } from "./ToastContext";

type ModalType =
  | "profile"
  | "security"
  | "billing"
  | "notifications"
  | "regional"
  | "signature"
  | null;

export function AccountPage() {
  const toast = useToast();
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [organization, setOrganization] = useState<any>(null);

  // Account data derived from state
  const accountStatus = userProfile?.isActive ? "Active" : "Inactive";
  const subscriptionPlan = organization?.plan || "Starter";
  // Mock security score for now
  const securityScore = 92;

  const fetchUserProfile = async () => {
    try {
      const user = await api.users.me();
      setUserProfile(user);
      if ((user as any).organizationId) {
        try {
          const org = await api.organizations.get((user as any).organizationId);
          setOrganization(org);
        } catch (orgError) {
          console.error("Failed to fetch organization", orgError);
        }
      }
    } catch (error) {
      console.error("Failed to fetch user profile", error);
      toast.error("Failed to load user profile");
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const handleUpdateUser = async (updatedData: any) => {
    const userId = userProfile?._id || userProfile?.id;
    if (!userId) return;
    try {
      const result = await api.users.update(userId, updatedData);
      setUserProfile((prev: any) => ({ ...prev, ...(result as any) }));
    } catch (error) {
      console.error("Update failed", error);
      throw error;
    }
  };

  const handleUpdateOrganization = async (updatedData: any) => {
    const orgId = organization?._id || organization?.id;
    if (!orgId) return;
    try {
      const result = await api.organizations.update(orgId, updatedData);
      setOrganization((prev: any) => ({ ...prev, ...(result as any) }));
    } catch (error) {
      console.error("Org update failed", error);
      throw error;
    }
  };

  const settingsSections = [
    {
      id: "profile" as const,
      title: "Profile & General",
      description: "Personal information and account details",
      icon: User,
    },
    {
      id: "security" as const,
      title: "Security & Authentication",
      description: "Password, 2FA, and active sessions",
      icon: Shield,
    },
    {
      id: "billing" as const,
      title: "Billing & Subscription",
      description: "Manage plan and payment methods",
      icon: CreditCard,
    },
    {
      id: "notifications" as const,
      title: "Notifications",
      description: "Email alerts and preferences",
      icon: Bell,
    },
    {
      id: "regional" as const,
      title: "Regional Preferences",
      description: "Language, timezone, and formats",
      icon: Globe,
    },
    {
      id: "signature" as const,
      title: "Agent Signature",
      description: "Email and chat signature settings",
      icon: Mail,
    },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-0">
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
          Account
        </h1>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                userProfile?.isActive ? "bg-emerald-500" : "bg-slate-300"
              }`}
            />
            <span
              className="text-slate-600 text-sm"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
            >
              {accountStatus}
            </span>
          </div>
          <div className="w-1 h-1 rounded-full bg-slate-300" />
          <span
            className="text-slate-600 text-sm"
            style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
          >
            {subscriptionPlan}
          </span>
        </div>
      </div>

      {/* Status Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        {/* Account Status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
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
              Status
            </span>
            <CheckCircle
              className={`w-4 h-4 ${
                userProfile?.isActive ? "text-emerald-500" : "text-slate-400"
              }`}
              strokeWidth={2}
            />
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
            {accountStatus}
          </div>
        </motion.div>

        {/* Subscription Plan */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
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
              Plan
            </span>
            <CreditCard className="w-4 h-4 text-cyan-600" strokeWidth={2} />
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
            {subscriptionPlan}
          </div>
        </motion.div>

        {/* Security Score */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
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
              Security
            </span>
            <Shield className="w-4 h-4 text-slate-600" strokeWidth={2} />
          </div>
          <div className="flex items-baseline gap-1 mb-3">
            <span
              className="text-slate-900"
              style={{
                fontFamily: "Poppins, sans-serif",
                fontSize: "1.75rem",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              {securityScore}
            </span>
            <span
              className="text-slate-500 text-sm"
              style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
            >
              / 100
            </span>
          </div>
          <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${securityScore}%` }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full"
            />
          </div>
        </motion.div>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {settingsSections.map((section, index) => {
          const Icon = section.icon;

          return (
            <motion.button
              key={section.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              onClick={() => setActiveModal(section.id)}
              className="group bg-white/50 backdrop-blur-sm rounded-2xl p-6 text-left hover:bg-white transition-all duration-300 h-[100px] md:h-auto"
              style={{
                boxShadow:
                  "0 1px 3px rgba(15, 32, 53, 0.02), 0 2px 8px rgba(15, 32, 53, 0.04)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="bg-slate-50 rounded-xl p-3 flex-shrink-0 group-hover:bg-slate-100 transition-colors duration-300">
                    <Icon className="w-5 h-5 text-slate-600" strokeWidth={2} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3
                      className="text-slate-900 mb-1"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "0.9375rem",
                        fontWeight: 600,
                      }}
                    >
                      {section.title}
                    </h3>
                    <p
                      className="text-slate-500 text-sm leading-relaxed truncate"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {section.description}
                    </p>
                  </div>
                </div>

                <ChevronRight
                  className="w-4 h-4 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all duration-300 flex-shrink-0 mt-1"
                  strokeWidth={2}
                />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Modals */}
      <ProfileModal
        isOpen={activeModal === "profile"}
        onClose={() => setActiveModal(null)}
        user={userProfile}
        onSave={handleUpdateUser}
      />
      <SecurityModal
        isOpen={activeModal === "security"}
        onClose={() => setActiveModal(null)}
        user={userProfile}
        onSave={handleUpdateUser}
      />
      <BillingModal
        isOpen={activeModal === "billing"}
        onClose={() => setActiveModal(null)}
        organization={organization}
        onSave={handleUpdateOrganization}
      />
      <NotificationsModal
        isOpen={activeModal === "notifications"}
        onClose={() => setActiveModal(null)}
        user={userProfile}
        onSave={handleUpdateUser}
      />
      <RegionalModal
        isOpen={activeModal === "regional"}
        onClose={() => setActiveModal(null)}
        user={userProfile}
        onSave={handleUpdateUser}
      />
      <AgentSignatureModal
        isOpen={activeModal === "signature"}
        onClose={() => setActiveModal(null)}
        user={userProfile}
        onSave={handleUpdateUser}
      />
    </div>
  );
}
