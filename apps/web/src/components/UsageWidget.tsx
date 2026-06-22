import React from "react";
import { AlertTriangle } from "lucide-react";

interface UsageWidgetProps {
  usedBytes: number;
  limitBytes: number;
  percentage: number;
}

export const UsageWidget: React.FC<UsageWidgetProps> = ({
  usedBytes,
  limitBytes,
  percentage,
}) => {
  const formatBytes = (bytes: number) => {
    if (!bytes) return "0 MB";
    const mb = bytes / (1024 * 1024);
    if (mb < 1024) return `${mb.toFixed(1)} MB`;
    return `${(mb / 1024).toFixed(1)} GB`;
  };

  const getPercentageColor = (pct: number) => {
    if (pct > 90) return "bg-red-500";
    if (pct > 75) return "bg-amber-500";
    return "bg-indigo-600";
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 flex-1">
          <div className="flex justify-between items-center text-sm font-semibold text-slate-700 dark:text-slate-200">
            <span>Storage Utilization</span>
            <span>
              {formatBytes(usedBytes)} of {formatBytes(limitBytes)} used ({percentage}%)
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${getPercentageColor(percentage)}`}
              style={{ width: `${Math.min(100, percentage)}%` }}
            />
          </div>
        </div>

        {percentage >= 85 && (
          <div className="flex items-center gap-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 p-3.5 rounded-xl md:max-w-md shrink-0">
            <AlertTriangle className="text-amber-500 shrink-0" size={20} />
            <div className="text-xs text-amber-800 dark:text-amber-300">
              <span className="font-semibold block">Storage usage is critical!</span>
              You are approaching your plan storage quota. Please delete obsolete media or upgrade package.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
