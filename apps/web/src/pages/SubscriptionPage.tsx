import React, { useState } from "react";
import { usePlans } from "../hooks/usePlans";
import { useAuthStore } from "../stores/auth.store";
import { Check, ShieldCheck, Sparkles, AlertTriangle, AlertCircle, Calendar, Trash2, ArrowUpRight } from "lucide-react";
import { CheckoutModal } from "../components/CheckoutModal";
import { api } from "../services/api.service";
import { Link } from "react-router-dom";

export const SubscriptionPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { plans, currentPlan, isLoadingPlans, refetchCurrentPlan } = usePlans();
  const [selectedPlan, setSelectedPlan] = useState<any | null>(null);
  const [countryPreview, setCountryPreview] = useState(user?.country || "US");
  const [actionMessage, setActionMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Check current plan details from active subscription response
  const activeSubPlanId = currentPlan?.planId || user?.planId;
  const subStatus = currentPlan?.status || "ACTIVE";
  const trialEnds = currentPlan?.trialEndsAt ? new Date(currentPlan.trialEndsAt) : null;
  const graceEnds = currentPlan?.graceEndsAt ? new Date(currentPlan.graceEndsAt) : null;
  const cancelAtPeriodEnd = currentPlan?.cancelAtPeriodEnd || false;
  const pendingPlanId = currentPlan?.pendingPlanId || null;

  const handleAction = async (plan: any) => {
    setActionMessage(null);

    // If FREE plan, we do not require a gateway checkout
    if (plan.name === "FREE") {
      try {
        await api.post("subscriptions/downgrade", { planId: plan.id });
        setActionMessage({ type: "success", text: "Successfully scheduled downgrade to FREE tier." });
        refetchCurrentPlan();
      } catch (err: any) {
        setActionMessage({ type: "error", text: err.message || "Failed to request plan change." });
      }
      return;
    }

    // Determine if upgrading or downgrading or fresh checkout
    const planIndex = plans.findIndex((p: any) => p.id === plan.id);
    const activeIndex = plans.findIndex((p: any) => p.id === activeSubPlanId);

    if (activeSubPlanId && planIndex < activeIndex) {
      // Downgrade request: next billing cycle
      try {
        await api.post("subscriptions/downgrade", { planId: plan.id });
        setActionMessage({ type: "success", text: `Successfully scheduled downgrade to ${plan.name} at next cycle.` });
        refetchCurrentPlan();
      } catch (err: any) {
        setActionMessage({ type: "error", text: err.message || "Failed to schedule downgrade." });
      }
    } else if (activeSubPlanId && planIndex > activeIndex && activeSubPlanId !== "00000000-0000-0000-0000-000000000001") {
      // Upgrade request: immediate
      try {
        // Find default gateway for their location
        const isIndo = countryPreview.toUpperCase() === "ID" || countryPreview.toUpperCase() === "INDONESIA";
        const gateway = isIndo ? "Midtrans" : "Paddle";
        await api.post("subscriptions/upgrade", { planId: plan.id, gateway });
        setActionMessage({ type: "success", text: `Successfully upgraded to ${plan.name} plan immediately!` });
        refetchCurrentPlan();
      } catch (err: any) {
        setActionMessage({ type: "error", text: err.message || "Upgrade failed." });
      }
    } else {
      // Fresh checkout
      setSelectedPlan(plan);
    }
  };

  const handleCancelSubscription = async () => {
    setActionMessage(null);
    try {
      await api.post("subscriptions/cancel");
      setActionMessage({ type: "success", text: "Subscription renewal has been cancelled." });
      refetchCurrentPlan();
    } catch (err: any) {
      setActionMessage({ type: "error", text: err.message || "Failed to cancel subscription." });
    }
  };

  const getLocalizedPrice = (plan: any) => {
    const isIndonesia = countryPreview.toUpperCase() === "ID" || countryPreview.toUpperCase() === "INDONESIA";
    if (isIndonesia) {
      const rp = Number(plan.priceIdr || 225000).toLocaleString("id-ID");
      return `Rp ${rp}`;
    }
    return `$${plan.priceUsd || 15}`;
  };

  const isCurrentPlan = (plan: any) => {
    return activeSubPlanId === plan.id;
  };

  if (isLoadingPlans) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-indigo-600 border-t-transparent"></div>
        <span className="ml-3 text-slate-500 font-semibold">Loading plan setups...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Subscription Management</h1>
          <p className="text-sm text-slate-500">Upgrade your workflow features, toggle regional preview, and manage active plans.</p>
        </div>

        {/* Currency Switcher & Country Lock Badge */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs">
            <span className="text-slate-400 font-medium">Billing Country:</span>
            <span className="font-bold text-slate-700 dark:text-slate-350 uppercase">{user?.country || "US"}</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase ${
              user?.countryLockedAt 
                ? "bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400 border border-red-200 dark:border-red-900/50" 
                : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/50"
            }`}>
              {user?.countryLockedAt ? "LOCKED" : "UNLOCKED"}
            </span>
          </div>

          <div className="flex items-center space-x-1">
            <span className="text-xs text-slate-500">Region Preview:</span>
            <select
              value={countryPreview}
              onChange={(e) => setCountryPreview(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs rounded-lg text-slate-700 dark:text-slate-350 focus:outline-none"
            >
              <option value="US">United States (USD)</option>
              <option value="ID">Indonesia (IDR)</option>
              <option value="SG">Singapore (SGD Preview)</option>
            </select>
          </div>

          <Link
            to="/billing"
            className="text-xs px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-850 font-semibold text-slate-700 dark:text-slate-300 rounded-lg transition-colors"
          >
            View Invoices
          </Link>
        </div>
      </div>

      {/* Subscription Warnings / Info Banner */}
      {subStatus === "TRIAL" && trialEnds && (
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 text-xs rounded-xl flex items-center space-x-3 border border-indigo-200 dark:border-indigo-900">
          <Calendar className="h-5 w-5 shrink-0" />
          <span>
            You are currently on a <strong>Free Trial</strong> period. Your trial expires on{" "}
            <strong>{trialEnds.toLocaleDateString()}</strong>. A payment of the default country plan total will be charged then.
          </span>
        </div>
      )}

      {subStatus === "GRACE_PERIOD" && graceEnds && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 text-xs rounded-xl flex items-center space-x-3 border border-amber-200 dark:border-amber-900">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Your payment renewal failed. You are in a <strong>Grace Period</strong> until{" "}
            <strong>{graceEnds.toLocaleDateString()}</strong>. Settle pending invoices in the{" "}
            <Link to="/billing" className="underline font-bold">
              Billing page
            </Link>{" "}
            to avoid platform feature block restrictions.
          </span>
        </div>
      )}

      {subStatus === "EXPIRED" && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-400 text-xs rounded-xl flex items-center space-x-3 border border-red-200 dark:border-red-900">
          <AlertCircle className="h-5 w-5 shrink-0 animate-pulse" />
          <span>
            Your subscription has <strong>Expired</strong>. Access to post scheduling, uploading media, and adding social connections is locked. Please check out a paid tier or settle invoices.
          </span>
        </div>
      )}

      {cancelAtPeriodEnd && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/10 text-amber-700 dark:text-amber-400 text-xs rounded-xl flex items-center space-x-3 border border-amber-100 dark:border-amber-900/50">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>
            Your subscription will terminate at the end of the billing period. Renewal is currently cancelled.
          </span>
        </div>
      )}

      {pendingPlanId && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/10 text-emerald-700 dark:text-emerald-400 text-xs rounded-xl flex items-center space-x-3 border border-emerald-100 dark:border-emerald-900/50">
          <Sparkles className="h-5 w-5 shrink-0" />
          <span>
            You have a pending downgrade request scheduled. Your plan will transition at the next billing cycle.
          </span>
        </div>
      )}

      {actionMessage && (
        <div
          className={`p-4 text-xs rounded-xl flex items-center space-x-3 border ${
            actionMessage.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/10 border-emerald-250 text-emerald-700 dark:text-emerald-400"
              : "bg-red-50 dark:bg-red-950/10 border-red-250 text-red-700 dark:text-red-400"
          }`}
        >
          <Check className="h-5 w-5 shrink-0" />
          <span>{actionMessage.text}</span>
        </div>
      )}

      {/* Plans Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {plans.map((plan: any) => {
          const isCurrent = isCurrentPlan(plan);
          const isCreator = plan.name.toUpperCase().includes("CREATOR");
          const isPro = plan.name.toUpperCase().includes("PRO");
          const isAgency = plan.name.toUpperCase().includes("AGENCY");

          // Determine target buttons behavior
          let buttonText = "Select Plan";
          if (isCurrent) {
            buttonText = "Active Plan";
          } else if (activeSubPlanId) {
            const planIndex = plans.findIndex((p: any) => p.id === plan.id);
            const activeIndex = plans.findIndex((p: any) => p.id === activeSubPlanId);
            if (planIndex < activeIndex) {
              buttonText = "Schedule Downgrade";
            } else {
              buttonText = "Upgrade Instantly";
            }
          }

          return (
            <div
              key={plan.id}
              className={`p-6 bg-white dark:bg-slate-950 rounded-2xl border shadow-sm relative flex flex-col justify-between ${
                isCurrent
                  ? "border-emerald-500 dark:border-emerald-600 shadow-emerald-50/50 dark:shadow-none"
                  : isPro
                  ? "border-indigo-500 dark:border-indigo-600 shadow-indigo-50/50 dark:shadow-none ring-2 ring-indigo-500/20"
                  : "border-slate-200 dark:border-slate-850"
              }`}
            >
              {isCurrent && (
                <span className="absolute -top-3 right-4 text-[10px] bg-emerald-500 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Active Tier
                </span>
              )}
              {isPro && !isCurrent && (
                <span className="absolute -top-3 right-4 text-[10px] bg-indigo-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Most Popular
                </span>
              )}

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white uppercase tracking-wide">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {getLocalizedPrice(plan)}
                    </span>
                    <span className="ml-1 text-xs text-slate-400">/ mo</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
                  <li className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>Up to {plan.accountsQuota} social channels</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>
                      {Number(plan.storageQuotaBytes) >= 1024 * 1024 * 1024
                        ? `${(Number(plan.storageQuotaBytes) / (1024 * 1024 * 1024)).toFixed(0)} GB`
                        : `${(Number(plan.storageQuotaBytes) / (1024 * 1024)).toFixed(0)} MB`}{" "}
                      Media Vault
                    </span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>
                      {plan.name === "FREE"
                        ? "50 monthly posts limit"
                        : plan.name === "CREATOR"
                        ? "500 monthly posts limit"
                        : plan.name === "PRO"
                        ? "2,000 monthly posts limit"
                        : "Unlimited posts"}
                    </span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span>
                      {plan.name === "FREE"
                        ? "Limited caption suggestions"
                        : "Premium caption generator"}
                    </span>
                  </li>
                  {plan.features.includes("first-comment") && (
                    <li className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                      <span>AI first comment reply</span>
                    </li>
                  )}
                  {plan.features.includes("analytics") && (
                    <li className="flex items-center space-x-2">
                      <Check className="h-4 w-4 text-indigo-500 shrink-0" />
                      <span>Advanced analytics reporting</span>
                    </li>
                  )}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-900/60">
                {isCurrent ? (
                  <div className="space-y-2">
                    <button
                      disabled
                      className="w-full py-2 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-800 cursor-not-allowed uppercase"
                    >
                      Active Tier
                    </button>
                    {activeSubPlanId !== "00000000-0000-0000-0000-000000000001" && !cancelAtPeriodEnd && (
                      <button
                        onClick={handleCancelSubscription}
                        className="w-full py-1.5 border border-red-200 hover:bg-red-50 text-red-600 rounded-lg text-[10px] font-bold transition-all uppercase flex items-center justify-center space-x-1.5"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Cancel Renewal</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => handleAction(plan)}
                    className={`w-full py-2.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider flex items-center justify-center space-x-1 ${
                      isPro
                        ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 dark:shadow-none"
                        : "border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-350"
                    }`}
                  >
                    <span>{buttonText}</span>
                    {buttonText === "Upgrade Instantly" && <ArrowUpRight className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Reusable CheckoutModal trigger */}
      {selectedPlan && (
        <CheckoutModal
          plan={selectedPlan}
          user={user}
          onClose={() => setSelectedPlan(null)}
          onSuccess={() => {
            setActionMessage({ type: "success", text: `Plan checkout successful! Your trial is now active.` });
            refetchCurrentPlan();
          }}
        />
      )}
    </div>
  );
};
