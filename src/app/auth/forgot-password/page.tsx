"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth, PublicRoute } from "../../../components/RoleProtection";
import { safeStorage } from "../../../lib/storage";
import { Lock, Info, Sparkles, Copy, Sun, Moon } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <PublicRoute>
      <ForgotPasswordContent />
    </PublicRoute>
  );
}

function ForgotPasswordContent() {
  const { theme, toggleTheme } = useAuth();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [debugToken, setDebugToken] = useState("");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setDebugToken("");
    setLoading(true);

    try {
      const storedUsersStr = safeStorage.getItem("saas_users_database") || "[]";
      const currentDb: any[] = JSON.parse(storedUsersStr);
      const matched = currentDb.find(u => u.email.toLowerCase() === email.toLowerCase().trim());

      if (matched) {
        const mockToken = "rst_" + Math.random().toString(36).substring(2, 10);
        
        const resetRequests = JSON.parse(safeStorage.getItem("saas_reset_requests") || "{}");
        resetRequests[mockToken] = matched.email.toLowerCase();
        safeStorage.setItem("saas_reset_requests", JSON.stringify(resetRequests));

        setMessage("If that email exists in our records, we have generated a security reset token for it.");
        setDebugToken(mockToken);
      } else {
        setMessage("Email address not found in the SaaS registration directory.");
      }
    } catch (err: any) {
      setMessage("Error processing your request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen bg-slate-50 dark:bg-[#0b0f19] items-center justify-center p-4">
      {/* Floating Theme Toggle */}
      <div className="absolute top-4 right-4">
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to Day Mode" : "Switch to Night Mode"}
          className="p-2.5 rounded-lg bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition duration-150 flex items-center justify-center shadow-sm"
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-500 animate-spin-slow" />
          ) : (
            <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          )}
        </button>
      </div>

      <div className="w-full max-w-md bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden p-8">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md mb-3">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-2xl font-bold font-sans tracking-tight text-slate-900 dark:text-slate-100">
            Reset Password
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Request secure reset links to recover your credentials
          </p>
        </div>

        {message && (
          <div className="flex items-start space-x-2.5 p-4 mb-6 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 text-blue-700 dark:text-blue-400 text-xs leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Request Complete</p>
              <p className="text-slate-500 dark:text-slate-400 mt-0.5">{message}</p>
            </div>
          </div>
        )}

        {debugToken && origin && (
          <div className="p-4 mb-6 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 text-amber-800 dark:text-amber-400 text-xs animate-in fade-in duration-200">
            <div className="flex items-center space-x-1.5 font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Sandbox Helper Tool</span>
            </div>
            <p className="mb-3 leading-relaxed">
              We generated a reset token in SQLite. Click below to copy and open the password reset page:
            </p>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={`${origin}/auth/reset-password?token=${debugToken}`}
                className="flex-1 px-3 py-1.5 bg-white dark:bg-slate-950 border border-amber-200/60 dark:border-amber-900/40 rounded text-[10px] font-mono overflow-ellipsis"
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${origin}/auth/reset-password?token=${debugToken}`);
                }}
                id="btn-copy-sandbox-token"
                className="p-2 bg-amber-500 hover:bg-amber-600 text-white rounded transition"
                title="Copy Link"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <Link
              href={`/auth/reset-password?token=${debugToken}`}
              id="link-sandbox-reset-page"
              className="mt-3 block text-center bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white py-1.5 rounded font-bold font-sans text-[10px] tracking-wider uppercase transition"
            >
              Go to reset page
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider font-mono">
              Account Email
            </label>
            <input
              type="email"
              required
              placeholder="name@company.com"
              id="forgot-email-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-slate-200"
            />
          </div>

          <button
            type="submit"
            id="forgot-submit-button"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold transition flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Request Reset Token</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link href="/auth/login" className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-semibold flex items-center justify-center space-x-1">
            <span>Back to sign in</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
