"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User as UserType, UserRole, DashboardMetric, ActivityLog } from "../types";
import { safeStorage } from "../lib/storage";

// Helper to secure password storage in client simulation
const simulateHash = (password: string) => `sha256_mock_${password}`;

interface AuthContextType {
  user: UserType | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  signup: (name: string, email: string, password: string) => Promise<{ error: string | null }>;
  logout: () => void;
  updateUser: (user: UserType) => void;
  
  // Direct client-side user management operations
  usersList: UserType[];
  toggleUserRole: (id: string, currentRole: string) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  updateProfile: (name: string, currentPassword?: string, newPassword?: string) => Promise<{ error: string | null }>;
  
  // New Admin CRUD and Database sync capabilities
  adminCreateUser: (name: string, email: string, role: string, password?: string) => Promise<{ error: string | null }>;
  adminUpdateUser: (id: string, name: string, email: string, role: string, password?: string) => Promise<{ error: string | null }>;
  pushLocalToDatabase: () => Promise<{ success: boolean; message: string; error?: string }>;
  pullFromDatabase: () => Promise<{ success: boolean; message: string; error?: string }>;
  
  // Dynamic metrics & logs
  adminMetrics: DashboardMetric[];
  adminLogs: ActivityLog[];
  userMetrics: DashboardMetric[];
  userLogs: ActivityLog[];
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Core default SaaS user mock database to seed localStorage on first launch
const DEFAULT_SEED_USERS: UserType[] = [
  {
    id: "u-admin-1",
    name: "SaaS Administrator",
    email: "admin@dashboard.com",
    role: "admin",
    createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days ago
    updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "u-usr-1",
    name: "John Doe",
    email: "john.doe@gmail.com",
    role: "user",
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days ago
    updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "u-admin-2",
    name: "Sarah Connor",
    email: "sarah.connor@sky.net",
    role: "admin",
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days ago
    updatedAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "u-usr-2",
    name: "Clark Kent",
    email: "clark.kent@dailyplanet.com",
    role: "user",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "u-usr-3",
    name: "Bruce Wayne",
    email: "bruce.wayne@waynecorp.com",
    role: "user",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "u-admin-3",
    name: "Tony Stark",
    email: "tony.stark@starkindustries.com",
    role: "admin",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "u-usr-4",
    name: "Peter Parker",
    email: "peter.parker@dailybugle.com",
    role: "user",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
    updatedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  }
];

// Storing mock passwords in a simple registry to simulate real comparisons
const MOCK_PASSWORD_REGISTRY: Record<string, string> = {
  "admin@dashboard.com": "AdminPass123!",
  "john.doe@gmail.com": "Password123!",
  "sarah.connor@sky.net": "Password123!",
  "clark.kent@dailyplanet.com": "Password123!",
  "bruce.wayne@waynecorp.com": "Password123!",
  "tony.stark@starkindustries.com": "Password123!",
  "peter.parker@dailybugle.com": "Password123!"
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [usersList, setUsersList] = useState<UserType[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const router = useRouter();

  // Helper to sync html element classes
  const updateHtmlClass = (newTheme: "light" | "dark") => {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      if (newTheme === "dark") {
        root.classList.add("dark");
        root.classList.remove("light");
      } else {
        root.classList.add("light");
        root.classList.remove("dark");
      }
    }
  };

  // Toggle theme mode
  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    safeStorage.setItem("saas_theme", nextTheme);
    updateHtmlClass(nextTheme);
  };

  // Load theme from safeStorage on mount
  useEffect(() => {
    const savedTheme = safeStorage.getItem("saas_theme") as "light" | "dark" | null;
    if (savedTheme) {
      setTheme(savedTheme);
      updateHtmlClass(savedTheme);
    } else {
      setTheme("dark");
      updateHtmlClass("dark");
    }
  }, []);

