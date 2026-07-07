"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardLayout tab="overview" />
    </ProtectedRoute>
  );
}
