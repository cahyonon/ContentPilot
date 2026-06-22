import React from "react";

export const AuditPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Audit Logs</h1>
        <p className="text-sm text-slate-500">Security event audits, login monitors, and settings change histories.</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 text-xs uppercase font-bold text-slate-500">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">Action</th>
              <th className="p-4">Details</th>
              <th className="p-4">Risk Level</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            <tr className="hover:bg-slate-50 dark:hover:bg-slate-900/50">
              <td className="p-4 text-xs text-slate-400">2026-06-20 07:51:24</td>
              <td className="p-4 font-semibold">User Login</td>
              <td className="p-4 text-slate-500">Authenticated successfully via password login (IP: 127.0.0.1)</td>
              <td className="p-4">
                <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-semibold rounded-full">Low</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
