import { useState, useEffect } from "react";
import {
  X,
  CreditCard,
  Calendar,
  Download,
  CheckCircle,
  Crown,
  ArrowLeft,
  Check,
  Shield,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "./ToastContext";
import { api } from "@/lib/api";

interface BillingModalProps {
  isOpen: boolean;
  onClose: () => void;
  organization?: any;
  onSave?: (data: any) => Promise<any>;
}

interface Invoice {
  id: string;
  date: string;
  amount: string;
  status: "paid" | "pending";
}

export function BillingModal({
  isOpen,
  onClose,
  organization,
  onSave,
}: BillingModalProps) {
  const toast = useToast();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<
    "starter" | "professional" | "enterprise"
  >("professional");

  useEffect(() => {
    if (organization?.plan) {
      const plan = organization.plan.toLowerCase();
      if (
        plan === "starter" ||
        plan === "professional" ||
        plan === "enterprise"
      ) {
        setSelectedPlan(plan);
      }
    }
  }, [organization]);

  const plans = [
    {
      id: "starter" as const,
      name: "Starter",
      price: "GHS 350",
      description: "Perfect for small teams",
      features: [
        "100 tickets per month",
        "Basic AI responses",
        "Email support",
        "Standard analytics",
        "API access",
      ],
    },
    {
      id: "professional" as const,
      name: "Professional",
      price: "GHS 600",
      description: "Most popular for growing teams",
      features: [
        "Unlimited tickets",
        "AI-powered responses",
        "Advanced analytics",
        "Priority support",
        "Custom integrations",
      ],
      popular: true,
    },
    {
      id: "enterprise" as const,
      name: "Enterprise",
      price: "GHS 1,200",
      description: "For large organizations",
      features: [
        "Everything in Professional",
        "Dedicated account manager",
        "Custom SLA",
        "Advanced security",
        "On-premise deployment",
      ],
    },
  ];

  const currentPlan = {
    name: organization?.plan
      ? organization.plan.charAt(0).toUpperCase() +
        organization.plan.slice(1).toLowerCase()
      : "Professional",
    price: "GHS 600",
    billingCycle: "month",
    nextBilling: "January 15, 2025",
    features: [
      "Unlimited tickets",
      "AI-powered responses",
      "Advanced analytics",
      "Priority support",
      "Custom integrations",
    ],
  };

  const paymentMethod = organization?.paymentMethod || {
    brand: "Visa",
    last4: "4242",
    expiry: "12/25",
  };

  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchInvoices();
    }
  }, [isOpen]);

  const fetchInvoices = async () => {
    try {
      const data = (await api.invoices.list()) as any[];
      const formattedInvoices = data.map((inv: any) => ({
        id: inv.invoiceNumber,
        date: new Date(inv.date).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
        amount: `${inv.currency} ${inv.amount.toFixed(2)}`,
        status: inv.status,
      }));
      setInvoices(formattedInvoices);
    } catch (error) {
      console.error("Failed to fetch invoices", error);
    }
  };

  const handleUpdatePayment = () => {
    toast.info("Payment method update coming soon");
  };

  const handleUpgradePlan = () => {
    setIsUpgrading(true);
  };

  const handleConfirmUpgrade = async () => {
    if (!onSave) return;
    try {
      await onSave({ plan: selectedPlan.toUpperCase() });
      toast.success(
        `Upgraded to ${
          selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)
        } plan`
      );
      setIsUpgrading(false);
    } catch (error) {
      toast.error("Failed to update plan");
    }
  };

  const handleDownloadInvoice = (invoiceId: string) => {
    toast.success(`Downloading invoice ${invoiceId}`);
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
                  Billing & Subscription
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
                {/* Current Plan Section */}
                <div className="px-6 py-4 border-b border-slate-50 bg-gradient-to-br from-cyan-50/50 to-blue-50/50">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Crown
                        className="w-4 h-4 text-cyan-600"
                        strokeWidth={2}
                      />
                      <h3
                        className="text-sm text-cyan-900"
                        style={{
                          fontFamily: "Poppins, sans-serif",
                          fontWeight: 700,
                        }}
                      >
                        {currentPlan.name}
                      </h3>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span
                        className="text-lg text-cyan-900"
                        style={{
                          fontFamily: "Poppins, sans-serif",
                          fontWeight: 700,
                        }}
                      >
                        {currentPlan.price}
                      </span>
                      <span
                        className="text-xs text-cyan-700"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        /{currentPlan.billingCycle}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-3">
                    {currentPlan.features.map((feature) => (
                      <div
                        key={feature}
                        className="flex items-center gap-2 text-xs text-cyan-900"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        <CheckCircle
                          className="w-3 h-3 text-cyan-600 flex-shrink-0"
                          strokeWidth={2}
                        />
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-cyan-200/50">
                    <div
                      className="text-xs text-cyan-700 flex items-center gap-1.5"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      <Calendar className="w-3 h-3" strokeWidth={2} />
                      Next billing: {currentPlan.nextBilling}
                    </div>
                    <button
                      onClick={handleUpgradePlan}
                      className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold rounded-lg transition-colors"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Upgrade
                    </button>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="px-6 py-4 border-b border-slate-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CreditCard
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
                          {paymentMethod.brand} •••• {paymentMethod.last4}
                        </p>
                        <p
                          className="text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          Expires {paymentMethod.expiry}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleUpdatePayment}
                      className="text-xs text-cyan-600 hover:text-cyan-700 font-semibold transition-colors"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      Update
                    </button>
                  </div>
                </div>

                {/* Invoice History Header */}
                <div className="px-6 py-3 border-b border-slate-50 bg-slate-50/30">
                  <h3
                    className="text-xs font-semibold text-slate-600"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    INVOICE HISTORY
                  </h3>
                </div>

                {/* Invoices List */}
                {invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className="px-6 py-3 border-b border-slate-50 flex items-center justify-between hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div>
                        <p
                          className="text-sm text-slate-900 mb-0.5"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 600,
                          }}
                        >
                          {invoice.id}
                        </p>
                        <p
                          className="text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          {invoice.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p
                          className="text-sm text-slate-900 mb-0.5"
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontWeight: 600,
                          }}
                        >
                          {invoice.amount}
                        </p>
                        <div className="flex items-center gap-1.5 justify-end">
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              invoice.status === "paid"
                                ? "bg-emerald-500"
                                : "bg-amber-500"
                            }`}
                          />
                          <span
                            className={`text-xs ${
                              invoice.status === "paid"
                                ? "text-emerald-600"
                                : "text-amber-600"
                            }`}
                            style={{
                              fontFamily: "Inter, sans-serif",
                              fontWeight: 600,
                            }}
                          >
                            {invoice.status === "paid" ? "Paid" : "Pending"}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadInvoice(invoice.id)}
                        className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="Download invoice"
                      >
                        <Download
                          className="w-3.5 h-3.5 text-slate-600"
                          strokeWidth={2}
                        />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-end rounded-b-xl">
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg transition-colors"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Close
                </button>
              </div>

              {/* Upgrade Plan Overlay */}
              <AnimatePresence>
                {isUpgrading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-cyan-50 rounded-xl flex flex-col z-10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Header */}
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3 rounded-t-xl bg-white/80 backdrop-blur-sm">
                      <button
                        onClick={() => setIsUpgrading(false)}
                        className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="Go back"
                      >
                        <ArrowLeft className="w-4 h-4" strokeWidth={2} />
                      </button>
                      <div className="flex-1">
                        <h2
                          className="text-slate-900 mb-0.5"
                          style={{
                            fontFamily: "Poppins, sans-serif",
                            fontWeight: 700,
                            fontSize: "1rem",
                          }}
                        >
                          Choose Your Plan
                        </h2>
                        <p
                          className="text-xs text-slate-500"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          Select the perfect plan for your team's needs
                        </p>
                      </div>
                    </div>

                    {/* Plans Content */}
                    <div className="flex-1 overflow-y-auto px-6 py-6">
                      <div className="space-y-4">
                        {plans.map((plan) => {
                          const isSelected = selectedPlan === plan.id;
                          const isCurrent = plan.id === "professional";

                          return (
                            <motion.button
                              key={plan.id}
                              onClick={() => setSelectedPlan(plan.id)}
                              whileTap={{ scale: 0.98 }}
                              transition={{
                                type: "spring",
                                stiffness: 300,
                                damping: 30,
                              }}
                              className={`w-full text-left rounded-2xl p-6 border-2 transition-all relative overflow-hidden ${
                                isSelected
                                  ? "border-cyan-500 bg-gradient-to-br from-cyan-50/80 via-white to-blue-50/50 shadow-lg shadow-cyan-500/10"
                                  : isCurrent
                                  ? "border-slate-200 bg-gradient-to-br from-slate-50/50 to-white shadow-md"
                                  : "border-slate-200/60 bg-white shadow-sm"
                              }`}
                            >
                              {/* Gradient overlay for selected */}
                              {isSelected && (
                                <motion.div
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 pointer-events-none"
                                />
                              )}

                              <div className="relative">
                                <div className="flex items-start justify-between mb-4">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <h3
                                        className="text-slate-900"
                                        style={{
                                          fontFamily: "Poppins, sans-serif",
                                          fontWeight: 700,
                                          fontSize: "1.125rem",
                                        }}
                                      >
                                        {plan.name}
                                      </h3>
                                      {plan.popular && (
                                        <motion.span
                                          initial={{ scale: 0.9, opacity: 0 }}
                                          animate={{ scale: 1, opacity: 1 }}
                                          className="text-[10px] text-white bg-gradient-to-r from-cyan-600 to-cyan-500 px-2.5 py-1 rounded-full shadow-sm"
                                          style={{
                                            fontFamily: "Inter, sans-serif",
                                            fontWeight: 700,
                                            letterSpacing: "0.03em",
                                          }}
                                        >
                                          POPULAR
                                        </motion.span>
                                      )}
                                      {isCurrent && (
                                        <span
                                          className="text-[10px] text-slate-700 bg-slate-200 px-2.5 py-1 rounded-full"
                                          style={{
                                            fontFamily: "Inter, sans-serif",
                                            fontWeight: 700,
                                            letterSpacing: "0.03em",
                                          }}
                                        >
                                          CURRENT
                                        </span>
                                      )}
                                    </div>
                                    <p
                                      className="text-sm text-slate-600 mb-4"
                                      style={{
                                        fontFamily: "Inter, sans-serif",
                                      }}
                                    >
                                      {plan.description}
                                    </p>
                                    <div className="flex items-baseline gap-1.5 mb-5">
                                      <span
                                        className={
                                          isSelected
                                            ? "text-cyan-900"
                                            : "text-slate-900"
                                        }
                                        style={{
                                          fontFamily: "Poppins, sans-serif",
                                          fontWeight: 700,
                                          fontSize: "2rem",
                                          letterSpacing: "-0.02em",
                                        }}
                                      >
                                        {plan.price}
                                      </span>
                                      <span
                                        className={
                                          isSelected
                                            ? "text-cyan-700"
                                            : "text-slate-500"
                                        }
                                        style={{
                                          fontFamily: "Inter, sans-serif",
                                          fontWeight: 500,
                                        }}
                                      >
                                        /month
                                      </span>
                                    </div>
                                  </div>
                                  <div
                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                      isSelected
                                        ? "border-cyan-500 bg-gradient-to-br from-cyan-500 to-cyan-600 shadow-md shadow-cyan-500/30"
                                        : "border-slate-300 bg-white"
                                    }`}
                                  >
                                    <AnimatePresence mode="wait">
                                      {isSelected && (
                                        <motion.div
                                          initial={{ opacity: 0 }}
                                          animate={{ opacity: 1 }}
                                          exit={{ opacity: 0 }}
                                          transition={{ duration: 0.2 }}
                                        >
                                          <Check
                                            className="w-3.5 h-3.5 text-white"
                                            strokeWidth={3}
                                          />
                                        </motion.div>
                                      )}
                                    </AnimatePresence>
                                  </div>
                                </div>

                                {/* Features with better spacing */}
                                <div className="space-y-2.5 pt-4 border-t border-slate-200/60">
                                  {plan.features.map((feature, index) => (
                                    <motion.div
                                      key={feature}
                                      initial={{ opacity: 0, x: -10 }}
                                      animate={{ opacity: 1, x: 0 }}
                                      transition={{ delay: index * 0.05 }}
                                      className="flex items-start gap-3 text-sm text-slate-700"
                                      style={{
                                        fontFamily: "Inter, sans-serif",
                                      }}
                                    >
                                      <div
                                        className={`p-0.5 rounded-full mt-0.5 ${
                                          isSelected
                                            ? "bg-cyan-100"
                                            : "bg-slate-100"
                                        }`}
                                      >
                                        <CheckCircle
                                          className={`w-3.5 h-3.5 flex-shrink-0 ${
                                            isSelected
                                              ? "text-cyan-600"
                                              : "text-slate-500"
                                          }`}
                                          strokeWidth={2.5}
                                        />
                                      </div>
                                      <span className="leading-relaxed">
                                        {feature}
                                      </span>
                                    </motion.div>
                                  ))}
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Footer with enhanced styling */}
                    <div className="px-6 py-4 bg-white/80 backdrop-blur-sm border-t border-slate-100 flex items-center justify-between rounded-b-xl">
                      <p
                        className="text-xs text-slate-500"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        <span className="inline-flex items-center gap-1">
                          <Shield className="w-3 h-3" strokeWidth={2} />
                          Secure payment • Cancel anytime
                        </span>
                      </p>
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
                          onClick={() => setIsUpgrading(false)}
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
                          onClick={handleConfirmUpgrade}
                          whileTap={{ scale: 0.95 }}
                          className="px-5 py-2 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white text-xs font-semibold rounded-lg transition-all shadow-lg shadow-slate-900/20 flex items-center gap-2"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={2} />
                          Confirm Upgrade
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
