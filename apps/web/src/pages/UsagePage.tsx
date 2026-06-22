import React from "react";

export const UsagePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Usage Metrics</h1>
        <p className="text-sm text-slate-500">Track API usage, account limits, and workspace quotas.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6 space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-semibold">
            <span>Linked Social Accounts</span>
            <span>4 / 5 Channels</span>
          </div>
          <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full" style={{ width: "80%" }}></div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-sm font-semibold">
            <span>AI Assist synthesis counts</span>
            <span>45 / 100 runs</span>
          </div>
          <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-600 rounded-full" style={{ width: "45%" }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};
