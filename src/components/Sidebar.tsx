"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./RoleProtection";
import { 
  LayoutDashboard, 
  Users, 
  Terminal, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Activity, 
  Key, 
  Cpu, 
  CreditCard,
  Database,
} from "lucide-react";

interface SidebarProps {
  role: "admin" | "user";
}

export default function Sidebar({ role }: SidebarProps) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Define navigation items based on user role
  const adminNav = [
    { name: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "User Directory", path: "/admin/users", icon: Users },
    { name: "Database Engine", path: "/admin/database", icon: Database },
    { name: "Security Audit Logs", path: "/admin/logs", icon: Terminal },
    { name: "System Metrics", path: "/admin/metrics", icon: Activity },
    { name: "Platform Settings", path: "/admin/settings", icon: Settings },
  ];

  const userNav = [
    { name: "My Dashboard", path: "/user/dashboard", icon: LayoutDashboard },
    { name: "API Key Manager", path: "/user/api-keys", icon: Key },
    { name: "Workspace Integrations", path: "/user/integrations", icon: Cpu },
    { name: "Plans & Billing", path: "/user/billing", icon: CreditCard },
    { name: "Account Settings", path: "/user/settings", icon: Settings },
  ];

  const currentNav = role === "admin" ? adminNav : userNav;

  const toggleSidebar = () => setIsOpen(!isOpen);

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800/80 shadow-sm dark:shadow-none">
      {/* Brand Header */}
      <div className="flex items-center space-x-3 px-6 py-5 border-b border-slate-100 dark:border-slate-800/60">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md shadow-blue-500/20">
          <Activity className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 className="text-lg font-bold font-sans tracking-tight bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
            AegisSaaS
          </h1>
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 tracking-wider">
            {role === "admin" ? "ENTERPRISE CONSOLE" : "DEVELOPER PLATFORM"}
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {currentNav.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.path}
              onClick={() => setIsOpen(false)}
              id={`sidebar-link-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
              className={`flex items-center space-x-2.5 px-3.5 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 hover:text-blue-600 dark:hover:text-blue-400"
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? "text-blue-600 dark:text-blue-400" : "text-slate-500 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400"
              }`} />
              <span>{item.name}</span>
              {isActive && (
                <div className="ml-auto w-1 h-1 rounded-full bg-blue-600 dark:bg-blue-400" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Session Profile Section */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/40">
        <div className="flex items-center space-x-3 p-2 rounded-lg bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/30 shadow-sm dark:shadow-none mb-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold border border-slate-200 dark:border-slate-700 font-mono text-sm uppercase">
              {user?.name ? user.name.substring(0, 2) : user?.email.substring(0, 2)}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white dark:border-[#0b0f19] rounded-full" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {user?.name || "Premium User"}
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate font-mono">
              {user?.email}
            </p>
          </div>
          <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
            role === "admin" 
              ? "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20" 
              : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20"
          }`}>
            {role.toUpperCase()}
          </span>
        </div>

        <button
          onClick={logout}
          id="btn-sidebar-logout"
          className="flex items-center justify-center space-x-2.5 w-full py-2.5 px-4 rounded-lg bg-white hover:bg-red-50 text-slate-600 hover:text-red-600 border border-slate-200 hover:border-red-200 dark:bg-slate-900 dark:hover:bg-red-950/40 dark:text-slate-400 dark:hover:text-red-400 dark:border-slate-800/50 dark:hover:border-red-900/30 transition-all duration-200 text-xs font-semibold shadow-sm dark:shadow-none"
        >
          <LogOut className="w-4 h-4" />
          <span>Terminate Session</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Menu Trigger */}
      <div className="lg:hidden flex items-center justify-between px-6 py-4 bg-white dark:bg-[#0b0f19] border-b border-slate-200 dark:border-slate-800/80 text-slate-900 dark:text-white w-full sticky top-0 z-50 shadow-sm dark:shadow-none">
        <div className="flex items-center space-x-2.5">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-600">
            <Activity className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold tracking-tight text-md">AegisSaaS</span>
        </div>
        <button
          onClick={toggleSidebar}
          id="btn-mobile-sidebar-toggle"
          className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors duration-150"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Desktop Persistent Drawer */}
      <aside className="hidden lg:block w-64 h-screen fixed top-0 left-0 flex-shrink-0 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Slide-In Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          {/* Overlay backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={toggleSidebar}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full h-full animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
