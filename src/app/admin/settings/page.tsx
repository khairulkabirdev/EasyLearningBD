"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import AdminDashboardLayout from "../../../components/AdminDashboardLayout";

export default function AdminSettingsPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardLayout tab="settings" />
    </ProtectedRoute>
  );
}
