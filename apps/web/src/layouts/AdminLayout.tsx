import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { ShieldAlert, LogOut, ArrowLeft } from "lucide-react";

export const AdminLayout: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-slate-900 text-slate-100">
      {/* Admin Header */}
      <header className="h-16 border-b border-slate-800 bg-slate-950 flex items-center justify-between px-6">
        <div className="flex items-center space-x-3">
          <ShieldAlert className="h-6 w-6 text-red-500" />
          <span className="font-extrabold text-lg text-slate-50">ContentPilot Superadmin Portal</span>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center space-x-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to App</span>
          </button>
          
          <button
            onClick={() => navigate("/login")}
            className="flex items-center space-x-2 text-sm bg-red-900/30 text-red-400 hover:bg-red-900/50 hover:text-red-300 px-3 py-1.5 rounded-lg border border-red-800/40 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Admin Content */}
      <main className="flex-1 overflow-y-auto p-8 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  );
};
