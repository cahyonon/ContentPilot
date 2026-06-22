import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api.service";
import { FileText, ShieldCheck, CreditCard, ChevronRight, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../stores/auth.store";

export const BillingPage: React.FC = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [country, setCountry] = useState(user?.country || "US");
  const [successMsg, setSuccessMsg] = useState("");

  const { data: invoices = [], isLoading: loadingInvs } = useQuery({
    queryKey: ["invoices"],
    queryFn: () => api.get("billing/invoices"),
  });

  const { data: payments = [], isLoading: loadingPays } = useQuery({
    queryKey: ["payments"],
    queryFn: () => api.get("payments/history"),
  });

  const updateCountryMutation = useMutation({
    mutationFn: (newCountry: string) => {
      // Since settings might have user country update or direct user update
      return api.patch("settings/profile", { country: newCountry });
    },
    onSuccess: () => {
      setSuccessMsg("Billing country updated successfully!");
      queryClient.invalidateQueries({ queryKey: ["plans"] });
      setTimeout(() => setSuccessMsg(""), 3000);
    },
  });

  const handleCountryUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    updateCountryMutation.mutate(country);
  };

  const getStatusColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "PAID":
      case "SUCCESS":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400";
      case "PENDING":
        return "bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400";
      case "FAILED":
      case "VOID":
        return "bg-rose-100 text-rose-800 dark:bg-rose-950/20 dark:text-rose-400";
      default:
        return "bg-slate-100 text-slate-800 dark:bg-slate-950/20 dark:text-slate-400";
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Title */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Billing & Invoices</h1>
        <p className="text-sm text-slate-500">Manage your payment methods, check transactions history, and update regional preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column - Billing config */}
        <div className="space-y-6 lg:col-span-1">
          <div className="bg-white dark:bg-slate-950 rounded-xl p-5 border border-slate-200 dark:border-slate-850 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-white text-sm flex items-center space-x-2">
              <CreditCard className="h-4.5 w-4.5 text-indigo-500" />
              <span>Billing Preferences</span>
            </h3>

            {successMsg && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-lg flex items-center space-x-1.5 border border-emerald-200 dark:border-emerald-900">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleCountryUpdate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-slate-500 dark:text-slate-400">Current Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 px-3 py-2 text-xs rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="US">United States (USD)</option>
                  <option value="ID">Indonesia (IDR)</option>
                  <option value="SG">Singapore (SGD)</option>
                  <option value="GB">United Kingdom (GBP)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded-lg text-xs transition-colors"
              >
                Save Preferences
              </button>
            </form>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/40 rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex items-start space-x-3">
            <ShieldCheck className="h-5 w-5 text-indigo-600 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-slate-800 dark:text-white">Tax Identification</h4>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                VAT/Tax (11%) applies to regional billing locations. Tax information is auto-printed on invoices.
              </p>
            </div>
          </div>
        </div>

        {/* Right column - Invoices & Payments */}
        <div className="lg:col-span-2 space-y-8">
          {/* Invoice History */}
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm flex items-center space-x-2">
                <FileText className="h-4.5 w-4.5 text-indigo-500" />
                <span>Invoice History</span>
              </h3>
            </div>

            {loadingInvs ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading invoice entries...</div>
            ) : invoices.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">No invoices generated yet.</div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-855">
                {invoices.map((inv: any) => (
                  <div key={inv.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-white">{inv.invoiceNumber}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getStatusColor(inv.status)}`}>
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400">Issued on {new Date(inv.issuedAt).toLocaleDateString()}</p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="text-xs font-extrabold text-slate-800 dark:text-white">
                        {inv.currency} {Number(inv.total).toLocaleString()}
                      </span>
                      <Link
                        to={`/billing/invoices/${inv.id}`}
                        className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg text-slate-400 hover:text-indigo-500 transition-colors"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Payment Attempt Logs */}
          <div className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-855 rounded-xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 dark:border-slate-855">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm flex items-center space-x-2">
                <RefreshCw className="h-4.5 w-4.5 text-indigo-500" />
                <span>Payment Attempt Log</span>
              </h3>
            </div>

            {loadingPays ? (
              <div className="p-8 text-center text-xs text-slate-400">Loading attempts details...</div>
            ) : (() => {
              const allAttempts = payments.flatMap((pay: any) =>
                (pay.paymentAttempts || []).map((att: any) => ({
                  ...att,
                  parentPayment: pay,
                }))
              ).sort((a: any, b: any) => new Date(b.attemptedAt).getTime() - new Date(a.attemptedAt).getTime());

              if (allAttempts.length === 0) {
                return <div className="p-12 text-center text-xs text-slate-400">No payment attempts registered.</div>;
              }

              return (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-855 text-slate-500 dark:text-slate-400">
                        <th className="p-4 font-semibold">Attempt</th>
                        <th className="p-4 font-semibold">Gateway</th>
                        <th className="p-4 font-semibold">Status</th>
                        <th className="p-4 font-semibold">Error Code</th>
                        <th className="p-4 font-semibold">Error Message</th>
                        <th className="p-4 font-semibold">Attempted At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-855">
                      {allAttempts.map((att: any) => (
                        <tr key={att.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                          <td className="p-4 font-medium text-slate-800 dark:text-white">#{att.attemptNumber}</td>
                          <td className="p-4 text-slate-600 dark:text-slate-300">{att.gateway}</td>
                          <td className="p-4">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${getStatusColor(att.status)}`}>
                              {att.status}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500 dark:text-slate-400 font-mono text-[10px]">{att.errorCode || "—"}</td>
                          <td className="p-4 text-slate-500 dark:text-slate-400 text-[10px]">{att.errorMessage || "—"}</td>
                          <td className="p-4 text-slate-400 text-[10px]">{new Date(att.attemptedAt).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
};
