"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "./RoleProtection";
import Sidebar from "./Sidebar";
import Header from "./Header";
import DashboardMetrics from "./DashboardMetrics";
import ActivityLogs from "./ActivityLogs";
import { 
  Key, 
  Check, 
  Copy, 
  Cpu 
} from "lucide-react";
import { DashboardMetric, ActivityLog } from "../types";

interface DashboardLayoutProps {
  tab: "overview" | "api-keys" | "integrations" | "billing" | "settings";
}

export default function UserDashboardLayout({ tab }: DashboardLayoutProps) {
  const { 
    user, 
    token, 
    updateUser, 
    updateProfile, 
    userMetrics, 
    userLogs 
  } = useAuth();

  const metrics = userMetrics;
  const logs = userLogs;
  const loading = false;

  // States for user interactive capabilities
  const [apiKey, setApiKey] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Profile fields state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  // Integrations active statuses
  const [slackConnected, setSlackConnected] = useState(false);
  const [gdriveConnected, setGdriveConnected] = useState(false);
  const [githubConnected, setGithubConnected] = useState(true);

  // Sync state if user loads after hydration
  useEffect(() => {
    if (user?.name) {
      setProfileName(user.name);
    }
  }, [user]);

  const generateApiKey = () => {
    const key = "ag_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    setApiKey(key);
    setShowApiKey(true);
  };

  const copyApiKey = () => {
    navigator.clipboard.writeText(apiKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess("");
    setProfileError("");

    if (newPassword && newPassword !== confirmPassword) {
      setProfileError("New password and confirmation password do not match.");
      return;
    }

    try {
      const result = await updateProfile(
        profileName,
        newPassword ? currentPassword : undefined,
        newPassword || undefined
      );

      if (result.error) {
        setProfileError(result.error);
        return;
      }

      setProfileSuccess("Account profile updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.error("Profile update error:", err);
      setProfileError("An error occurred while updating profile settings.");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-slate-400">Loading your sandbox console...</p>
        </div>
      </div>
    );
  }

  // Choose subpage header properties
  let title = "User Console Workspace";
  let description = "Manage developer tokens, workspace integrations, and platform limits";

  if (tab === "api-keys") {
    title = "SaaS Token Credentials";
    description = "Generate and secure client-side API keys for developer integration";
  } else if (tab === "integrations") {
    title = "SaaS Workspace Integrations";
    description = "Sync telemetry pipelines into your Slack, Drive, and GitHub workspaces";
  } else if (tab === "billing") {
    title = "Subscription Billing Plan";
    description = "View pricing levels, active resource usage, and payment records";
  } else if (tab === "settings") {
    title = "Profile settings";
    description = "Modify your profile name, change secure passwords, and alter defaults";
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] flex flex-col lg:flex-row">
      <Sidebar role="user" />

      {/* Main Content Pane */}
      <main className="flex-1 lg:pl-64 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Header title={title} description={description} />

          {/* User notifications */}
          {profileSuccess && (
            <div className="mb-6 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs rounded-lg flex items-center space-x-2 animate-in fade-in duration-200 animate-bounce-short">
              <Check className="w-4 h-4" />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div className="mb-6 p-3.5 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 text-xs rounded-lg flex items-center space-x-2 animate-in fade-in duration-200">
              <span className="text-rose-500 font-bold font-sans">✕</span>
              <span>{profileError}</span>
            </div>
          )}

          {/* CONDITIONAL SUBPAGE ROUTING */}
          {tab === "overview" && (
            <>
              {/* Metrics Grid */}
              <DashboardMetrics metrics={metrics} />

              {/* Main Split Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Custom Token Controller Card */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Interactive API Key Panel */}
                  <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center space-x-2 pb-3 border-b border-slate-100 dark:border-slate-800/60 mb-5">
                      <Key className="w-4.5 h-4.5 text-blue-500" />
                      <h3 className="text-sm font-bold text-slate-950 dark:text-slate-100">Live API Token Generator</h3>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 leading-relaxed">
                      Generate keys to authenticate your application client instances against AegisSaaS REST pipelines. Secure your tokens immediately; keys are not restorable.
                    </p>

                    {apiKey ? (
                      <div className="space-y-3.5">
                        <div className="relative">
                          <input
                            type={showApiKey ? "text" : "password"}
                            readOnly
                            value={apiKey}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono select-all dark:text-slate-200"
                          />
                          <button
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="absolute right-12 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-semibold"
                          >
                            {showApiKey ? "Hide" : "Reveal"}
                          </button>
                          <button
                            onClick={copyApiKey}
                            id="btn-copy-token-main"
                            className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                          >
                            {copiedKey ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                        <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">
                          {copiedKey ? "Credentials successfully saved to clipboard!" : "Key securely instantiated inside local sandbox."}
                        </p>
                      </div>
                    ) : (
                      <button
                        onClick={generateApiKey}
                        id="btn-trigger-token-generation"
                        className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs shadow transition duration-150"
                      >
                        Generate production token
                      </button>
                    )}
                  </div>

                  {/* Quick-Sync Integrations summary */}
                  <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/60 mb-5">
                      <div className="flex items-center space-x-2">
                        <Cpu className="w-4.5 h-4.5 text-indigo-500" />
                        <h3 className="text-sm font-bold text-slate-950 dark:text-slate-100">Telemetry Integrations</h3>
                      </div>
                      <Link href="/user/integrations" className="text-[11px] text-blue-600 hover:underline font-semibold">
                        Edit workspace syncs
                      </Link>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs py-1">
                        <span className="text-slate-600 dark:text-slate-300 font-semibold">Slack Alert Bot Pipelines</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">NOT LINKED</span>
                      </div>
                      <div className="flex items-center justify-between text-xs py-1">
                        <span className="text-slate-600 dark:text-slate-300 font-semibold">Google Drive Storage Sync</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">NOT LINKED</span>
                      </div>
                      <div className="flex items-center justify-between text-xs py-1">
                        <span className="text-slate-600 dark:text-slate-300 font-semibold">GitHub Source Repository Telemetry</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-bold">SYNCHRONIZED</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Left Column Logs */}
                <div className="lg:col-span-5">
                  <ActivityLogs logs={logs} title="Personal Activity logs" description="Logging stream of your key interactions" />
                </div>
              </div>
            </>
          )}

          {tab === "api-keys" && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm max-w-3xl">
              <h3 className="text-md font-bold text-slate-900 dark:text-slate-100 mb-4 border-b border-slate-100 dark:border-slate-800 pb-2">Developer access keys</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">Use these credentials to proxy data payloads safely via Aegis API endpoints.</p>
              
              {apiKey ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-2">Live Secret Credentials</label>
                    <div className="relative">
                      <input
                        type="text"
                        readOnly
                        value={apiKey}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono dark:text-slate-200"
                      />
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      setApiKey("");
                      setProfileSuccess("Secret Key revoked successfully.");
                    }}
                    id="btn-revoke-key"
                    className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition"
                  >
                    Revoke token
                  </button>
                </div>
              ) : (
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 font-mono">No live API key currently linked to profile</p>
                  <button 
                    onClick={generateApiKey}
                    id="btn-generate-api-key-tab"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow transition"
                  >
                    Generate live secret key
                  </button>
                </div>
              )}
            </div>
          )}

          {tab === "integrations" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Slack Card */}
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded bg-[#4a154b]/10 text-[#4a154b] flex items-center justify-center font-bold font-sans text-sm mb-4 border border-[#4a154b]/20">
                    SL
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Slack Alerts</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    Trigger automated console alerts directly inside Slack channels on critical events.
                  </p>
                </div>
                <div className="pt-6 flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 mt-6">
                  <span className="text-xs text-slate-400 font-mono">Status: Offline</span>
                  <button 
                    onClick={() => setSlackConnected(!slackConnected)}
                    id="btn-toggle-slack"
                    className={`px-3 py-1.5 rounded text-[11px] font-bold border transition ${
                      slackConnected 
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                    }`}
                  >
                    {slackConnected ? "CONNECTED" : "LINK CHANNEL"}
                  </button>
                </div>
              </div>

              {/* Google Drive Card */}
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded bg-[#34a853]/10 text-[#34a853] flex items-center justify-center font-bold font-sans text-sm mb-4 border border-[#34a853]/20">
                    GD
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Google Drive</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    Backup telemetry records and CSV activity tables daily directly to Drive.
                  </p>
                </div>
                <div className="pt-6 flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 mt-6">
                  <span className="text-xs text-slate-400 font-mono">Status: Offline</span>
                  <button 
                    onClick={() => setGdriveConnected(!gdriveConnected)}
                    id="btn-toggle-gdrive"
                    className={`px-3 py-1.5 rounded text-[11px] font-bold border transition ${
                      gdriveConnected 
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                    }`}
                  >
                    {gdriveConnected ? "CONNECTED" : "LINK DISK"}
                  </button>
                </div>
              </div>

              {/* GitHub Card */}
              <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded bg-slate-900/10 dark:bg-slate-800/40 text-slate-800 dark:text-slate-200 flex items-center justify-center font-bold font-sans text-sm mb-4 border border-slate-200 dark:border-slate-800">
                    GH
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">GitHub Source Sync</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                    Automate schema migrations and sync Prisma build hooks directly into code changes.
                  </p>
                </div>
                <div className="pt-6 flex justify-between items-center border-t border-slate-100 dark:border-slate-800/60 mt-6">
                  <span className="text-xs text-emerald-500 font-bold font-mono">Active</span>
                  <button 
                    onClick={() => setGithubConnected(!githubConnected)}
                    id="btn-toggle-github"
                    className={`px-3 py-1.5 rounded text-[11px] font-bold border transition ${
                      githubConnected 
                        ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" 
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200"
                    }`}
                  >
                    {githubConnected ? "CONNECTED" : "LINK REPO"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === "billing" && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm max-w-2xl">
              <h3 className="text-md font-bold text-slate-900 dark:text-slate-100 mb-2 border-b border-slate-100 dark:border-slate-800 pb-2">Subscription & Pricing Tier</h3>
              <div className="py-4 flex justify-between items-center border-b border-slate-100 dark:border-slate-800/40 text-xs">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">Active Membership Level</p>
                  <p className="text-slate-400">Monthly renewal fee applies</p>
                </div>
                <span className="px-2.5 py-1 bg-blue-600 text-white rounded font-bold font-mono uppercase text-[10px]">Developer Pro Plan</span>
              </div>
              <div className="py-4 flex justify-between items-center border-b border-slate-100 dark:border-slate-800/40 text-xs font-mono">
                <span className="text-slate-400">API quota limits</span>
                <span className="text-slate-800 dark:text-slate-200">50,000 requests/month (49% remaining)</span>
              </div>
              <div className="py-4 flex justify-between items-center text-xs font-mono">
                <span className="text-slate-400">Next renewal date</span>
                <span className="text-slate-800 dark:text-slate-200">August 1, 2026 ($29.00/mo)</span>
              </div>
            </div>
          )}

          {tab === "settings" && (
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm max-w-3xl">
              <h3 className="text-md font-bold text-slate-900 dark:text-slate-100 mb-6 border-b border-slate-100 dark:border-slate-800 pb-3">Personal Settings Pane</h3>
              <form onSubmit={handleSaveProfile} className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider font-mono mb-1.5">Profile Display Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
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
                  <p className="text-[10px] text-slate-400 mt-1">Email modifications require administrative ticket logs.</p>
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
                    id="btn-save-user-settings"
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow transition"
                  >
                    Update Account profile
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
