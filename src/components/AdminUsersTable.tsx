"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, 
  User, 
  Mail, 
  Shield, 
  Trash2, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown, 
  Check, 
  X, 
  AlertCircle,
  SlidersHorizontal,
  ChevronDown,
  UserCog,
  RefreshCw,
  Clock
} from "lucide-react";
import { User as UserType, UserRole } from "../types";

interface AdminUsersTableProps {
  users: UserType[];
  limit?: number;
  onToggleRole: (id: string, currentRole: string) => void;
  onDeleteUser?: (id: string) => void;
}

type SortField = "name" | "email" | "role" | "createdAt";
type SortOrder = "asc" | "desc";

// Simple list of beautiful gradient combinations for avatar backgrounds
const AVATAR_GRADIENTS = [
  "from-blue-500 to-indigo-600 text-white",
  "from-purple-500 to-pink-600 text-white",
  "from-emerald-500 to-teal-600 text-white",
  "from-amber-500 to-orange-600 text-white",
  "from-rose-500 to-red-600 text-white",
  "from-cyan-500 to-blue-600 text-white",
];

export default function AdminUsersTable({ users, limit, onToggleRole, onDeleteUser }: AdminUsersTableProps) {
  // Filters & Search State
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "admin" | "user">("all");
  
  // Sorting State
  const [sortField, setSortField] = useState<SortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // User Actions State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [roleUpdatingId, setRoleUpdatingId] = useState<string | null>(null);

  // Helper to assign a consistent gradient to an email string
  const getAvatarGradient = (email: string) => {
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % AVATAR_GRADIENTS.length;
    return AVATAR_GRADIENTS[index];
  };

  // Toggle sort order or field
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
    setCurrentPage(1); // Reset to page 1 on sort change
  };

  // Filter and sort the user list
  const filteredAndSortedUsers = useMemo(() => {
    let result = [...users];

    // 1. Text Search Filter (Name and Email)
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (u) => 
          (u.name && u.name.toLowerCase().includes(query)) || 
          u.email.toLowerCase().includes(query)
      );
    }

    // 2. Role Filter
    if (roleFilter !== "all") {
      result = result.filter((u) => u.role === roleFilter);
    }

    // 3. Sorting logic
    result.sort((a, b) => {
      let valA: string | number = a[sortField] || "";
      let valB: string | number = b[sortField] || "";

      if (sortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else {
        valA = valA.toString().toLowerCase();
        valB = valB.toString().toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    // 4. Apply manual visual limit if defined
    if (limit) {
      return result.slice(0, limit);
    }

    return result;
  }, [users, searchQuery, roleFilter, sortField, sortOrder, limit]);

  // Paginated Slices (Only if limit is not active)
  const paginatedUsers = useMemo(() => {
    if (limit) return filteredAndSortedUsers;
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredAndSortedUsers.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredAndSortedUsers, currentPage, rowsPerPage, limit]);

  const totalPages = Math.ceil(filteredAndSortedUsers.length / rowsPerPage);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Filters Header Block */}
      {!limit && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/40">
          {/* Search bar input */}
          <div className="relative flex-1 max-w-md">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Search user accounts by name or email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-8 py-2 text-xs bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all shadow-sm"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Preset Filters Group */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Role select list */}
            <div className="flex items-center space-x-1.5 bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 p-1 rounded-lg shadow-sm">
              <button
                onClick={() => { setRoleFilter("all"); setCurrentPage(1); }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${
                  roleFilter === "all"
                    ? "bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100 font-semibold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                All
              </button>
              <button
                onClick={() => { setRoleFilter("admin"); setCurrentPage(1); }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${
                  roleFilter === "admin"
                    ? "bg-red-500/10 text-red-600 dark:text-red-400 font-semibold border border-red-500/10"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                Admins
              </button>
              <button
                onClick={() => { setRoleFilter("user"); setCurrentPage(1); }}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-all ${
                  roleFilter === "user"
                    ? "bg-blue-50/80 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 font-semibold border border-blue-200/30 dark:border-blue-900/30"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                Users
              </button>
            </div>

            {/* Quick Rows limit dropdown */}
            <div className="relative">
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="appearance-none pr-8 pl-2.5 py-1.5 text-[11px] font-medium bg-white dark:bg-[#0b0f19] border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500/50 shadow-sm"
              >
                <option value={5}>5 per page</option>
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* Main Table Interface */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-400 uppercase tracking-wider font-mono text-[10px] font-bold bg-slate-50/50 dark:bg-slate-900/30 select-none">
                {/* Column Headers with click-to-sort */}
                <th 
                  onClick={() => handleSort("name")}
                  className="py-3 px-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/20 transition group"
                >
                  <div className="flex items-center space-x-1.5">
                    <span>User Details</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400 opacity-60 group-hover:opacity-100 transition" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort("role")}
                  className="py-3 px-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/20 transition group w-44"
                >
                  <div className="flex items-center space-x-1.5">
                    <span>Active Authorization</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400 opacity-60 group-hover:opacity-100 transition" />
                  </div>
                </th>
                <th 
                  onClick={() => handleSort("createdAt")}
                  className="py-3 px-4 cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/20 transition group w-48"
                >
                  <div className="flex items-center space-x-1.5">
                    <span>Registered On</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400 opacity-60 group-hover:opacity-100 transition" />
                  </div>
                </th>
                <th className="py-3 px-4 text-right w-64">Administrative Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-slate-700 dark:text-slate-300">
              <AnimatePresence mode="popLayout">
                {paginatedUsers.map((usr, index) => {
                  const initials = usr.name 
                    ? usr.name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
                    : usr.email.substring(0, 2).toUpperCase();

                  const isDeleteConfirm = deleteConfirmId === usr.id;
                  const isRoleUpdating = roleUpdatingId === usr.id;

                  return (
                    <motion.tr 
                      key={usr.id}
                      layoutId={`user-row-${usr.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.15, delay: index * 0.02 }}
                      className={`hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors ${
                        isDeleteConfirm ? "bg-rose-50/30 dark:bg-rose-950/10" : ""
                      }`}
                    >
                      {/* Column 1: User Details Avatar & Name & Email */}
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3.5">
                          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${getAvatarGradient(usr.email)} flex items-center justify-center font-semibold text-xs tracking-wide shadow-sm font-sans shrink-0`}>
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 dark:text-slate-100 truncate text-xs">
                              {usr.name || "SaaS Profile Holder"}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono flex items-center mt-0.5 truncate">
                              <Mail className="h-3 w-3 mr-1 opacity-70" />
                              <span>{usr.email}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Column 2: Role Authorization Badges */}
                      <td className="py-4 px-4 font-mono">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider ${
                          usr.role === "admin" 
                            ? "bg-red-500/10 text-red-600 dark:bg-red-500/20 dark:text-red-400 border border-red-500/20 shadow-sm" 
                            : "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-500/20 shadow-sm"
                        }`}>
                          <Shield className="h-3 w-3 mr-1 opacity-80" />
                          {usr.role.toUpperCase()}
                        </span>
                      </td>

                      {/* Column 3: Registration Timestamp */}
                      <td className="py-4 px-4 text-slate-400 dark:text-slate-500 font-mono text-[11px]">
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 opacity-80 text-slate-400" />
                          <span>
                            {new Date(usr.createdAt).toLocaleDateString("en-US", { 
                              year: "numeric", 
                              month: "short", 
                              day: "numeric" 
                            })}
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-400/75 flex items-center mt-0.5 pl-5">
                          <Clock className="h-2.5 w-2.5 mr-0.5" />
                          <span>
                            {new Date(usr.createdAt).toLocaleTimeString("en-US", { 
                              hour: "2-digit", 
                              minute: "2-digit" 
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Column 4: Inline Interactive Commands */}
                      <td className="py-4 px-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <AnimatePresence mode="wait">
                            {/* IF DELETE CONFIRM STATE IS TRIGGERED */}
                            {isDeleteConfirm ? (
                              <motion.div 
                                key="confirm-delete-group"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="flex items-center space-x-1.5 bg-rose-500/10 border border-rose-500/30 px-2 py-1 rounded-lg"
                              >
                                <span className="text-[10px] font-bold text-rose-600 dark:text-rose-400 flex items-center">
                                  <AlertCircle className="h-3.5 w-3.5 mr-1" />
                                  Irreversible. Confirm?
                                </span>
                                <button
                                  onClick={() => {
                                    if (onDeleteUser) onDeleteUser(usr.id);
                                    setDeleteConfirmId(null);
                                  }}
                                  className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[9px] uppercase transition shadow-sm"
                                >
                                  Yes
                                </button>
                                <button
                                  onClick={() => setDeleteConfirmId(null)}
                                  className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded transition"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </motion.div>
                            ) : isRoleUpdating ? (
                              /* IF CHOOSE ROLE DROPDOWN STATE IS TRIGGERED */
                              <motion.div 
                                key="role-update-group"
                                initial={{ opacity: 0, y: -2 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -2 }}
                                className="flex items-center space-x-1.5 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm"
                              >
                                <span className="text-[10px] font-bold text-slate-500">Pick:</span>
                                <button
                                  onClick={() => {
                                    if (usr.role !== "admin") onToggleRole(usr.id, usr.role);
                                    setRoleUpdatingId(null);
                                  }}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold transition ${
                                    usr.role === "admin"
                                      ? "bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed"
                                      : "bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400"
                                  }`}
                                  disabled={usr.role === "admin"}
                                >
                                  Admin
                                </button>
                                <button
                                  onClick={() => {
                                    if (usr.role !== "user") onToggleRole(usr.id, usr.role);
                                    setRoleUpdatingId(null);
                                  }}
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold transition ${
                                    usr.role === "user"
                                      ? "bg-slate-200 dark:bg-slate-700 text-slate-400 cursor-not-allowed"
                                      : "bg-blue-50/80 hover:bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400"
                                  }`}
                                  disabled={usr.role === "user"}
                                >
                                  User
                                </button>
                                <button
                                  onClick={() => setRoleUpdatingId(null)}
                                  className="p-0.5 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 rounded transition"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </motion.div>
                            ) : (
                              /* DEFAULT CONTROLS ROW */
                              <motion.div 
                                key="default-row-controls"
                                className="flex items-center gap-1.5"
                              >
                                {/* Role change modifier */}
                                <button
                                  onClick={() => {
                                    setRoleUpdatingId(usr.id);
                                    setDeleteConfirmId(null);
                                  }}
                                  className="inline-flex items-center px-2 py-1.5 bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-900 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold transition text-slate-700 dark:text-slate-300"
                                >
                                  <UserCog className="h-3 w-3 mr-1" />
                                  Set Role
                                </button>

                                {/* Delete User modifier */}
                                {onDeleteUser && (
                                  <button
                                    onClick={() => {
                                      setDeleteConfirmId(usr.id);
                                      setRoleUpdatingId(null);
                                    }}
                                    className="p-1.5 bg-rose-50 hover:bg-rose-100/80 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 border border-rose-200/40 dark:border-rose-900/40 rounded-lg text-rose-600 dark:text-rose-400 transition"
                                    title="Delete User Record"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>

              {/* EMPTY CORNER CASES */}
              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center bg-slate-50/20 dark:bg-slate-950/5">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertCircle className="h-8 w-8 text-slate-300 dark:text-slate-700" />
                      <p className="text-slate-500 dark:text-slate-400 font-medium text-xs">No match found inside SaaS cluster</p>
                      <p className="text-[10px] text-slate-400 font-mono">Try clearing query terms or broadening scope</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info and Pagination bar */}
        {!limit && filteredAndSortedUsers.length > 0 && (
          <div className="bg-slate-50/50 dark:bg-slate-900/30 px-4 py-3.5 border-t border-slate-100 dark:border-slate-800/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-slate-500 dark:text-slate-400">
            <span className="text-[11px] font-mono">
              Showing <span className="font-semibold text-slate-900 dark:text-slate-100">{Math.min(filteredAndSortedUsers.length, (currentPage - 1) * rowsPerPage + 1)}</span> to{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {Math.min(filteredAndSortedUsers.length, currentPage * rowsPerPage)}
              </span>{" "}
              of <span className="font-semibold text-slate-900 dark:text-slate-100">{filteredAndSortedUsers.length}</span> registered accounts
            </span>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center space-x-1.5 self-end sm:self-auto">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                  // Show current page, and pages close to it, or show ellipsis if too large
                  if (totalPages > 5 && p !== 1 && p !== totalPages && Math.abs(currentPage - p) > 1) {
                    if (p === 2 && currentPage > 3) return <span key="ellipsis-1" className="px-1 text-slate-400 font-mono text-[11px]">...</span>;
                    if (p === totalPages - 1 && currentPage < totalPages - 2) return <span key="ellipsis-2" className="px-1 text-slate-400 font-mono text-[11px]">...</span>;
                    return null;
                  }

                  return (
                    <button
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`min-w-7 h-7 flex items-center justify-center text-[11px] font-semibold rounded-lg border transition ${
                        currentPage === p
                          ? "bg-blue-600 border-blue-600 text-white shadow-sm"
                          : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
