"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import UserDashboardLayout from "../../../components/UserDashboardLayout";

export default function UserIntegrationsPage() {
  return (
    <ProtectedRoute allowedRole="user">
      <UserDashboardLayout tab="integrations" />
    </ProtectedRoute>
  );
}
