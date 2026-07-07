import { Bell, Search, Shield, ChevronDown, Sparkles, Sun, Moon } from "lucide-react";
import { useAuth } from "./RoleProtection";

interface HeaderProps {
  title: string;
  description?: string;
}

export default function Header({ title, description }: HeaderProps) {
  const { user, theme, toggleTheme } = useAuth();

  return (
    <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 mb-6 border-b border-slate-200/80 dark:border-slate-800/60">
      {/* Dynamic Title Block */}
      <div className="mb-4 md:mb-0">
        <div className="flex items-center space-x-2">
          <h2 className="text-2xl font-bold font-sans tracking-tight text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          {user?.role === "admin" && (
            <span className="flex items-center space-x-1 text-[10px] font-semibold bg-indigo-500/10 text-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono">
              <Shield className="w-2.5 h-2.5" />
              <span>SECURED</span>
            </span>
          )}
        </div>
        {description && (
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {description}
          </p>
        )}
      </div>

      {/* Utilities Block */}
      <div className="flex items-center space-x-4">
        {/* Mock Search */}
        <div className="relative hidden sm:block">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search resources, users..."
            id="header-search-input"
            className="w-64 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 dark:text-slate-200"
          />
        </div>

        {/* Notifications */}
        <button
          id="btn-header-notifications"
          className="relative p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition duration-150"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-500 rounded-full border border-white dark:border-[#0f172a]" />
        </button>

        {/* Day / Night Mode Toggle */}
        <button
          id="btn-header-theme-toggle"
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to Day Mode" : "Switch to Night Mode"}
          className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 hover:bg-slate-200/50 dark:hover:bg-slate-800 transition duration-150 flex items-center justify-center"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-500" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          )}
        </button>

        {/* Role Quick-View Display */}
        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200 dark:border-slate-800">
          <div className="flex flex-col text-right">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              {user?.name || "Member Account"}
            </span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 capitalize">
              Role: {user?.role || "Guest"}
            </span>
          </div>
          <div className="w-8 h-8 rounded-full bg-blue-600/10 text-blue-500 flex items-center justify-center font-mono font-bold text-xs border border-blue-500/20">
            {user?.role === "admin" ? "AD" : "UR"}
          </div>
        </div>
      </div>
    </header>
  );
}