  // Initialization: seed localStorage and restore active session
  useEffect(() => {
    try {
      // 1. Load or Seed User Database
      const storedUsersStr = safeStorage.getItem("saas_users_database");
      let currentDb: UserType[] = [];
      if (!storedUsersStr) {
        safeStorage.setItem("saas_users_database", JSON.stringify(DEFAULT_SEED_USERS));
        safeStorage.setItem("saas_password_registry", JSON.stringify(MOCK_PASSWORD_REGISTRY));
        currentDb = DEFAULT_SEED_USERS;
      } else {
        try {
          currentDb = JSON.parse(storedUsersStr);
        } catch (e) {
          currentDb = DEFAULT_SEED_USERS;
        }
      }
      setUsersList(currentDb);

      // 2. Restore Active Client Session
      const sessionUser = safeStorage.getItem("saas_session_user");
      const sessionToken = safeStorage.getItem("saas_session_token");
      if (sessionUser && sessionToken) {
        try {
          setUser(JSON.parse(sessionUser));
          setToken(sessionToken);
        } catch (e) {}
      }
    } catch (err) {
      console.error("Critical error in AuthProvider initialization:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Synchronize dynamic lists to LocalStorage
  const saveUsersDatabase = (newDb: UserType[]) => {
    setUsersList(newDb);
    safeStorage.setItem("saas_users_database", JSON.stringify(newDb));
  };

  // Sign In Flow
  const login = async (email: string, password: string): Promise<{ error: string | null }> => {
    try {
      const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
      const savedPass = passwords[email.toLowerCase().trim()];

      if (!savedPass || savedPass !== password) {
        return { error: "Invalid email address or security credentials." };
      }

      const matchUser = usersList.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
      if (!matchUser) {
        return { error: "SaaS profile account could not be located." };
      }

      const generatedToken = "session_" + Math.random().toString(36).substring(2, 18);
      setUser(matchUser);
      setToken(generatedToken);
      
      safeStorage.setItem("saas_session_user", JSON.stringify(matchUser));
      safeStorage.setItem("saas_session_token", generatedToken);

      // Redirect immediately based on authorized system privileges
      const dashboardTarget = matchUser.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
      router.replace(dashboardTarget);

      return { error: null };
    } catch (err: any) {
      return { error: err.message || "An authentication error occurred." };
    }
  };

  // Sign Up Flow
  const signup = async (name: string, email: string, password: string): Promise<{ error: string | null }> => {
    try {
      const trimmedEmail = email.toLowerCase().trim();
      const duplicate = usersList.some(u => u.email.toLowerCase() === trimmedEmail);
      if (duplicate) {
        return { error: "A profile with this email address already exists." };
      }

      // Add user to standard user directory
      const newUser: UserType = {
        id: "u-" + Math.random().toString(36).substring(2, 9),
        name,
        email: trimmedEmail,
        role: "user", // Default standard member
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedDb = [...usersList, newUser];
      saveUsersDatabase(updatedDb);

      // Save credentials registry
      const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
      passwords[trimmedEmail] = password;
      safeStorage.setItem("saas_password_registry", JSON.stringify(passwords));

      // Auto sign in user
      const generatedToken = "session_" + Math.random().toString(36).substring(2, 18);
      setUser(newUser);
      setToken(generatedToken);
      
      safeStorage.setItem("saas_session_user", JSON.stringify(newUser));
      safeStorage.setItem("saas_session_token", generatedToken);

      router.replace("/user/dashboard");
      return { error: null };
    } catch (err: any) {
      return { error: err.message || "An error occurred creating your account." };
    }
  };

  // Sign Out Flow
  const logout = () => {
    setUser(null);
    setToken(null);
    safeStorage.removeItem("saas_session_user");
    safeStorage.removeItem("saas_session_token");
    router.replace("/auth/login");
  };

  // Update profile handler
  const updateUser = (updatedUser: UserType) => {
    setUser(updatedUser);
    safeStorage.setItem("saas_session_user", JSON.stringify(updatedUser));

    const updatedDb = usersList.map(u => u.id === updatedUser.id ? updatedUser : u);
    saveUsersDatabase(updatedDb);
  };

  // Administrative command: Change user role
  const toggleUserRole = async (id: string, currentRole: string) => {
    const targetNewRole = currentRole === "admin" ? "user" : "admin";
    
    // Prevent self-privilege demotion safety guard
    if (user && id === user.id) {
      alert("Security Guard: You cannot revoke your own administrator privileges.");
      return;
    }

    const updatedDb = usersList.map(u => {
      if (u.id === id) {
        return { ...u, role: targetNewRole as UserRole, updatedAt: new Date().toISOString() };
      }
      return u;
    });

    saveUsersDatabase(updatedDb);

    // If the updated user is the active user, refresh their token profile state
    if (user && id === user.id) {
      const refreshedUser = { ...user, role: targetNewRole as UserRole, updatedAt: new Date().toISOString() };
      setUser(refreshedUser);
      safeStorage.setItem("saas_session_user", JSON.stringify(refreshedUser));
    }

    try {
      await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: targetNewRole }),
      });
    } catch (err) {
      console.warn("Failed to update user role in SQLite in background:", err);
    }
  };

  // Administrative command: Delete user
  const deleteUser = async (id: string) => {
    // Prevent self-privilege deletion safety guard
    if (user && id === user.id) {
      alert("Security Guard: You cannot delete your own administrator account.");
      return;
    }

    const updatedDb = usersList.filter(u => u.id !== id);
    saveUsersDatabase(updatedDb);

    try {
      await fetch(`/api/users/${id}`, { method: "DELETE" });
    } catch (err) {
      console.warn("Failed to delete user in SQLite in background:", err);
    }
  };

  // Administrative command: Create User
  const adminCreateUser = async (name: string, email: string, role: string, password?: string): Promise<{ error: string | null }> => {
    try {
      const trimmedEmail = email.toLowerCase().trim();
      const duplicate = usersList.some(u => u.email.toLowerCase() === trimmedEmail);
      if (duplicate) {
        return { error: "A profile with this email address already exists." };
      }

      const passToRegister = password || "Password123!";
      const newUser: UserType = {
        id: "u-" + Math.random().toString(36).substring(2, 9),
        name: name || "New SaaS User",
        email: trimmedEmail,
        role: role as UserRole,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const updatedDb = [...usersList, newUser];
      saveUsersDatabase(updatedDb);

      const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
      passwords[trimmedEmail] = passToRegister;
      safeStorage.setItem("saas_password_registry", JSON.stringify(passwords));

      try {
        await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password: passToRegister, role }),
        });
      } catch (err) {
        console.warn("Failed to auto-push new user to SQLite DB in background:", err);
      }

