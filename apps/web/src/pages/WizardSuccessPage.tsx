import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export const WizardSuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const status = searchParams.get("status") || "scheduled";

  return (
    <div className="max-w-md mx-auto text-center py-16 px-4 space-y-6">
      <div className="w-16 h-16 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 rounded-full flex items-center justify-center text-3xl font-bold mx-auto border-2 border-emerald-500 shadow-sm animate-bounce">
        ✓
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          {status === "draft" ? "Draft Saved!" : "Post Scheduled Successfully!"}
        </h1>
        <p className="text-sm text-slate-500 max-w-sm mx-auto">
          {status === "draft"
            ? "Your post campaign is saved as a Draft. You can complete and schedule it at any time."
            : "Your post is queued for automated publishing to target networks."}
        </p>
      </div>

      <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-700/60 text-xs text-left space-y-2">
        <p className="font-bold text-slate-700 dark:text-slate-350">What's Next?</p>
        <p className="text-slate-500 leading-relaxed">
          The publishing service (Sprint 06 background queue executor) will evaluate this post at the designated scheduled timestamp and deliver updates to your connected accounts.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
        <button
          onClick={() => navigate("/posts")}
          className="px-5 py-2.5 bg-indigo-605 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm transition"
        >
          View Posts list
        </button>
        <button
          onClick={() => navigate("/calendar")}
          className="px-5 py-2.5 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800 dark:text-white rounded-xl text-xs font-bold transition"
        >
          View Calendar
        </button>
        <button
          onClick={() => navigate("/wizard")}
          className="px-5 py-2.5 bg-slate-150 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-bold transition"
        >
          Create Another Post
        </button>
      </div>
    </div>
  );
};
