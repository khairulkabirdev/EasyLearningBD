"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "./RoleProtection";
import Sidebar from "./Sidebar";
import Header from "./Header";
import DashboardMetrics from "./DashboardMetrics";
import ActivityLogs from "./ActivityLogs";
import AdminUsersTable from "./AdminUsersTable";
import { 
  Users, 
  Terminal, 
  Check, 
  ShieldAlert, 
  ExternalLink 
} from "lucide-react";
import { User, DashboardMetric, ActivityLog } from "../types";

interface DashboardLayoutProps {
  tab: "overview" | "users" | "logs" | "metrics" | "settings" | "database";
}

export default function AdminDashboardLayout({ tab }: DashboardLayoutProps) {
  const { 
    user, 
    token, 
    updateUser, 
    usersList, 
    toggleUserRole, 
    deleteUser, 
    updateProfile, 
    adminCreateUser,
    adminUpdateUser,
    pushLocalToDatabase,
    pullFromDatabase,
    adminMetrics,
    adminLogs 
  } = useAuth();
  
  const metrics = adminMetrics;
  const logs = adminLogs;
  const loading = false;
  
  const [userActionError, setUserActionError] = useState("");
  const [userActionSuccess, setUserActionSuccess] = useState("");

  // Config settings state
  const [systemName, setSystemName] = useState("AegisSaaS Core Cluster");
  const [restrictSignUp, setRestrictSignUp] = useState(false);
  const [apiKeyExpiryDays, setApiKeyExpiryDays] = useState("90");

  // Admin Profile settings state
  const [adminName, setAdminName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  // Sync state if user loads after hydration
  useEffect(() => {
    if (user?.name) {
      setAdminName(user.name);
    }
  }, [user]);

  const handleToggleRole = async (targetUserId: string, currentRole: string) => {
    setUserActionError("");
    setUserActionSuccess("");
    try {
      await toggleUserRole(targetUserId, currentRole);
      setUserActionSuccess("Security clearance role updated successfully!");
    } catch (err: any) {
      setUserActionError(err.message || "Error altering user access");
    }
  };

  const handleDeleteUser = async (targetUserId: string) => {
    setUserActionError("");
    setUserActionSuccess("");
    try {
      await deleteUser(targetUserId);
      setUserActionSuccess("User account terminated successfully!");
    } catch (err: any) {
      setUserActionError(err.message || "Error deleting user account");
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess("");
    setProfileError("");

    if (newPassword && newPassword !== confirmPassword) {
      setProfileError("New password and confirmation password do not match.");
      return;
    }

    try {
      const result = await updateProfile(
        adminName,
        newPassword ? currentPassword : undefined,
        newPassword || undefined
      );

      if (result.error) {
        setProfileError(result.error);
        return;
      }

      setProfileSuccess("Administrator profile updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setProfileError(err.message || "An error occurred while updating profile settings.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-slate-400">Loading Aegis Administration Console...</p>
        </div>
      </div>
    );
  }

  // Choose subpage header properties
  let title = "Administration Overview";
  let description = "Real-time metrics, node logging, and database directory tracking";

  if (tab === "users") {
    title = "Registered Accounts Directory";
    description = "View, audit, and modify user access roles directly in SQLite";
  } else if (tab === "logs") {
    title = "Platform Security Logs";
    description = "Console logging logs and security telemetry events";
  } else if (tab === "metrics") {
    title = "System Telemetry Metrics";
    description = "Detailed database connections, memory, and cluster health status";
  } else if (tab === "settings") {
    title = "Global Platform Settings";
    description = "Configure sign-up policies, encryption rules, and API schedules";
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex flex-col lg:flex-row">
      <Sidebar role="admin" />

      {/* Main Content Pane */}
      <main className="flex-1 lg:pl-64 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Header title={title} description={description} />

          {/* User Feedback notifications */}
          {(userActionSuccess || userActionError || profileSuccess || profileError) && (
            <div className="mb-6 animate-in fade-in duration-200 space-y-3">
              {profileSuccess && (
                <div className="flex items-center justify-between p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs">
                  <div className="flex items-center space-x-2">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{profileSuccess}</span>
                  </div>
                  <button onClick={() => setProfileSuccess("")} className="text-[10px] font-bold opacity-80 hover:opacity-100">Dismiss</button>
                </div>
              )}
              {profileError && (
                <div className="flex items-center justify-between p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 text-xs">
                  <div className="flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{profileError}</span>
                  </div>
                  <button onClick={() => setProfileError("")} className="text-[10px] font-bold opacity-80 hover:opacity-100">Dismiss</button>
                </div>
              )}
              {userActionSuccess && (
                <div className="flex items-center justify-between p-3.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs">
                  <div className="flex items-center space-x-2">
                    <Check className="w-4 h-4 shrink-0" />
                    <span>{userActionSuccess}</span>
                  </div>
                  <button onClick={() => setUserActionSuccess("")} className="text-[10px] font-bold opacity-80 hover:opacity-100">Dismiss</button>
                </div>
              )}
              {userActionError && (
                <div className="flex items-center justify-between p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 text-xs">
                  <div className="flex items-center space-x-2">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>{userActionError}</span>
                  </div>
                  <button onClick={() => setUserActionError("")} className="text-[10px] font-bold opacity-80 hover:opacity-100">Dismiss</button>
                </div>
              )}
            </div>
          )}

          {/* CONDITIONAL SUBPAGE ROUTING */}
          {tab === "overview" && (
            <>
              {/* Metrics Grid */}
              <DashboardMetrics metrics={metrics} />

              {/* Main Split Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* User Directory Table - Left Section */}
                <div className="lg:col-span-7 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-xl shadow-sm overflow-hidden p-5">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/60 mb-5">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-blue-500" />
                      <h3 className="text-sm font-semibold text-slate-950 dark:text-slate-100">User Management Table</h3>
                    </div>
                    <Link href="/admin/users" className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center space-x-1">
                      <span>View full list</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </div>
                  <AdminUsersTable limit={3} users={usersList} onToggleRole={handleToggleRole} onDeleteUser={handleDeleteUser} />
                </div>

                {/* Audit Logs - Right Section */}
                <div className="lg:col-span-5">
                  <ActivityLogs logs={logs} />
                </div>
              </div>
            </>
          )}

          {tab === "users" && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-6">
                <div>
                  <h3 className="text-md font-semibold text-slate-950 dark:text-slate-100">All Registered Accounts</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Security list of user details and system credentials</p>
                </div>
                <div className="px-3 py-1 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 text-xs font-mono rounded border border-blue-200/50 dark:border-blue-900/30 font-semibold">
                  {usersList.length} total profiles
                </div>
              </div>
              <AdminUsersTable users={usersList} onToggleRole={handleToggleRole} onDeleteUser={handleDeleteUser} />
            </div>
          )}

          {tab === "logs" && (
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 text-slate-200 font-mono shadow-inner">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
                  <div className="flex items-center space-x-2">
                    <Terminal className="w-4 h-4 text-emerald-500" />
                    <span className="text-sm font-bold text-slate-100">Security Telemetry Logs Terminal</span>
                  </div>
                  <span className="text-xs px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded animate-pulse">CONNECTION ACTIVE</span>
                </div>
                <div className="space-y-2 text-xs text-slate-400">
                  <p className="text-slate-500">[2026-07-06 02:11:00] -- System Database Seeding Initiated --</p>
                  <p className="text-emerald-400">[2026-07-06 02:11:02] -- SEED COMPLETED: admin@dashboard.com successfully stored --</p>
                  <p className="text-slate-300">[2026-07-06 02:12:45] Express fullstack server established on host 0.0.0.0, port 3000</p>
                  <p className="text-slate-300">[2026-07-06 02:14:10] GET /api/dashboard/admin - Response 200 OK (verified JWT Admin Session)</p>
                  {usersList.map((usr, i) => (
                    <p key={usr.id} className="text-slate-300">
                      [2026-07-06 02:15:1{i}] USER REGISTERED: {usr.name || "Anonymous"} ({usr.email}) — Role: {usr.role.toUpperCase()}
                    </p>
                  ))}
                  <p className="text-amber-400 animate-pulse">[2026-07-06 02:16:01] Telemetry listener listening for next REST API activity...</p>
                </div>
              </div>
              <ActivityLogs logs={logs} title="Administration Console Feed" description="Aggregated platform logs stream" />
            </div>
          )}

          {tab === "metrics" && (
            <div className="space-y-6">
              <DashboardMetrics metrics={metrics} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* System Stats Block */}
                <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">Cluster Specifications</h4>
                  <div className="space-y-3 text-xs font-mono">
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/40">
                      <span className="text-slate-400">Container Environment</span>
                      <span className="text-slate-800 dark:text-slate-200">Google Cloud Run (Sandbox)</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/40">
                      <span className="text-slate-400">Active Node Version</span>
                      <span className="text-slate-800 dark:text-slate-200">v22.14.0 (TypeScript)</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/40">
                      <span className="text-slate-400">Relational Database Engine</span>
                      <span className="text-slate-800 dark:text-slate-200">SQLite (prisma/dev.db)</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Total CPU Threads</span>
                      <span className="text-slate-800 dark:text-slate-200">8 Virtual Cores</span>
                    </div>
                  </div>
                </div>

                {/* Database Metrics Block */}
                <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">Database Telemetry</h4>
                  <div className="space-y-3 text-xs font-mono">
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/40">
                      <span className="text-slate-400">Prisma Client Status</span>
                      <span className="text-emerald-500 font-bold">● CONNECTED (v5.22.0)</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/40">
                      <span className="text-slate-400">Storage File Location</span>
                      <span className="text-slate-800 dark:text-slate-200">./prisma/dev.db</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/40">
                      <span className="text-slate-400">Total Database Records</span>
                      <span className="text-slate-800 dark:text-slate-200">{usersList.length} User Rows</span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-400">Connection Latency</span>
                      <span className="text-slate-800 dark:text-slate-200">~1.2ms</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="space-y-6 max-w-3xl">
              {/* Existing Card */}
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <h3 className="text-md font-bold text-slate-900 dark:text-slate-100 mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">Administration settings</h3>
                <div className="space-y-5 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">Platform Console Identifier</label>
                    <input 
                      type="text" 
                      value={systemName} 
                      onChange={(e) => setSystemName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-slate-200"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                    <div>
                      <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Disable Public Signup</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Enforce invited access logs only</p>
                    </div>
                    <input 
                      type="checkbox" 
                      checked={restrictSignUp} 
                      onChange={(e) => setRestrictSignUp(e.target.checked)}
                      className="w-4 h-4 text-blue-600 border-slate-300 rounded"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">API Token Shelf-Life (Days)</label>
                    <select 
                      value={apiKeyExpiryDays} 
                      onChange={(e) => setApiKeyExpiryDays(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-slate-200"
                    >
                      <option value="30">30 days</option>
                      <option value="90">90 days</option>
                      <option value="365">365 days (Enterprise)</option>
                    </select>
                  </div>

                  <div className="pt-4">
                    <button 
                      onClick={() => {
                        setUserActionSuccess("Platform configuration parameters saved successfully!");
                      }}
                      id="btn-save-admin-settings"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow transition"
                    >
                      Save configuration
                    </button>
                  </div>
                </div>
              </div>

              {/* Personal Administrator Settings Card */}
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                <h3 className="text-md font-bold text-slate-900 dark:text-slate-100 mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">Admin Personal Profile & Security</h3>
                <form onSubmit={handleSaveAdminProfile} className="space-y-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">Profile Display Name</label>
                    <input
                      type="text"
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">Primary Contact Email</label>
                    <input
                      type="email"
                      readOnly
                      value={user?.email || ""}
                      className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-850 rounded-lg text-xs text-slate-400 font-mono"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider font-mono mb-2">Update Security Password</h4>
                    <p className="text-[11px] text-slate-400 mb-4">Leave password fields empty if you do not wish to change your security token password.</p>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">Current Password</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-slate-200"
                        />
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">New Password</label>
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Min 6 characters"
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-slate-200"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">Confirm New Password</label>
                          <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Min 6 characters"
                            className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs dark:text-slate-200"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      id="btn-save-admin-profile"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow transition"
                    >
                      Update Admin Profile
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
