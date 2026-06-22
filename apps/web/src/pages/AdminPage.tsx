import React, { useState, useEffect } from "react";
import { api } from "../services/api.service";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  trend?: string;
  trendUp?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, subtitle, icon, trend, trendUp }) => (
  <div className="p-6 bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-2xl flex flex-col justify-between hover:border-slate-700 transition-all duration-300 shadow-lg">
    <div className="flex justify-between items-start">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        <h3 className="text-3xl font-bold text-slate-100 tracking-tight">{value}</h3>
      </div>
      <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-400">
        {icon}
      </div>
    </div>
    <div className="mt-4 flex items-center justify-between text-xs">
      <span className="text-slate-400 font-medium">{subtitle}</span>
      {trend && (
        <span className={`px-2 py-0.5 rounded-full font-semibold ${trendUp ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
          {trend}
        </span>
      )}
    </div>
  </div>
);

export const AdminPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // States for metrics
  const [metrics, setMetrics] = useState<any>({
    billing: { mrr: 0, arr: 0, activeSubscribers: 0, trialUsers: 0 },
    queue: { pending: 0, failed: 0, retry: 0, dlqCandidates: 0 },
    storage: { totalFiles: 0, storageUsage: 0, topConsumers: [] },
    payments: { successRate: 100, revenueToday: 0, revenueThisMonth: 0 },
    security: { incidents: 0, criticalIncidents: 0, countryUnlocks: 0, failedLogins: 0 }
  });
  const [analytics, setAnalytics] = useState<any>(null);
  const [systemHealth, setSystemHealth] = useState<any>(null);

  // Lists states
  const [plans, setPlans] = useState<any[]>([]);
  const [gateways, setGateways] = useState<any[]>([]);
  const [secrets, setSecrets] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [unlockAudits, setUnlockAudits] = useState<any[]>([]);
  const [subscriptionEvents, setSubscriptionEvents] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // Search/Filters
  const [auditActor, setAuditActor] = useState("");
  const [auditAction, setAuditAction] = useState("");

  // Modals state
  const [editingPlan, setEditingPlan] = useState<any | null>(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingGateway, setEditingGateway] = useState<any | null>(null);
  const [isGatewayModalOpen, setIsGatewayModalOpen] = useState(false);
  const [rotatingSecret, setRotatingSecret] = useState<any | null>(null);
  const [isSecretModalOpen, setIsSecretModalOpen] = useState(false);
  
  // Country Unlock override state
  const [unlockTargetId, setUnlockTargetId] = useState("");
  const [unlockReason, setUnlockReason] = useState("");
  const [unlockStatus, setUnlockStatus] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [m, a, pList, gList, sList, iList, uAudits, sEvents, aLogs, sHealth] = await Promise.all([
        api.get("admin/dashboard/metrics").catch(() => null),
        api.get("admin/analytics/payments").catch(() => null),
        api.get("admin/plans").catch(() => []),
        api.get("admin/gateways").catch(() => []),
        api.get("admin/keys").catch(() => []),
        api.get("admin/incidents").catch(() => []),
        api.get("admin/country-unlock-audits").catch(() => []),
        api.get("admin/subscription-events").catch(() => []),
        api.get(`admin/audit${auditActor || auditAction ? `?actor=${auditActor}&action=${auditAction}` : ""}`).catch(() => []),
        api.get("admin/system-health").catch(() => null),
      ]);

      if (m) setMetrics(m);
      if (a) setAnalytics(a);
      setPlans(pList);
      setGateways(gList);
      setSecrets(sList);
      setIncidents(iList);
      setUnlockAudits(uAudits);
      setSubscriptionEvents(sEvents);
      setAuditLogs(aLogs);
      if (sHealth) setSystemHealth(sHealth);
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [auditActor, auditAction]);

  // Operations
  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    try {
      const payload = {
        ...editingPlan,
        storageQuotaBytes: Number(editingPlan.storageQuotaBytesGb || 0) * 1024 * 1024 * 1024,
        maxMediaSize: Number(editingPlan.maxMediaSizeMb || 0) * 1024 * 1024,
      };

      if (editingPlan.id) {
        await api.put(`admin/plans/${editingPlan.id}`, payload);
      } else {
        await api.post("admin/plans", payload);
      }
      setIsPlanModalOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      alert("Error saving plan: " + err.message);
    }
  };

  const handleDeletePlan = async (id: string) => {
    if (!confirm("Are you sure you want to delete this plan?")) return;
    try {
      await api.delete(`admin/plans/${id}`);
      fetchDashboardData();
    } catch (err: any) {
      alert("Error deleting plan: " + err.message);
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGateway) return;
    try {
      if (editingGateway.id) {
        await api.put(`admin/gateways/${editingGateway.id}`, editingGateway);
      } else {
        await api.post("admin/gateways", editingGateway);
      }
      setIsGatewayModalOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      alert("Error configuring gateway: " + err.message);
    }
  };

  const handleDeleteGateway = async (id: string) => {
    if (!confirm("Delete this gateway configuration?")) return;
    try {
      await api.delete(`admin/gateways/${id}`);
      fetchDashboardData();
    } catch (err: any) {
      alert("Error deleting gateway: " + err.message);
    }
  };

  const handleRotateSecret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rotatingSecret) return;
    try {
      await api.post("admin/keys", rotatingSecret);
      setIsSecretModalOpen(false);
      fetchDashboardData();
    } catch (err: any) {
      alert("Error rotating secret: " + err.message);
    }
  };

  const handleResolveIncident = async (id: string) => {
    try {
      await api.post(`admin/incidents/${id}/resolve`);
      fetchDashboardData();
    } catch (err: any) {
      alert("Error resolving incident: " + err.message);
    }
  };

  const handleUnlockCountryOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockTargetId || !unlockReason) {
      alert("Provide a Target User ID and a release justification reason.");
      return;
    }
    try {
      setUnlockStatus("Processing unlock override...");
      await api.post(`admin/users/${unlockTargetId}/unlock-country`, { reason: unlockReason });
      setUnlockStatus("Country locked overrides successfully registered. Log generated.");
      setUnlockTargetId("");
      setUnlockReason("");
      fetchDashboardData();
    } catch (err: any) {
      setUnlockStatus("Error executing country lock release: " + err.message);
    }
  };

  const formatStorage = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const dm = 2;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex justify-between items-center bg-slate-950/40 p-6 border border-slate-900 rounded-3xl backdrop-blur-sm">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 bg-clip-text bg-gradient-to-r from-slate-100 to-slate-400">
            Superadmin Portal
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Platform governance, regional transaction control, API secrets vault, and audit ledgers.
          </p>
        </div>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-slate-100 transition-all flex items-center gap-2"
        >
          <svg className="w-4 h-4 animate-spin-hover" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
          </svg>
          Sync Records
        </button>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-800/80 flex space-x-8 text-sm font-semibold overflow-x-auto scrollbar-none pb-1">
        {[
          { id: "dashboard", label: "Analytics Dashboard" },
          { id: "health", label: "System Health" },
          { id: "plans", label: "Plan Management" },
          { id: "gateways", label: "Payment Gateways" },
          { id: "vault", label: "Platform API Keys" },
          { id: "fraud", label: "Fraud & Alerts" },
          { id: "unlocks", label: "Country Lock Override" },
          { id: "ledger", label: "Subscription Event Ledger" },
          { id: "audits", label: "Audit Logs" }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 transition-all duration-300 border-b-2 whitespace-nowrap px-1 ${
              activeTab === tab.id
                ? "border-indigo-500 text-indigo-400"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="p-12 text-center text-slate-500 flex flex-col items-center gap-3">
          <svg className="w-8 h-8 animate-spin text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Loading platform registries...</span>
        </div>
      )}

      {!loading && error && (
        <div className="p-6 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl text-sm flex flex-col gap-2">
          <span className="font-bold">Error loading configurations:</span>
          <span>{error}</span>
        </div>
      )}

      {!loading && !error && (
        <div className="space-y-8">
          {/* TAB 1: DASHBOARD METRICS */}
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                  title="Monthly Recurring Revenue"
                  value={`$${metrics.billing.mrr.toLocaleString()}`}
                  subtitle={`ARR: $${(metrics.billing.mrr * 12).toLocaleString()}`}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                  trend="+14.2%"
                  trendUp={true}
                />
                <MetricCard
                  title="Active Subscriptions"
                  value={metrics.billing.activeSubscribers}
                  subtitle={`Trial Users: ${metrics.billing.trialUsers}`}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  }
                  trend="+8.5%"
                  trendUp={true}
                />
                <MetricCard
                  title="Queue Engine Status"
                  value={`${metrics.queue.pending} Jobs`}
                  subtitle={`Failed: ${metrics.queue.failed} | DLQ: ${metrics.queue.dlqCandidates}`}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  }
                  trend={`${metrics.queue.dlqCandidates > 0 ? "DLQ Warn" : "Healthy"}`}
                  trendUp={metrics.queue.dlqCandidates === 0}
                />
                <MetricCard
                  title="Platform Storage Size"
                  value={formatStorage(metrics.storage.storageUsage)}
                  subtitle={`Total Assets: ${metrics.storage.totalFiles}`}
                  icon={
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                    </svg>
                  }
                  trend="85.4%"
                  trendUp={false}
                />
              </div>

              {/* Analytical Charts Placeholder & Storage Consumer Table */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Visual Telemetry Column */}
                <div className="lg:col-span-2 space-y-6">
                  {analytics ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-950/60 p-6 border border-slate-900 rounded-3xl">
                      {/* Revenue by Country */}
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-slate-300">Revenue Segmentation (Country)</h4>
                        <div className="space-y-2">
                          {analytics.revenue?.revenueByCountry?.map((c: any) => (
                            <div key={c.country} className="space-y-1">
                              <div className="flex justify-between text-xs text-slate-400">
                                <span>{c.country.toUpperCase()}</span>
                                <span>${c.revenue.toLocaleString()}</span>
                              </div>
                              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                                <div
                                  className="bg-indigo-500 h-1.5 rounded-full"
                                  style={{
                                    width: `${analytics.revenue?.arr > 0 ? (c.revenue / (analytics.revenue?.mrr || 1)) * 100 : 50}%`,
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Payment Success/Failure */}
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-slate-300">Payment Processor Success Rates</h4>
                        <div className="space-y-3">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Success Attempts</span>
                            <span className="text-emerald-400 font-bold">{analytics.payment?.successRate?.toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Retried Attempts</span>
                            <span className="text-amber-400 font-bold">{analytics.payment?.retryRate?.toFixed(1)}%</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400">Failed/Rejected Attempts</span>
                            <span className="text-rose-400 font-bold">{analytics.payment?.failureRate?.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-8 text-center text-slate-500 border border-slate-900 rounded-3xl bg-slate-950/20">
                      Loading analytical segments...
                    </div>
                  )}
                </div>

                {/* Top Storage Consumers */}
                <div className="bg-slate-950/60 border border-slate-900 rounded-3xl p-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-300">Top Storage Consumers</h3>
                  <div className="divide-y divide-slate-900 text-xs">
                    {metrics.storage.topConsumers?.length > 0 ? (
                      metrics.storage.topConsumers.map((c: any) => (
                        <div key={c.id} className="py-3 flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-slate-300">{c.fullName || "N/A"}</p>
                            <p className="text-[10px] text-slate-500">{c.email}</p>
                          </div>
                          <span className="font-mono text-indigo-400">{formatStorage(c.usage)}</span>
                        </div>
                      ))
                    ) : (
                      <p className="py-4 text-center text-slate-600">No uploads found.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PLAN MANAGEMENT */}
          {activeTab === "plans" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-200">Subscription Plans Configurations</h3>
                <button
                  onClick={() => {
                    setEditingPlan({
                      name: "",
                      code: "",
                      priceUsd: 0,
                      priceIdr: 0,
                      accountsQuota: 5,
                      storageQuotaBytesGb: 10,
                      features: [],
                      monthlyPosts: 500,
                      maxMediaSizeMb: 50,
                      featureFlags: []
                    });
                    setIsPlanModalOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-slate-100 rounded-xl transition-all"
                >
                  Create New Plan
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {plans.map((p) => (
                  <div key={p.id} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl space-y-4 hover:border-slate-700 transition-all flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-slate-200">{p.name}</h4>
                        <span className="px-2 py-0.5 bg-slate-900 border border-slate-800 text-[10px] font-mono text-slate-400 rounded-full">{p.code}</span>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-2xl font-extrabold text-slate-100">${Number(p.priceUsd).toFixed(2)} <span className="text-xs font-normal text-slate-500">/ mo</span></p>
                        <p className="text-[10px] text-slate-500">Rp {Number(p.priceIdr).toLocaleString()}</p>
                      </div>
                      <div className="text-xs text-slate-400 space-y-1 pt-2">
                        <p>💼 Accounts Quota: <span className="text-slate-200 font-semibold">{p.accountsQuota}</span></p>
                        <p>💾 Storage Quota: <span className="text-slate-200 font-semibold">{formatStorage(Number(p.storageQuotaBytes))}</span></p>
                        <p>📝 Monthly Posts: <span className="text-slate-200 font-semibold">{p.monthlyPosts}</span></p>
                      </div>
                    </div>

                    <div className="flex space-x-3 pt-4 border-t border-slate-900 text-xs">
                      <button
                        onClick={() => {
                          setEditingPlan({
                            ...p,
                            storageQuotaBytesGb: Number(p.storageQuotaBytes) / (1024 * 1024 * 1024),
                            maxMediaSizeMb: Number(p.maxMediaSize) / (1024 * 1024),
                          });
                          setIsPlanModalOpen(true);
                        }}
                        className="flex-1 py-2 text-center bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold rounded-lg transition-all"
                      >
                        Edit Plan
                      </button>
                      <button
                        onClick={() => handleDeletePlan(p.id)}
                        className="px-3 py-2 text-center bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PAYMENT GATEWAYS */}
          {activeTab === "gateways" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-200">Regional Gateway Integrations</h3>
                <button
                  onClick={() => {
                    setEditingGateway({
                      provider: "Midtrans",
                      environment: "Sandbox",
                      apiKey: "",
                      secret: "",
                      webhookSecret: "",
                      status: "ACTIVE"
                    });
                    setIsGatewayModalOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-slate-100 rounded-xl transition-all"
                >
                  Configure Gateway
                </button>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900/50 border-b border-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="p-4">Provider</th>
                      <th className="p-4">Environment</th>
                      <th className="p-4">API Key Hash</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Last Updated</th>
                      <th className="p-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50">
                    {gateways.map((g) => (
                      <tr key={g.id} className="hover:bg-slate-900/10">
                        <td className="p-4 font-bold text-slate-300">{g.provider}</td>
                        <td className="p-4 font-mono text-slate-400">{g.environment}</td>
                        <td className="p-4 font-mono text-slate-500">{g.apiKey}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${g.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-400" : "bg-slate-800 text-slate-400"}`}>
                            {g.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{new Date(g.updatedAt).toLocaleString()}</td>
                        <td className="p-4 flex gap-2">
                          <button
                            onClick={() => {
                              setEditingGateway({ ...g, apiKey: "", secret: "", webhookSecret: "" });
                              setIsGatewayModalOpen(true);
                            }}
                            className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 rounded transition-all"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteGateway(g.id)}
                            className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded transition-all"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: API KEY VAULT */}
          {activeTab === "vault" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-200">Platform Secrets Vault (AES Encrypted)</h3>
                <button
                  onClick={() => {
                    setRotatingSecret({ provider: "OpenAI", value: "", isActive: true });
                    setIsSecretModalOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-slate-100 rounded-xl transition-all"
                >
                  Rotate Key / Secret
                </button>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900/50 border-b border-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="p-4">Key/Provider</th>
                      <th className="p-4">Value Reference</th>
                      <th className="p-4">Secret Version</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Last Rotated</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50">
                    {secrets.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-900/10">
                        <td className="p-4 font-bold text-slate-300">{s.provider}</td>
                        <td className="p-4 font-mono text-slate-500">{s.value}</td>
                        <td className="p-4 font-mono text-slate-400">v{s.version}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${s.isActive ? "bg-indigo-500/10 text-indigo-400" : "bg-slate-800 text-slate-400"}`}>
                            {s.isActive ? "Active" : "Archived"}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{new Date(s.createdAt).toLocaleString()}</td>
                        <td className="p-4">
                          <button
                            onClick={() => {
                              setRotatingSecret({ provider: s.provider, value: "", isActive: true });
                              setIsSecretModalOpen(true);
                            }}
                            className="px-2 py-1 bg-slate-900 hover:bg-slate-800 text-indigo-400 border border-slate-800 rounded transition-all"
                          >
                            Rotate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: FRAUD MONITORING */}
          {activeTab === "fraud" && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-200">Active Fraud Monitoring Logs</h3>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900/50 border-b border-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="p-4">Severity</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Details</th>
                      <th className="p-4">Timestamp</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50">
                    {incidents.length > 0 ? (
                      incidents.map((i) => (
                        <tr key={i.id} className="hover:bg-slate-900/10">
                          <td className="p-4">
                            <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                              i.severity === "CRITICAL" ? "bg-rose-500/20 text-rose-400" :
                              i.severity === "HIGH" ? "bg-amber-500/20 text-amber-400" : "bg-slate-800 text-slate-400"
                            }`}>
                              {i.severity}
                            </span>
                          </td>
                          <td className="p-4 font-semibold text-slate-300">{i.type}</td>
                          <td className="p-4 font-mono text-slate-500 text-[10px]">{JSON.stringify(i.payload || {})}</td>
                          <td className="p-4 text-slate-500">{new Date(i.createdAt).toLocaleString()}</td>
                          <td className="p-4 text-slate-400">
                            {i.resolved ? "Resolved" : "Open Alert"}
                          </td>
                          <td className="p-4">
                            {!i.resolved && (
                              <button
                                onClick={() => handleResolveIncident(i.id)}
                                className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-slate-100 rounded transition-all font-semibold"
                              >
                                Resolve
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-500">
                          Zero active billing anomalies or geo-lock bypass alerts detected.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 6: COUNTRY LOCK OVERRIDE */}
          {activeTab === "unlocks" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Unlock Request Card */}
              <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4 h-fit">
                <h3 className="text-sm font-bold text-slate-300">Trigger Country Lock Release</h3>
                <form onSubmit={handleUnlockCountryOverride} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">User ID</label>
                    <input
                      type="text"
                      value={unlockTargetId}
                      onChange={(e) => setUnlockTargetId(e.target.value)}
                      placeholder="e.g. 550e8400-e29b-41d4-a716-446655440000"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Justification Reason</label>
                    <textarea
                      value={unlockReason}
                      onChange={(e) => setUnlockReason(e.target.value)}
                      placeholder="Operational request or account travel..."
                      className="w-full h-24 px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-slate-100 rounded-xl transition-all"
                  >
                    Release country lock status
                  </button>
                </form>

                {unlockStatus && (
                  <p className="text-[10px] text-slate-400 bg-slate-900 p-3 rounded-lg border border-slate-800">
                    {unlockStatus}
                  </p>
                )}
              </div>

              {/* Unlock Logs list */}
              <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-300">Country Lock Audit Logs</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="border-b border-slate-900 text-slate-400 uppercase font-bold text-[10px]">
                      <tr>
                        <th className="pb-3">User Email</th>
                        <th className="pb-3">Locked Country</th>
                        <th className="pb-3">Unlocked By</th>
                        <th className="pb-3">Reason</th>
                        <th className="pb-3">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900/50">
                      {unlockAudits.length > 0 ? (
                        unlockAudits.map((ua) => (
                          <tr key={ua.id} className="text-slate-400">
                            <td className="py-3 font-semibold text-slate-300">{ua.user?.email}</td>
                            <td className="py-3 font-mono">{ua.oldCountry}</td>
                            <td className="py-3">{ua.operator?.fullName}</td>
                            <td className="py-3 italic">"{ua.reason}"</td>
                            <td className="py-3 text-[10px] text-slate-500">{new Date(ua.createdAt).toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-slate-600">
                            No unlock events registered.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: SUBSCRIPTION EVENT LEDGER */}
          {activeTab === "ledger" && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-200">Subscription Lifecycle Event Ledger</h3>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-900/50 border-b border-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="p-4">User</th>
                      <th className="p-4">Event Type</th>
                      <th className="p-4">Status Transition</th>
                      <th className="p-4">Correlation Metadata</th>
                      <th className="p-4">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50">
                    {subscriptionEvents.length > 0 ? (
                      subscriptionEvents.map((e) => (
                        <tr key={e.id} className="hover:bg-slate-900/10">
                          <td className="p-4 text-slate-300">
                            <p className="font-semibold">{e.subscription?.user?.fullName || "N/A"}</p>
                            <p className="text-[10px] text-slate-500">{e.subscription?.user?.email}</p>
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-0.5 bg-indigo-500/10 text-indigo-400 font-mono text-[9px] font-bold rounded-full">
                              {e.eventType}
                            </span>
                          </td>
                          <td className="p-4 font-mono text-slate-400">
                            {e.oldStatus || "NULL"} → {e.newStatus}
                          </td>
                          <td className="p-4 font-mono text-[10px] text-slate-500">
                            {JSON.stringify(e.payload || {})}
                          </td>
                          <td className="p-4 text-slate-500">
                            {new Date(e.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-500">
                          No subscription lifecycle events captured.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: SYSTEM HEALTH */}
          {activeTab === "health" && systemHealth && (
            <div className="space-y-8">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold text-slate-200">ContentPilot Control Center</h3>
                  <p className="text-xs text-slate-500 mt-1">Real-time container health telemetry and DB replication tracking.</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-semibold text-slate-400">Telemetry Active</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* 1. Database Status */}
                <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4 shadow-lg hover:border-slate-700 transition-all duration-300">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="font-bold text-slate-200 flex items-center gap-2">
                      <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                      </svg>
                      Database Infrastructure
                    </h4>
                    <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full">Connected</span>
                  </div>
                  <div className="text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Active Connections</span>
                      <span className="font-mono text-slate-200 font-bold">{systemHealth.database?.activeConnections || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Failed Connections</span>
                      <span className="font-mono text-slate-200 font-bold">{systemHealth.database?.failedConnections || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Applied Migration Version</span>
                      <span className="font-mono text-indigo-400 truncate max-w-[150px]">{systemHealth.database?.migrationVersion || "N/A"}</span>
                    </div>
                  </div>
                </div>

                {/* 2. Queue Telemetry */}
                <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4 shadow-lg hover:border-slate-700 transition-all duration-300">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="font-bold text-slate-200 flex items-center gap-2">
                      <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      Queue State
                    </h4>
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-full">Active</span>
                  </div>
                  <div className="text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Pending Execution</span>
                      <span className="font-mono text-amber-400 font-bold">{systemHealth.queue?.pendingJobs || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Failed Records</span>
                      <span className="font-mono text-rose-400 font-bold">{systemHealth.queue?.failedJobs || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Retry Schedule Count</span>
                      <span className="font-mono text-slate-200 font-bold">{systemHealth.queue?.retryJobs || 0}</span>
                    </div>
                  </div>
                </div>

                {/* 3. Adaptive Worker */}
                <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4 shadow-lg hover:border-slate-700 transition-all duration-300">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="font-bold text-slate-200 flex items-center gap-2">
                      <svg className="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      Queue Worker
                    </h4>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      systemHealth.worker?.status === "HEALTHY" || systemHealth.worker?.status === "RUNNING"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-400"
                    }`}>
                      {systemHealth.worker?.status || "RUNNING"}
                    </span>
                  </div>
                  <div className="text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Polling Interval</span>
                      <span className="font-mono text-slate-200 font-bold">{(systemHealth.queue?.pollingIntervalMs || 5000) / 1000}s</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Jobs Completed</span>
                      <span className="font-mono text-emerald-400 font-bold">{systemHealth.worker?.jobsProcessed || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">DLQ Candidates</span>
                      <span className="font-mono text-rose-500 font-bold">{systemHealth.worker?.dlqCandidates || 0}</span>
                    </div>
                  </div>
                </div>

                {/* 4. Local Storage */}
                <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4 shadow-lg hover:border-slate-700 transition-all duration-300">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="font-bold text-slate-200 flex items-center gap-2">
                      <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                      </svg>
                      Storage Partition
                    </h4>
                    <span className="text-slate-500 text-[10px] font-semibold">Local Disk</span>
                  </div>
                  <div className="text-xs space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Disk Consumption</span>
                      <span className="font-mono text-slate-200 font-bold">{formatStorage(Number(systemHealth.storage?.storageUsedBytes || 0))}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>Capacity Used</span>
                        <span>{systemHealth.storage?.diskUsagePercent || 0}%</span>
                      </div>
                      <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                          style={{ width: `${systemHealth.storage?.diskUsagePercent || 0}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-500 border-t border-slate-900/60 pt-2 text-ellipsis overflow-hidden">
                      <span className="truncate max-w-[135px]" title={systemHealth.storage?.topConsumerEmail}>
                        Top User: {systemHealth.storage?.topConsumerEmail || "N/A"}
                      </span>
                      <span>{formatStorage(Number(systemHealth.storage?.topConsumerBytes || 0))}</span>
                    </div>
                  </div>
                </div>

                {/* 5. OAuth Sync Status */}
                <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4 shadow-lg hover:border-slate-700 transition-all duration-300">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="font-bold text-slate-200 flex items-center gap-2">
                      <svg className="w-4 h-4 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                      </svg>
                      OAuth Gateway
                    </h4>
                    <span className="px-2 py-0.5 bg-sky-500/10 text-sky-400 text-[10px] font-bold rounded-full">Provider API</span>
                  </div>
                  <div className="text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Failed Handshakes</span>
                      <span className="font-mono text-slate-200 font-bold">{systemHealth.oauth?.failedConnections || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Expired Auth Tokens</span>
                      <span className="font-mono text-amber-500 font-bold">{systemHealth.oauth?.expiredTokens || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Reconnection Demands</span>
                      <span className="font-mono text-rose-400 font-bold">{systemHealth.oauth?.reconnectRequired || 0}</span>
                    </div>
                  </div>
                </div>

                {/* 6. Security Event Auditing */}
                <div className="p-6 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-4 shadow-lg hover:border-slate-700 transition-all duration-300">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h4 className="font-bold text-slate-200 flex items-center gap-2">
                      <svg className="w-4 h-4 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Security Analytics
                    </h4>
                    {systemHealth.security?.incidents > 0 ? (
                      <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 text-[10px] font-bold rounded-full animate-pulse">Alert active</span>
                    ) : (
                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full">Secure</span>
                    )}
                  </div>
                  <div className="text-xs space-y-2.5">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Rejected Login Logs</span>
                      <span className="font-mono text-slate-200 font-bold">{systemHealth.security?.failedLogins || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Country Bypass Overrides</span>
                      <span className="font-mono text-indigo-400 font-bold">{systemHealth.security?.countryUnlocks || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Active Unresolved Threats</span>
                      <span className={`font-mono font-bold ${systemHealth.security?.incidents > 0 ? "text-rose-400" : "text-slate-200"}`}>
                        {systemHealth.security?.incidents || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: AUDIT LOGS */}
          {activeTab === "audits" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-4 bg-slate-950 p-4 border border-slate-800 rounded-2xl items-center">
                <input
                  type="text"
                  placeholder="Filter by Actor ID..."
                  value={auditActor}
                  onChange={(e) => setAuditActor(e.target.value)}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="text"
                  placeholder="Filter by Action (e.g. PLAN_CREATED)..."
                  value={auditAction}
                  onChange={(e) => setAuditAction(e.target.value)}
                  className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-slate-900/50 border-b border-slate-800/80 text-[10px] uppercase font-bold text-slate-400">
                    <tr>
                      <th className="p-4">Actor</th>
                      <th className="p-4">Action</th>
                      <th className="p-4">Target Resource</th>
                      <th className="p-4">Metadata</th>
                      <th className="p-4">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/50 text-xs">
                    {auditLogs.length > 0 ? (
                      auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-900/10">
                          <td className="p-4">
                            <p className="font-semibold text-slate-300">{log.actorId}</p>
                            <p className="text-[10px] text-slate-500 font-mono">{log.actorRole}</p>
                          </td>
                          <td className="p-4 font-mono font-bold text-indigo-400">{log.action}</td>
                          <td className="p-4 text-slate-400">
                            {log.resourceType}: <span className="font-mono text-[10px] text-slate-500">{log.resourceId}</span>
                          </td>
                          <td className="p-4 font-mono text-[10px] text-slate-500">{JSON.stringify(log.metadata || {})}</td>
                          <td className="p-4 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-500">
                          No audit log records matching the criteria.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PLAN CONFIGURATION DIALOG */}
      {isPlanModalOpen && editingPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-100">{editingPlan.id ? "Edit Plan Attributes" : "Configure New Plan"}</h3>
              <p className="text-xs text-slate-500">Enforce limits, quotas, regional prices, and flags.</p>
            </div>

            <form onSubmit={handleSavePlan} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Plan Display Name</label>
                  <input
                    type="text"
                    required
                    value={editingPlan.name}
                    onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Plan Code (UPPERCASE)</label>
                  <input
                    type="text"
                    required
                    value={editingPlan.code}
                    onChange={(e) => setEditingPlan({ ...editingPlan, code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingPlan.priceUsd}
                    onChange={(e) => setEditingPlan({ ...editingPlan, priceUsd: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Price (IDR)</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.priceIdr}
                    onChange={(e) => setEditingPlan({ ...editingPlan, priceIdr: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Accounts Quota</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.accountsQuota}
                    onChange={(e) => setEditingPlan({ ...editingPlan, accountsQuota: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Storage Quota (GB)</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.storageQuotaBytesGb}
                    onChange={(e) => setEditingPlan({ ...editingPlan, storageQuotaBytesGb: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-400">Monthly Posts Limit</label>
                  <input
                    type="number"
                    required
                    value={editingPlan.monthlyPosts}
                    onChange={(e) => setEditingPlan({ ...editingPlan, monthlyPosts: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Max Media File Upload Size (MB)</label>
                <input
                  type="number"
                  required
                  value={editingPlan.maxMediaSizeMb}
                  onChange={(e) => setEditingPlan({ ...editingPlan, maxMediaSizeMb: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => setIsPlanModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold border border-slate-800 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-semibold rounded-xl transition-all"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT GATEWAY DIALOG */}
      {isGatewayModalOpen && editingGateway && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-100">{editingGateway.id ? "Edit Gateway Config" : "Configure Payment Gateway"}</h3>
              <p className="text-xs text-slate-500">Configure client key settings (AES Encrypted on DB save).</p>
            </div>

            <form onSubmit={handleSaveGateway} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Provider</label>
                <select
                  value={editingGateway.provider}
                  onChange={(e) => setEditingGateway({ ...editingGateway, provider: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                >
                  <option value="Midtrans">Midtrans (Indonesia)</option>
                  <option value="Xendit">Xendit (Indonesia)</option>
                  <option value="Paddle">Paddle (Global)</option>
                  <option value="Lemonsqueezy">Lemon Squeezy (Global)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Environment</label>
                <select
                  value={editingGateway.environment}
                  onChange={(e) => setEditingGateway({ ...editingGateway, environment: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                >
                  <option value="Sandbox">Sandbox</option>
                  <option value="Production">Production</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">API Key / Client Key</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep existing"
                  value={editingGateway.apiKey}
                  onChange={(e) => setEditingGateway({ ...editingGateway, apiKey: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Client Secret</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep existing"
                  value={editingGateway.secret}
                  onChange={(e) => setEditingGateway({ ...editingGateway, secret: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Webhook Verification Secret</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep existing"
                  value={editingGateway.webhookSecret}
                  onChange={(e) => setEditingGateway({ ...editingGateway, webhookSecret: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Status</label>
                <select
                  value={editingGateway.status}
                  onChange={(e) => setEditingGateway({ ...editingGateway, status: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => setIsGatewayModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold border border-slate-800 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-semibold rounded-xl transition-all"
                >
                  Save Configuration
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ROTATE PLATFORM SECRET DIALOG */}
      {isSecretModalOpen && rotatingSecret && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 w-full max-w-md space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-100">Rotate Platform API Key</h3>
              <p className="text-xs text-slate-500">Provide the updated AI credential values (AES encrypted on save).</p>
            </div>

            <form onSubmit={handleRotateSecret} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Secret Provider</label>
                <select
                  value={rotatingSecret.provider}
                  onChange={(e) => setRotatingSecret({ ...rotatingSecret, provider: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                >
                  <option value="OpenAI">OpenAI API Key</option>
                  <option value="Anthropic">Claude API Key</option>
                  <option value="Meta Ads">Meta Business Token</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Secret Plain Value</label>
                <input
                  type="password"
                  required
                  placeholder="e.g. sk-proj-..."
                  value={rotatingSecret.value}
                  onChange={(e) => setRotatingSecret({ ...rotatingSecret, value: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-200"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-6">
                <button
                  type="button"
                  onClick={() => setIsSecretModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold border border-slate-800 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-slate-100 font-semibold rounded-xl transition-all"
                >
                  Rotate Key Value
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
