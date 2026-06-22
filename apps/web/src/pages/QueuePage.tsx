import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../services/api.service";
import {
  RefreshCw,
  Play,
  XCircle,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileText,
  Activity,
  Server,
  Loader2
} from "lucide-react";

interface QueueJob {
  id: string;
  userId: string;
  postId: string | null;
  destinationId: string | null;
  type: string;
  status: string;
  payload: any;
  scheduledAtUtc: string;
  startedAt: string | null;
  finishedAt: string | null;
  retryCount: number;
  maxRetry: number;
  lastError: string | null;
  errorCode: string | null;
  errorCategory: string | null;
  idempotencyKey: string;
  createdAt: string;
  updatedAt: string;
}

interface QueueStats {
  pendingJobs: number;
  processingJobs: number;
  successJobs: number;
  failedJobs: number;
  retryingJobs: number;
  cancelledJobs: number;
  averageProcessingTime: number;
  P50ProcessingTime: number;
  P95ProcessingTime: number;
  P99ProcessingTime: number;
  queueLatency: number;
  publishedToday: number;
  healthStatus: "HEALTHY" | "DEGRADED" | "FAILED";
  lastWorkerRun: string | null;
  lastSuccessfulPublish: string | null;
  failedJobRate: number;
  lastPollingInterval: number;
}

