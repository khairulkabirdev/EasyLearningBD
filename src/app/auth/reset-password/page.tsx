"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Lock, Check, AlertCircle, Sun, Moon } from "lucide-react";
import { useAuth, PublicRoute } from "../../../components/RoleProtection";
import { safeStorage } from "../../../lib/storage";

export default function ResetPasswordPage() {
  return (
    <PublicRoute>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
          <div className="w-10 h-10 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      }>
        <ResetPasswordContent />
      </Suspense>
    </PublicRoute>
  );
}

function ResetPasswordContent() {
  const { theme, toggleTheme } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const t = searchParams.get("token");
    if (t) setToken(t);
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const resetRequests = JSON.parse(safeStorage.getItem("saas_reset_requests") || "{}");
      const targetEmail = resetRequests[token.trim()];

      if (!targetEmail) {
        throw new Error("Invalid, expired, or non-existent security reset token.");
      }

      if (newPassword.length < 6) {
        throw new Error("Password must be at least 6 characters long.");
      }

      // Update password in registry
      const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
      passwords[targetEmail] = newPassword;
      safeStorage.setItem("saas_password_registry", JSON.stringify(passwords));

      // Clean up the reset token
      delete resetRequests[token.trim()];
      safeStorage.setItem("saas_reset_requests", JSON.stringify(resetRequests));

      setMessage("Password successfully updated. Redirecting to login...");
      setTimeout(() => {
        router.replace("/auth/login");
      }, 2500);
    } catch (err: any) {
      setError(err.message || "Error resetting your password.");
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
            Define New Password
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Complete credentials override
          </p>
        </div>

        {message && (
          <div className="flex items-start space-x-2.5 p-3.5 mb-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-600 dark:text-emerald-400 text-xs leading-relaxed">
            <Check className="w-4 h-4 shrink-0 mt-0.5 animate-bounce" />
            <p className="font-semibold">{message}</p>
          </div>
        )}

        {error && (
          <div className="flex items-start space-x-2.5 p-3.5 mb-6 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-600 dark:text-rose-400 text-xs leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-semibold">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider font-mono">
              Security Token
            </label>
            <input
              type="text"
              required
              placeholder="Enter or paste token"
              id="reset-token-input"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 uppercase tracking-wider font-mono">
              New Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              id="reset-password-input"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 dark:text-slate-200"
            />
          </div>

          <button
            type="submit"
            id="reset-submit-button"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-semibold transition flex items-center justify-center space-x-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Confirm New Password</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
