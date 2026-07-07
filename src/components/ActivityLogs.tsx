import { CheckCircle2, AlertTriangle, XCircle, Terminal } from "lucide-react";
import { ActivityLog } from "../types";

interface ActivityLogsProps {
  logs: ActivityLog[];
  title?: string;
  description?: string;
}

export default function ActivityLogs({ logs, title = "System Audit Logs", description = "Live log stream of account events" }: ActivityLogsProps) {
  return (
    <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-xl shadow-sm overflow-hidden h-full">
      {/* Card Header */}
      <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/60 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/40">
        <div className="flex items-center space-x-2.5">
          <Terminal className="w-4 h-4 text-slate-500" />
          <div>
            <h3 className="text-sm font-semibold text-slate-950 dark:text-slate-100">
              {title}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {description}
            </p>
          </div>
        </div>
        <span className="flex items-center space-x-1.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>LIVE TRACKING</span>
        </span>
      </div>

      {/* Log Feed */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/60 max-h-[380px] overflow-y-auto">
        {logs.map((log) => {
          return (
            <div
              key={log.id}
              className="px-5 py-3.5 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition duration-150 flex items-start space-x-3.5"
            >
              {/* Status Icon */}
              <div className="mt-0.5">
                {log.status === "success" && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                )}
                {log.status === "warning" && (
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                )}
                {log.status === "error" && (
                  <XCircle className="w-4 h-4 text-rose-500" />
                )}
              </div>

              {/* Log Details */}
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                  {log.action}
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 truncate">
                  Target: {log.target}
                </p>
              </div>

              {/* Log Timestamp */}
              <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 whitespace-nowrap self-center">
                {log.timestamp}
              </span>
            </div>
          );
        })}

        {logs.length === 0 && (
          <div className="px-5 py-12 text-center text-slate-400 dark:text-slate-500 flex flex-col items-center justify-center space-y-2">
            <Terminal className="w-6 h-6 stroke-1 text-slate-300 dark:text-slate-700" />
            <p className="text-xs font-mono">No telemetry events logged yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
