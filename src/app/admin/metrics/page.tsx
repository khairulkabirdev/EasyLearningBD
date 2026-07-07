"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

export default function AdminMetricsPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardLayout tab="metrics" />
    </ProtectedRoute>
  );
}
