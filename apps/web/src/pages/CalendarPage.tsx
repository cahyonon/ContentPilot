import React from "react";

export const CalendarPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Calendar Grid</h1>
        <p className="text-sm text-slate-500">Plan and coordinate scheduled social media publications.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <span className="font-bold text-lg">June 2026</span>
          <div className="flex space-x-2">
            <button className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs font-semibold">Prev</button>
            <button className="px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-lg text-xs font-semibold">Next</button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 mb-2">
          <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
        </div>
        <div className="grid grid-cols-7 gap-2 aspect-[4/3] border-t border-slate-200 dark:border-slate-700 pt-2">
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} className="min-h-16 p-1 border border-slate-100 dark:border-slate-900 rounded bg-slate-50/50 dark:bg-slate-900/30 text-left text-xs">
              <span className="font-semibold">{i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