export const QueuePage: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedJob, setSelectedJob] = useState<QueueJob | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{ id: string; action: "retry" | "cancel" } | null>(null);

  // Fetch Jobs List
  const { data: jobs = [], isLoading: isLoadingJobs, refetch: refetchJobs } = useQuery<QueueJob[]>({
    queryKey: ["queue", "list"],
    queryFn: () => api.get("queue"),
    refetchInterval: 15000, // Refresh every 15s
  });

  // Fetch Stats & Health
  const { data: stats, isLoading: isLoadingStats, refetch: refetchStats } = useQuery<QueueStats>({
    queryKey: ["queue", "stats"],
    queryFn: () => api.get("queue/stats"),
    refetchInterval: 15000,
  });

  // Retry Mutation
  const retryMutation = useMutation({
    mutationFn: (id: string) => api.post(`queue/${id}/retry`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["queue"] });
      setConfirmAction(null);
    },
    onError: (err: any) => {
      alert(`Retry failed: ${err.message}`);
      setConfirmAction(null);
    }
  });

  // Cancel Mutation
  const cancelMutation = useMutation({
    mutationFn: (id: string) => api.post(`queue/${id}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["queue"] });
      setConfirmAction(null);
    },
    onError: (err: any) => {
      alert(`Cancellation failed: ${err.message}`);
      setConfirmAction(null);
    }
  });

  const { data: detailedJob, isLoading: isLoadingDetail } = useQuery<any>({
    queryKey: ["queue", "detail", selectedJob?.id],
    queryFn: () => api.get(`queue/${selectedJob?.id}`),
    enabled: !!selectedJob?.id && showDetailModal,
  });

  const handleRefreshAll = () => {
    refetchJobs();
    refetchStats();
  };

  const openDetailModal = (job: QueueJob) => {
    setSelectedJob(job);
    setShowDetailModal(true);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "SUCCESS":
        return (
          <span className="flex items-center space-x-1 w-fit px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-full border border-emerald-200 dark:border-emerald-900/50">
            <CheckCircle2 className="h-3 w-3" />
            <span>Success</span>
          </span>
        );
      case "PROCESSING":
        return (
          <span className="flex items-center space-x-1 w-fit px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-full border border-indigo-200 dark:border-indigo-900/50 animate-pulse">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Processing</span>
          </span>
        );
      case "PENDING":
        return (
          <span className="flex items-center space-x-1 w-fit px-2 py-0.5 bg-slate-50 dark:bg-slate-900/30 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-full border border-slate-200 dark:border-slate-800">
            <Clock className="h-3 w-3" />
            <span>Pending</span>
          </span>
        );
      case "FAILED":
        return (
          <span className="flex items-center space-x-1 w-fit px-2 py-0.5 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 text-xs font-bold rounded-full border border-rose-200 dark:border-rose-900/50">
            <AlertCircle className="h-3 w-3" />
            <span>Failed</span>
          </span>
        );
      case "RETRYING":
        return (
          <span className="flex items-center space-x-1 w-fit px-2 py-0.5 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-full border border-amber-200 dark:border-amber-900/50 animate-pulse">
            <RefreshCw className="h-3 w-3 animate-spin" />
            <span>Retrying</span>
          </span>
        );
      case "CANCELLED":
        return (
          <span className="flex items-center space-x-1 w-fit px-2 py-0.5 bg-slate-100 dark:bg-slate-900 text-slate-400 text-xs font-bold rounded-full border border-slate-200 dark:border-slate-800">
            <XCircle className="h-3 w-3" />
            <span>Cancelled</span>
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-slate-100 text-slate-800 text-xs font-bold rounded-full">
            {status}
          </span>
        );
    }
  };

  const getHealthBadge = (health: string) => {
    switch (health) {
      case "HEALTHY":
        return (
          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-xs font-black rounded-md border border-emerald-500/25 uppercase">
            HEALTHY
          </span>
        );
      case "DEGRADED":
        return (
          <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 text-xs font-black rounded-md border border-amber-500/25 uppercase">
            DEGRADED
          </span>
        );
      case "FAILED":
        return (
          <span className="px-2 py-0.5 bg-rose-500/10 text-rose-400 text-xs font-black rounded-md border border-rose-500/25 uppercase">
            CRITICAL
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 bg-slate-500/10 text-slate-400 text-xs font-black rounded-md border border-slate-500/25 uppercase">
            UNKNOWN
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Publishing Queue</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Monitor real-time task executions, background worker heartbeat telemetry, and failed jobs.
          </p>
        </div>
        <button
          onClick={handleRefreshAll}
          className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-xs font-semibold shadow-sm"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Main Grid: Health Widget + Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* WorkerHealthWidget */}
        <div className="p-6 bg-slate-900 text-white rounded-xl border border-slate-800 shadow-lg space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400 flex items-center space-x-2">
                <Server className="h-3.5 w-3.5 text-indigo-400" />
                <span>Queue Poller Telemetry</span>
              </span>
              {stats ? getHealthBadge(stats.healthStatus) : <Loader2 className="h-4 w-4 animate-spin text-slate-400" />}
            </div>
            <div className="border-t border-slate-800 my-2"></div>
            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">Heartbeat</span>
                <span className="text-xs font-mono font-bold text-slate-100">
                  {stats?.lastWorkerRun ? new Date(stats.lastWorkerRun).toLocaleTimeString() : "Never run"}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-semibold uppercase">Last Publish</span>
                <span className="text-xs font-mono font-bold text-slate-100">
                  {stats?.lastSuccessfulPublish ? new Date(stats.lastSuccessfulPublish).toLocaleTimeString() : "None today"}
                </span>
              </div>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
            <span className="text-xs text-slate-400 font-semibold">Failed Job Rate:</span>
            <span className={`text-xs font-black ${stats && stats.failedJobRate > 25 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {stats?.failedJobRate ? `${stats.failedJobRate.toFixed(1)}%` : "0.0%"}
            </span>
          </div>
        </div>

        {/* QueueStatsCards */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Pending Tasks</span>
            <div className="mt-2">
              <p className="text-3xl font-black text-slate-800 dark:text-slate-100">
                {isLoadingStats ? "-" : stats?.pendingJobs || 0}
              </p>
            </div>
          </div>
          <div className="p-5 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Failed Tasks</span>
            <div className="mt-2">
              <p className="text-3xl font-black text-rose-500">
                {isLoadingStats ? "-" : stats?.failedJobs || 0}
              </p>
            </div>
          </div>
          <div className="p-5 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Published Today</span>
            <div className="mt-2">
              <p className="text-3xl font-black text-emerald-500">
                {isLoadingStats ? "-" : stats?.publishedToday || 0}
              </p>
            </div>
          </div>
          <div className="p-5 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Avg Exec Speed</span>
            <div className="mt-2">
              <p className="text-2xl font-black text-slate-800 dark:text-slate-100">
                {isLoadingStats ? "-" : `${stats?.averageProcessingTime?.toFixed(1) || 0}s`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Latency Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Queue Latency</span>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
              {stats.queueLatency ? `${stats.queueLatency.toFixed(2)}s` : "0.00s"}
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">P50 Speed</span>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
              {stats.P50ProcessingTime ? `${stats.P50ProcessingTime.toFixed(1)}s` : "0.0s"}
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">P95 Speed</span>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-100 mt-1">
              {stats.P95ProcessingTime ? `${stats.P95ProcessingTime.toFixed(1)}s` : "0.0s"}
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">P99 Speed</span>
            <p className="text-xl font-bold text-rose-500 mt-1">
              {stats.P99ProcessingTime ? `${stats.P99ProcessingTime.toFixed(1)}s` : "0.0s"}
            </p>
          </div>
          <div className="p-4 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Polling Loop</span>
            <p className="text-xl font-bold text-indigo-500 mt-1">
              {stats.lastPollingInterval ? `${(stats.lastPollingInterval / 1000).toFixed(0)}s` : "30s"}
            </p>
          </div>
        </div>
      )}

      {/* QueueTable */}
      <div className="bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50 dark:bg-slate-900/20">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center space-x-2">
            <Activity className="h-4 w-4 text-indigo-500" />
            <span>Active Queue Registry</span>
          </h3>
          <span className="text-xs text-slate-400 font-semibold">{jobs.length} jobs retrieved</span>
        </div>

        {isLoadingJobs ? (
          <div className="py-12 flex flex-col justify-center items-center space-y-3 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
            <span className="text-sm font-semibold">Querying queue records...</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="py-12 text-center border-t border-slate-100 dark:border-slate-900 bg-slate-50/20">
            <p className="text-sm text-slate-500 italic">No job records found in your queue.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-slate-50 dark:bg-slate-900/40 text-slate-400 text-xs font-extrabold uppercase border-b border-slate-100 dark:border-slate-900">
                <tr>
                  <th className="p-4">Job Type / ID</th>
                  <th className="p-4">Scheduled For</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Retries</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-900">
                {jobs.map((job) => (
                  <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-4 flex flex-col">
                      <span className="font-bold text-slate-700 dark:text-slate-200 text-xs">
                        {job.type}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {job.id}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {new Date(job.scheduledAtUtc).toLocaleString()}
                      </span>
                    </td>
                    <td className="p-4">
                      {getStatusBadge(job.status)}
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                        {job.retryCount} / {job.maxRetry}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => openDetailModal(job)}
                        className="p-1 px-2.5 text-xs font-bold bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                      >
                        Details
                      </button>
                      {(job.status === "FAILED" || job.status === "CANCELLED") && (
                        <button
                          onClick={() => setConfirmAction({ id: job.id, action: "retry" })}
                          className="p-1 px-2.5 text-xs font-bold bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 rounded hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors"
                        >
                          Retry
                        </button>
                      )}
                      {(job.status === "PENDING" || job.status === "RETRYING") && (
                        <button
                          onClick={() => setConfirmAction({ id: job.id, action: "cancel" })}
                          className="p-1 px-2.5 text-xs font-bold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QueueJobDetail Modal/Drawer */}
      {showDetailModal && selectedJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50 dark:bg-slate-900/40">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Task Inspector</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">{selectedJob.id}</p>
              </div>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
              {isLoadingDetail ? (
                <div className="py-12 flex flex-col justify-center items-center space-y-3 text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                  <span className="text-sm font-semibold">Loading execution details and timeline...</span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Idempotency Key</span>
                      <span className="text-xs font-mono text-slate-700 dark:text-slate-300 break-all">
                        {detailedJob?.destination?.idempotencyKey || selectedJob.idempotencyKey || "N/A"}
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg flex flex-col justify-center">
                      <span className="text-[10px] text-slate-400 block font-bold uppercase">Lifecycle State</span>
                      <div className="mt-1">{getStatusBadge(selectedJob.status)}</div>
                    </div>
                  </div>

                  {/* Publishing Specific Observability Details */}
                  {detailedJob?.destination && (
                    <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-4 border border-slate-200 dark:border-slate-800">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Publishing Engine Telemetry</h4>
                      <div className="grid grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-slate-400 font-semibold block">Publish Attempt:</span>
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            {detailedJob.destination.publishAttempt}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold block">Provider Latency:</span>
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            {detailedJob.destination.providerLatencyMs !== null && detailedJob.destination.providerLatencyMs !== undefined
                              ? `${detailedJob.destination.providerLatencyMs} ms`
                              : "N/A"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold block">Published At:</span>
                          <span className="font-bold text-slate-700 dark:text-slate-200">
                            {detailedJob.destination.publishedAt
                              ? new Date(detailedJob.destination.publishedAt).toLocaleString()
                              : "Not published"}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedJob.lastError && (
                    <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 rounded-lg space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] uppercase font-black text-rose-500 flex items-center space-x-1">
                          <AlertCircle className="h-3.5 w-3.5" />
                          <span>Last Runtime Execution Failure</span>
                        </span>
                        {selectedJob.errorCategory && (
                          <span className="px-2 py-0.5 bg-rose-100 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-[10px] font-bold rounded">
                            {selectedJob.errorCategory}
                          </span>
                        )}
                      </div>
                      {selectedJob.errorCode && (
                        <div className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                          Error Code: <span className="font-bold text-slate-700 dark:text-slate-300">{selectedJob.errorCode}</span>
                        </div>
                      )}
                      <pre className="text-xs text-rose-600 dark:text-rose-400 font-mono whitespace-pre-wrap leading-relaxed">
                        {selectedJob.lastError}
                      </pre>
                    </div>
                  )}

                  {/* Publishing Timeline Events Auditing */}
                  {detailedJob?.destination?.publishTimelineEvents && detailedJob.destination.publishTimelineEvents.length > 0 && (
                    <div className="space-y-3">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Publishing Audit Timeline</span>
                      <div className="relative pl-4 space-y-4 border-l border-slate-200 dark:border-slate-800">
                        {detailedJob.destination.publishTimelineEvents.map((evt: any) => (
                          <div key={evt.id} className="relative text-xs">
                            <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-indigo-600 border-2 border-white dark:border-slate-950"></span>
                            <div className="flex justify-between items-center font-bold text-slate-700 dark:text-slate-200">
                              <span className="text-xs">{evt.eventType}</span>
                              <span className="text-[9px] text-slate-400 font-mono">
                                {new Date(evt.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 mt-1">{evt.message}</p>
                            {evt.metadata && (
                              <pre className="mt-1 p-2 bg-slate-900/50 text-slate-400 dark:text-slate-300 rounded text-[10px] font-mono overflow-x-auto max-h-24">
                                {JSON.stringify(evt.metadata, null, 2)}
                              </pre>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {detailedJob?.destination?.providerResponse && (
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Provider Raw Response</span>
                      <pre className="p-3 bg-slate-900 text-slate-300 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre-wrap max-h-40 border border-slate-800">
                        {JSON.stringify(detailedJob.destination.providerResponse, null, 2)}
                      </pre>
                    </div>
                  )}

                  {detailedJob?.destination?.providerMetadata && (
                    <div className="space-y-2">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Provider Metadata</span>
                      <pre className="p-3 bg-slate-900 text-slate-300 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre-wrap max-h-40 border border-slate-800">
                        {JSON.stringify(detailedJob.destination.providerMetadata, null, 2)}
                      </pre>
                    </div>
                  )}

                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold uppercase flex items-center space-x-1">
                      <FileText className="h-3.5 w-3.5" />
                      <span>Payload Metadata Parameters</span>
                    </span>
                    <pre className="p-4 bg-slate-900 text-slate-300 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre-wrap max-h-48 border border-slate-800">
                      {JSON.stringify(selectedJob.payload, null, 2)}
                    </pre>
                  </div>

                  <div className="grid grid-cols-3 gap-4 border-t border-slate-100 dark:border-slate-900 pt-4 text-xs">
                    <div>
                      <span className="text-slate-400 font-semibold block">Scheduled At:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {new Date(selectedJob.scheduledAtUtc).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block">Started At:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {selectedJob.startedAt ? new Date(selectedJob.startedAt).toLocaleString() : "-"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-semibold block">Finished At:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {selectedJob.finishedAt ? new Date(selectedJob.finishedAt).toLocaleString() : "-"}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-900 flex justify-end space-x-3">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-slate-100 dark:border-slate-900 bg-slate-50 dark:bg-slate-900/40">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white capitalize">
                Confirm Task {confirmAction.action}
              </h3>
            </div>
            
            <div className="p-6">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Are you sure you want to {confirmAction.action} queue job <span className="font-mono text-slate-800 dark:text-slate-200">{confirmAction.id}</span>? 
                This action is written directly to the PostgreSQL Queue Engine state logs.
              </p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-900 flex justify-end space-x-3 text-xs">
              <button
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (confirmAction.action === "retry") {
                    retryMutation.mutate(confirmAction.id);
                  } else {
                    cancelMutation.mutate(confirmAction.id);
                  }
                }}
                disabled={retryMutation.isPending || cancelMutation.isPending}
                className={`px-4 py-2 text-white font-semibold rounded-lg shadow-sm transition-colors flex items-center space-x-1 ${
                  confirmAction.action === "retry"
                    ? "bg-indigo-600 hover:bg-indigo-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {(retryMutation.isPending || cancelMutation.isPending) && (
                  <Loader2 className="h-3 w-3 animate-spin" />
                )}
                <span>Confirm</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
