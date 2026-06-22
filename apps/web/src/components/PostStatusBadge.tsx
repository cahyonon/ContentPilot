import React from "react";

interface PostStatusBadgeProps {
  status: string;
}

export const PostStatusBadge: React.FC<PostStatusBadgeProps> = ({ status }) => {
  const normalized = status.toUpperCase();

  let styles = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

  switch (normalized) {
    case "DRAFT":
      styles = "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800/50";
      break;
    case "READY":
      styles = "bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950/30 dark:text-cyan-400 dark:border-cyan-800/50";
      break;
    case "SCHEDULED":
      styles = "bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-400 dark:border-indigo-800/50";
      break;
    case "QUEUED":
      styles = "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/50";
      break;
    case "PUBLISHING":
      styles = "bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-400 dark:border-yellow-800/50 animate-pulse";
      break;
    case "PUBLISHED":
      styles = "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800/50";
      break;
    case "PARTIAL_FAILED":
      styles = "bg-orange-50 text-orange-700 border border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800/50";
      break;
    case "FAILED":
      styles = "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-800/50";
      break;
    case "CANCELLED":
      styles = "bg-zinc-50 text-zinc-700 border border-zinc-200 dark:bg-zinc-950/30 dark:text-zinc-400 dark:border-zinc-800/50";
      break;
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${styles}`}>
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current"></span>
      {normalized}
    </span>
  );
};
