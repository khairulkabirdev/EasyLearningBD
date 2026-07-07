"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

export default function AdminLogsPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardLayout tab="logs" />
    </ProtectedRoute>
  );
}
