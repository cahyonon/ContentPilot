import React from "react";
import { useDashboard } from "../hooks/useDashboard";
import { usePlans } from "../hooks/usePlans";
import { useAuthStore } from "../stores/auth.store";
import { Link } from "react-router-dom";
import { Sparkles, History, AlertCircle, CheckCircle2, RefreshCw } from "lucide-react";

export const DashboardPage: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const { summary, upcoming, health, isLoadingSummary, refetchSummary } = useDashboard();
  const { currentPlan } = usePlans();

  const formatBytes = (bytes: number) => {
    if (!bytes) return "0 MB";
    const mb = bytes / (1024 * 1024);
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(1)} GB`;
  };

  const getStorageQuotaText = () => {
    if (!currentPlan) return "Unlimited";
    return formatBytes(currentPlan.storageQuotaBytes);
  };

  const getAccountsQuotaText = () => {
    if (!currentPlan) return "5";
    return currentPlan.accountsQuota.toString();
  };

  const storagePercentage =
    summary && currentPlan
      ? Math.min(100, (summary.storageUsageBytes / currentPlan.storageQuotaBytes) * 100)
      : 0;

  const accountsPercentage =
    summary && currentPlan
      ? Math.min(100, (summary.socialAccountsCount / currentPlan.accountsQuota) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard Overview</h1>
          <p className="text-sm text-slate-500">Monitor post execution, channel statuses, and workspace usage.</p>
        </div>
        <button
          onClick={() => refetchSummary()}
          className="flex items-center space-x-2 px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors text-xs font-semibold"
        >
          <RefreshCw className="h-3 w-3" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 relative overflow-hidden">
          <span className="text-xs font-semibold uppercase text-slate-400">Total Posts Executed</span>
          <p className="text-3xl font-extrabold text-slate-800 dark:text-white">
            {isLoadingSummary ? (
              <span className="inline-block w-16 h-8 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></span>
            ) : (
              (summary?.posts?.published || 0) + (summary?.posts?.failed || 0)
            )}
          </p>
          <div className="text-xs text-slate-500 flex flex-wrap gap-x-3 gap-y-1">
            <span className="text-emerald-500 font-semibold">{summary?.posts?.published || 0} Sent</span>
            <span className="text-red-500 font-semibold">{summary?.posts?.failed || 0} Failed</span>
            <span className="text-indigo-500 font-semibold">{summary?.posts?.scheduled || 0} Scheduled</span>
            <span className="text-slate-500 font-semibold">{summary?.posts?.draft || 0} Drafts</span>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 relative overflow-hidden">
          <span className="text-xs font-semibold uppercase text-slate-400">Active Social Channels</span>
          <p className="text-3xl font-extrabold text-slate-800 dark:text-white">
            {isLoadingSummary ? (
              <span className="inline-block w-16 h-8 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></span>
            ) : (
              `${summary?.socialAccountsCount || 0} / ${getAccountsQuotaText()}`
            )}
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5">
            <div
              className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${accountsPercentage}%` }}
            ></div>
          </div>
        </div>

        <div className="p-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 relative overflow-hidden">
          <span className="text-xs font-semibold uppercase text-slate-400">Storage Used</span>
          <p className="text-3xl font-extrabold text-slate-800 dark:text-white">
            {isLoadingSummary ? (
              <span className="inline-block w-24 h-8 bg-slate-200 dark:bg-slate-800 animate-pulse rounded"></span>
            ) : (
              `${formatBytes(summary?.storageUsageBytes || 0)} / ${getStorageQuotaText()}`
            )}
          </p>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-1.5">
            <div
              className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${storagePercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Queue Metrics Sub-grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="text-center space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400">Pending Jobs</span>
          <p className="text-lg font-black text-slate-700 dark:text-slate-200">{summary?.queue?.pending || 0}</p>
        </div>
        <div className="text-center space-y-1 border-l border-slate-200 dark:border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-400">Failed Jobs</span>
          <p className="text-lg font-black text-rose-500">{summary?.queue?.failed || 0}</p>
        </div>
        <div className="text-center space-y-1 border-l border-slate-200 dark:border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-400">Published Today</span>
          <p className="text-lg font-black text-emerald-500">{summary?.queue?.publishedToday || 0}</p>
        </div>
        <div className="text-center space-y-1 border-l border-slate-200 dark:border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-400">Retrying Jobs</span>
          <p className="text-lg font-black text-amber-500">{summary?.queue?.retrying || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Queue */}
        <div className="lg:col-span-2 p-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center space-x-2">
              <span>Upcoming Queue Jobs</span>
              <span className="text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full">
                {upcoming.length} Jobs
              </span>
            </h2>

            {upcoming.length === 0 ? (
              <div className="text-sm text-slate-500 italic py-8 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
                No enqueued posts scheduled for the next 24 hours.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-900">
                {upcoming.map((post: any) => (
                  <div key={post.id} className="py-3 flex items-start justify-between space-x-4">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-1">
                        {post.caption}
                      </p>
                      <div className="flex items-center space-x-2 text-xs text-slate-500">
                        <span className="bg-slate-100 dark:bg-slate-900 px-1.5 py-0.5 rounded font-mono uppercase text-[10px]">
                          {post.status}
                        </span>
                        <span>•</span>
                        <span>Scheduled: {new Date(post.scheduledAt).toLocaleString()}</span>
                      </div>
                    </div>
                    {post.mediaUrl && (
                      <img
                        src={post.mediaUrl}
                        alt="Media Preview"
                        className="h-10 w-10 object-cover rounded-lg border border-slate-100 dark:border-slate-800"
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-900 flex justify-end">
            <Link to="/queue" className="text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400">
              View Complete Queue →
            </Link>
          </div>
        </div>

        {/* Integration Services Health */}
        <div className="p-6 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Channel Health</h2>
          
          <div className="space-y-3">
            {health?.services ? (
              Object.entries(health.services).map(([service, status]) => (
                <div key={service} className="flex justify-between items-center py-2 px-3 bg-slate-50 dark:bg-slate-900/40 rounded-lg">
                  <span className="text-xs font-semibold capitalize text-slate-700 dark:text-slate-300">
                    {service} Gateway
                  </span>
                  <div className="flex items-center space-x-1">
                    {status === "UP" ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        <span className="text-[10px] font-bold text-emerald-500 uppercase">Active</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-3.5 w-3.5 text-rose-500" />
                        <span className="text-[10px] font-bold text-rose-500 uppercase">Down</span>
                      </>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-slate-400">
                Checking channel telemetry...
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
