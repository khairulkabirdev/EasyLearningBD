"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../components/RoleProtection";
import { Shield, AlertTriangle } from "lucide-react";

export default function Home() {
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [errorLogs, setErrorLogs] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const handleError = (event: ErrorEvent) => {
        setErrorLogs(prev => [...prev, `Error: ${event.message} at ${event.filename}:${event.lineno}`]);
      };
      const handleRejection = (event: PromiseRejectionEvent) => {
        setErrorLogs(prev => [...prev, `Unhandled Rejection: ${event.reason}`]);
      };
      window.addEventListener("error", handleError);
      window.addEventListener("unhandledrejection", handleRejection);
      return () => {
        window.removeEventListener("error", handleError);
        window.removeEventListener("unhandledrejection", handleRejection);
      };
    }
  }, []);

  useEffect(() => {
    console.log("Home Page State - loading:", loading, "token:", token, "user:", user);
    if (!loading) {
      if (token && user) {
        const target = user.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
        router.replace(target);
        
        // Failsafe client-side redirect if router is stuck or delayed
        const timeout = setTimeout(() => {
          if (typeof window !== "undefined") {
            window.location.replace(target);
          }
        }, 1000);
        return () => clearTimeout(timeout);
      } else {
        router.replace("/auth/login");
        
        // Failsafe client-side redirect if router is stuck or delayed
        const timeout = setTimeout(() => {
          if (typeof window !== "undefined") {
            window.location.replace("/auth/login");
          }
        }, 1000);
        return () => clearTimeout(timeout);
      }
    }
  }, [loading, token, user, router]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex flex-col justify-between text-slate-800 dark:text-slate-100 overflow-hidden relative">
      {/* Embedded Styles for smooth infinite progress bar animation */}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes loading-progress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        .animate-loading-progress {
          animation: loading-progress 1.5s infinite linear;
        }
      `}} />

      {/* Background ambient accents */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none"></div>

      {/* Main Skeleton Layout mimicking the Dashboard Structure */}
      <div className="flex-1 flex animate-pulse">
        {/* Sidebar Skeleton (Hidden on mobile) */}
        <div className="hidden md:flex flex-col w-64 border-r border-slate-200/60 dark:border-slate-800/60 p-6 space-y-8 bg-white/50 dark:bg-slate-900/40">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800"></div>
            <div className="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
          <div className="space-y-4 flex-1">
            <div className="h-8 w-full bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div className="h-8 w-5/6 bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div className="h-8 w-4/5 bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div className="h-8 w-11/12 bg-slate-200 dark:bg-slate-800 rounded"></div>
          </div>
          <div className="h-10 w-full bg-slate-200 dark:bg-slate-800 rounded-lg"></div>
        </div>

        {/* Content Area Skeleton */}
        <div className="flex-1 flex flex-col p-6 lg:p-8 space-y-6">
          {/* Top Bar Skeleton */}
          <div className="flex justify-between items-center pb-4 border-b border-slate-200/60 dark:border-slate-800/60">
            <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded"></div>
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800"></div>
              <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
            </div>
          </div>

          {/* Bento Grid / Card Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-5 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded"></div>
                  <div className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-800"></div>
                </div>
                <div className="h-7 w-24 bg-slate-200 dark:bg-slate-800 rounded"></div>
                <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
              </div>
            ))}
          </div>

          {/* Large Main Area Skeletons */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 p-6 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 flex flex-col space-y-4">
              <div className="h-5 w-40 bg-slate-200 dark:bg-slate-800 rounded"></div>
              <div className="flex-1 flex flex-col space-y-3 justify-center">
                <div className="h-4 w-full bg-slate-100 dark:bg-slate-800/50 rounded"></div>
                <div className="h-4 w-11/12 bg-slate-100 dark:bg-slate-800/50 rounded"></div>
                <div className="h-4 w-4/5 bg-slate-100 dark:bg-slate-800/50 rounded"></div>
              </div>
            </div>
            <div className="p-6 rounded-xl border border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/40 flex flex-col space-y-4">
              <div className="h-5 w-32 bg-slate-200 dark:bg-slate-800 rounded"></div>
              <div className="flex-1 flex flex-col space-y-3 justify-center">
                <div className="h-8 w-full bg-slate-100 dark:bg-slate-800/50 rounded"></div>
                <div className="h-8 w-full bg-slate-100 dark:bg-slate-800/50 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Centered Interactive Loading Hub */}
      <div className="absolute inset-0 flex items-center justify-center bg-slate-50/70 dark:bg-[#0b0f19]/70 backdrop-blur-sm z-50">
        <div className="p-8 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-2xl max-w-sm w-full mx-4 flex flex-col items-center text-center space-y-5 transform transition-all duration-300">
          <div className="relative">
            {/* Outer Glowing Pulsating Ring */}
            <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 opacity-30 blur animate-pulse"></div>
            {/* Center Logo Icon */}
            <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg">
              <Shield className="w-7 h-7 animate-pulse" />
            </div>
          </div>

          <div className="space-y-1">
            <h3 className="font-sans font-semibold text-lg text-slate-900 dark:text-slate-100 tracking-tight">
              Web Dashboard System
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Establishing secure session
            </p>
          </div>

          {/* Sleek Line Progress Loader */}
          <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
            <div className="absolute top-0 bottom-0 left-0 w-1/2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-loading-progress"></div>
          </div>

          <div className="flex flex-col items-center space-y-2 w-full pt-1">
            <button 
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.location.replace("/auth/login");
                }
              }}
              className="text-xs text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 font-medium transition-colors focus:outline-none"
            >
              Click here to bypass if not redirected automatically
            </button>
          </div>

          {errorLogs.length > 0 && (
            <div className="w-full text-left bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs font-mono max-h-24 overflow-y-auto space-y-1">
              <div className="font-semibold flex items-center gap-1 text-red-500">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Runtime Errors Detected:</span>
              </div>
              {errorLogs.map((log, idx) => (
                <div key={idx} className="break-all">{log}</div>
              ))}
            </div>
          )}

          <div className="flex items-center space-x-1.5 text-[10px] font-mono text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-950 px-2.5 py-1 rounded-full border border-slate-100 dark:border-slate-900">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SECURE GATEWAY ACTIVE</span>
          </div>
        </div>
      </div>
    </div>
  );
}
