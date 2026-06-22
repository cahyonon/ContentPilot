import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  Calendar, 
  ListOrdered, 
  Share2, 
  Image as ImageIcon, 
  FileText, 
  BarChart3, 
  CreditCard, 
  History, 
  Settings, 
  ShieldAlert, 
  Sparkles, 
  LogOut 
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Calendar", path: "/calendar", icon: Calendar },
    { label: "Queue Monitor", path: "/queue", icon: ListOrdered },
    { label: "Social Accounts", path: "/social", icon: Share2 },
    { label: "Gallery", path: "/gallery", icon: ImageIcon },
    { label: "Posts List", path: "/posts", icon: FileText },
    { label: "Usage Metrics", path: "/usage", icon: BarChart3 },
    { label: "Subscription", path: "/subscription", icon: CreditCard },
    { label: "Billing & Invoices", path: "/billing", icon: FileText },
    { label: "Audit Logs", path: "/audit", icon: History },
    { label: "Settings", path: "/settings", icon: Settings },
    { label: "Superadmin", path: "/admin", icon: ShieldAlert },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between p-4">
        <div className="space-y-6">
          <div className="flex items-center space-x-2 px-2">
            <Sparkles className="h-6 w-6 text-indigo-600" />
            <span className="font-extrabold text-xl bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              ContentPilot
            </span>
          </div>
          
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className="flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={() => navigate("/wizard")}
            className="w-full flex items-center justify-center space-x-2 py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-md transition-colors"
          >
            <span>Create Post Wizard</span>
          </button>
          
          <button
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-slate-500 hover:text-slate-950 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-lg transition-all"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
};
