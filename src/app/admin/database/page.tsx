"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

export default function AdminDatabasePage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardLayout tab="database" />
    </ProtectedRoute>
  );
}
