"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import UserDashboardLayout from "../../../components/UserDashboardLayout";

export default function UserSettingsPage() {
  return (
    <ProtectedRoute allowedRole="user">
      <UserDashboardLayout tab="settings" />
    </ProtectedRoute>
  );
}