      return { error: null };
    } catch (err: any) {
      return { error: err.message || "Failed to create user account." };
    }
  };

  // Administrative command: Update User
  const adminUpdateUser = async (id: string, name: string, email: string, role: string, password?: string): Promise<{ error: string | null }> => {
    try {
      const trimmedEmail = email.toLowerCase().trim();
      
      const duplicate = usersList.some(u => u.id !== id && u.email.toLowerCase() === trimmedEmail);
      if (duplicate) {
        return { error: "Another user already uses this email address." };
      }

      const updatedDb = usersList.map(u => {
        if (u.id === id) {
          return {
            ...u,
            name,
            email: trimmedEmail,
            role: role as UserRole,
            updatedAt: new Date().toISOString()
          };
        }
        return u;
      });
      saveUsersDatabase(updatedDb);

      if (password) {
        const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
        passwords[trimmedEmail] = password;
        safeStorage.setItem("saas_password_registry", JSON.stringify(passwords));
      }

      try {
        await fetch(`/api/users/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, role, password }),
        });
      } catch (err) {
        console.warn("Failed to auto-update user in SQLite DB in background:", err);
      }

      return { error: null };
    } catch (err: any) {
      return { error: err.message || "Failed to update user account." };
    }
  };

  // Push local storage state to SQLite DB
  const pushLocalToDatabase = async (): Promise<{ success: boolean; message: string; error?: string }> => {
    try {
      const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
      const response = await fetch("/api/users/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ users: usersList, passwords })
      });
      const data = await response.json();
      if (data.success) {
        saveUsersDatabase(data.users);
        return { success: true, message: data.message };
      } else {
        return { success: false, message: "Sync returned false", error: data.error };
      }
    } catch (err: any) {
      return { success: false, message: "Failed to push to database", error: err.message };
    }
  };

  // Pull server SQLite DB to local storage state
  const pullFromDatabase = async (): Promise<{ success: boolean; message: string; error?: string }> => {
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      if (data.success) {
        saveUsersDatabase(data.users);
        return { success: true, message: `Loaded ${data.users.length} users from SQLite Prisma database.` };
      } else {
        return { success: false, message: "Sync fetch returned false", error: data.error };
      }
    } catch (err: any) {
      return { success: false, message: "Failed to pull from database", error: err.message };
    }
  };

  // Profile Modification Flow
  const updateProfile = async (name: string, currentPassword?: string, newPassword?: string): Promise<{ error: string | null }> => {
    if (!user) return { error: "Authentication session expired" };

    try {
      const passwords = JSON.parse(safeStorage.getItem("saas_password_registry") || "{}");
      const userEmail = user.email.toLowerCase().trim();

      // Handle password changes
      if (newPassword) {
        if (!currentPassword) {
          return { error: "Current password is required to update security credentials." };
        }
        
        const registeredPass = passwords[userEmail];
        if (registeredPass !== currentPassword) {
          return { error: "Your current password specified is incorrect." };
        }

        if (newPassword.length < 6) {
          return { error: "New password must be at least 6 characters long." };
        }

        // Save password
        passwords[userEmail] = newPassword;
        safeStorage.setItem("saas_password_registry", JSON.stringify(passwords));
      }

      // Save user details
      const updatedUser: UserType = {
        ...user,
        name,
        updatedAt: new Date().toISOString()
      };

      updateUser(updatedUser);
      return { error: null };
    } catch (err: any) {
      return { error: err.message || "Failed to update profile settings." };
    }
  };

  // ------------------------------------------------------------
  // DYNAMIC STATS GENERATORS (Calculated from state in real-time)
  // ------------------------------------------------------------
  
  // 1. Admin Analytics Hub
  const totalUsersCount = usersList.length;
  const adminCount = usersList.filter(u => u.role === "admin").length;
  const standardUsersCount = totalUsersCount - adminCount;

  const adminMetrics: DashboardMetric[] = [
    { 
      title: "Total Accounts", 
      value: totalUsersCount.toString(), 
      change: `${adminCount} administrator profiles`, 
      isPositive: true, 
      iconName: "users" 
    },
    { 
      title: "Standard Users", 
      value: standardUsersCount.toString(), 
      change: "Active membership", 
      isPositive: true, 
      iconName: "users" 
    },
    { 
      title: "Admin Staff", 
      value: adminCount.toString(), 
      change: "SaaS administrators", 
      isPositive: true, 
      iconName: "shield" 
    },
    { 
      title: "Database Integrity", 
      value: "Healthy", 
      change: "Local client database", 
      isPositive: true, 
      iconName: "activity" 
    }
  ];

  const adminLogs: ActivityLog[] = [...usersList]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)
    .map((usr) => ({
      id: usr.id,
      action: usr.role === "admin" ? "Admin Access Confirmed" : "User Account Registered",
      target: usr.email,
      timestamp: new Date(usr.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      }),
      status: "success"
    }));

  // 2. User Analytics Hub
  const userJoinDate = user 
    ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "Just now";

  const userMetrics: DashboardMetric[] = [
    { 
      title: "Your Account Role", 
      value: user ? user.role.toUpperCase() : "USER", 
      change: "Access permissions active", 
      isPositive: true, 
      iconName: "shield" 
    },
    { 
      title: "Profile Name", 
      value: user ? (user.name || "Not specified") : "Not specified", 
      change: user ? user.email : "Unregistered", 
      isPositive: true, 
      iconName: "user" 
    },
    { 
      title: "Platform Members", 
      value: totalUsersCount.toString(), 
      change: "Total registered profiles", 
      isPositive: true, 
      iconName: "users" 
    },
    { 
      title: "Account Age", 
      value: userJoinDate, 
      change: "Registered date timestamp", 
      isPositive: true, 
      iconName: "calendar" 
    }
  ];

  const userLogs: ActivityLog[] = [
    { 
      id: "u1", 
      action: "Account Registered", 
      target: user ? user.email : "Not identified", 
      timestamp: userJoinDate, 
      status: "success" 
    },
    { 
      id: "u2", 
      action: "Authorized Access", 
      target: "Authenticated Local Session", 
      timestamp: "Just now", 
      status: "success" 
    },
    { 
      id: "u3", 
      action: "Profile Integration", 
      target: user?.name ? `Verified: ${user.name}` : "Pending displayName", 
      timestamp: "Online", 
      status: "success" 
    }
  ];

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      loading, 
      login, 
      signup, 
      logout, 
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
      adminLogs,
      userMetrics,
      userLogs,
      theme,
      toggleTheme
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole: UserRole }) {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!token || !user) {
        router.replace("/auth/login");
      } else if (user.role !== allowedRole) {
        const targetDashboard = user.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
        router.replace(targetDashboard);
      }
    }
  }, [loading, token, user, allowedRole, router]);

  if (loading || !token || !user || user.role !== allowedRole) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-slate-400">Verifying session details...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, token, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && token && user) {
      const targetDashboard = user.role === "admin" ? "/admin/dashboard" : "/user/dashboard";
      router.replace(targetDashboard);
    }
  }, [loading, token, user, router]);

  if (loading || (token && user)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-[#0b0f19]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-xs font-mono text-slate-400">Verifying security certificates...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
