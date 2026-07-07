"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import UserDashboardLayout from "../../../components/UserDashboardLayout";

export default function UserApiKeysPage() {
  return (
    <ProtectedRoute allowedRole="user">
      <UserDashboardLayout tab="api-keys" />
    </ProtectedRoute>
  );
}
