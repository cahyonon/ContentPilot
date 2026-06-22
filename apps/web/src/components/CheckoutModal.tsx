import React, { useState, useEffect } from "react";
import { X, Lock, CheckCircle, AlertTriangle, ExternalLink } from "lucide-react";
import { api } from "../services/api.service";

interface CheckoutModalProps {
  plan: any;
  user: any;
  onClose: () => void;
  onSuccess: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ plan, user, onClose, onSuccess }) => {
  const [country, setCountry] = useState(user?.country || "US");
  const [gateway, setGateway] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<{ checkoutUrl: string; invoiceId: string } | null>(null);
  const [simulationStatus, setSimulationStatus] = useState<"IDLE" | "SUCCESS" | "FAILED">("IDLE");
  const [error, setError] = useState("");

  // Determine regional pricing and gateways
  const isIndonesia = country.toUpperCase() === "ID" || country.toUpperCase() === "INDONESIA";
  const currency = isIndonesia ? "IDR" : "USD";
  const price = isIndonesia ? Number(plan.priceIdr || 225000) : Number(plan.priceUsd || 15);
  const gateways = isIndonesia ? ["Midtrans", "Xendit"] : ["Paddle", "Lemon Squeezy"];

  // Form calculations
  const subtotal = price;
  const tax = Number((subtotal * 0.11).toFixed(2)); // 11% mock tax
  const total = subtotal + tax;

  useEffect(() => {
    // Set default gateway based on country
    setGateway(gateways[0]);

    // Check if user has locked country by checking for successful payments
    api.get("payments/history")
      .then((history) => {
        const hasPaid = history && history.some((p: any) => p.status === "SUCCESS");
        if (hasPaid) {
          setIsLocked(true);
        }
      })
      .catch(() => {});
  }, [country]);

  const handleCheckout = async () => {
    setIsSubmitting(true);
    setError("");
    try {
      const res = await api.post("subscriptions/checkout", {
        planId: plan.id,
        gateway,
        country,
      });
      setCheckoutResult(res);
    } catch (err: any) {
      setError(err.message || "Failed to initialize checkout session");
    } finally {
      setIsSubmitting(false);
    }
  };

  const simulatePayment = async (status: "SUCCESS" | "FAILED") => {
    if (!checkoutResult) return;
    try {
      await api.post("payments/webhook", {
        invoiceId: checkoutResult.invoiceId,
        status,
      });
      setSimulationStatus(status);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (err: any) {
      setError("Simulation failed: " + err.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-white text-lg">Checkout Order</h3>
            <p className="text-xs text-slate-400">Complete plan subscription and configure gateway localization</p>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs rounded-lg flex items-center space-x-2 border border-red-200 dark:border-red-900">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!checkoutResult ? (
            <div className="space-y-5">
              {/* Plan Selection Summary */}
              <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-950/50 rounded-xl flex justify-between items-center">
                <div>
                  <span className="text-[10px] bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Tier Selected
                  </span>
                  <h4 className="font-bold text-slate-800 dark:text-white mt-1.5">{plan.name} Plan</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Renews monthly. 7 days free trial.</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                    {currency === "IDR" ? `Rp ${price.toLocaleString("id-ID")}` : `$${price}`}
                  </span>
                  <span className="text-[10px] block text-slate-400">/ month</span>
                </div>
              </div>

              {/* Regional Pricing Lock & Country Select */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5">
                  <span>Billing Country</span>
                  {isLocked && <Lock className="h-3 w-3 text-slate-400" />}
                </label>
                <div className="relative">
                  <select
                    disabled={isLocked}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 px-3.5 py-2.5 text-xs rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-100 dark:disabled:bg-slate-900/50"
                  >
                    <option value="US">United States (USD)</option>
                    <option value="ID">Indonesia (IDR)</option>
                    <option value="SG">Singapore (USD)</option>
                    <option value="GB">United Kingdom (USD)</option>
                  </select>
                </div>
                {isLocked ? (
                  <span className="text-[10px] text-slate-400 block mt-1">Country locked to {user?.country} based on prior billing events.</span>
                ) : (
                  <span className="text-[10px] text-slate-400 block mt-1">Changing country auto-adjusts currency pricing and gateways.</span>
                )}
              </div>

              {/* Gateway Selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Payment Gateway</label>
                <div className="grid grid-cols-2 gap-3">
                  {gateways.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGateway(g)}
                      className={`p-3.5 border rounded-xl text-left flex flex-col justify-between transition-all ${
                        gateway === g
                          ? "border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/20 ring-2 ring-indigo-500/20"
                          : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/40"
                      }`}
                    >
                      <span className="text-xs font-extrabold text-slate-800 dark:text-white">{g}</span>
                      <span className="text-[10px] text-slate-400 mt-1">Secure local provider</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Line Items */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-850 space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {currency === "IDR" ? `Rp ${subtotal.toLocaleString("id-ID")}` : `$${subtotal}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Regional VAT / Tax (11%)</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {currency === "IDR" ? `Rp ${tax.toLocaleString("id-ID")}` : `$${tax}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Trial Period Discount</span>
                  <span className="font-semibold text-emerald-500">- 100% Off</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-slate-100 dark:border-slate-850 font-bold text-slate-800 dark:text-white text-sm">
                  <span>Due Today (Trial Day 1-7)</span>
                  <span className="text-indigo-600 dark:text-indigo-400">
                    {currency === "IDR" ? "Rp 0" : "$0.00"}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 text-center pt-2">
                  After 7 days, you will be billed {currency === "IDR" ? `Rp ${total.toLocaleString("id-ID")}` : `$${total}`} monthly.
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white py-3 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-200 dark:shadow-none uppercase tracking-wider"
              >
                {isSubmitting ? "Initializing Gateway..." : "Confirm & Proceed to Pay"}
              </button>
            </div>
          ) : (
            /* Simulation Screen */
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-indigo-100 dark:border-indigo-900/50">
                <ExternalLink className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
              </div>

              <div className="space-y-1">
                <h4 className="font-bold text-slate-800 dark:text-white">Mock Gateway Redirected</h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  A checkout tab would open in production. In this sandbox environment, use the action simulator below:
                </p>
              </div>

              <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-850 rounded-xl space-y-1.5 text-xs text-left max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-400">Invoice Reference:</span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">{checkoutResult.invoiceId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Selected Provider:</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{gateway}</span>
                </div>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between">
                  <span className="text-slate-400">Mock Sandbox Link:</span>
                  <a
                    href={checkoutResult.checkoutUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center space-x-1"
                  >
                    <span>View Checkout URL</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              {simulationStatus === "IDLE" ? (
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    onClick={() => simulatePayment("SUCCESS")}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all"
                  >
                    <CheckCircle className="h-4 w-4" />
                    <span>Simulate Success</span>
                  </button>
                  <button
                    onClick={() => simulatePayment("FAILED")}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all"
                  >
                    <X className="h-4 w-4" />
                    <span>Simulate Failure</span>
                  </button>
                </div>
              ) : simulationStatus === "SUCCESS" ? (
                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border border-emerald-200 dark:border-emerald-900 animate-pulse">
                  <CheckCircle className="h-5 w-5" />
                  <span>Mock payment succeeded. Activating subscription...</span>
                </div>
              ) : (
                <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 border border-red-200 dark:border-red-900">
                  <X className="h-5 w-5" />
                  <span>Mock payment declined. Invoice set to FAILED status.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
