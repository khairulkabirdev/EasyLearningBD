"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import UserDashboardLayout from "../../../components/UserDashboardLayout";

export default function UserDashboardPage() {
  return (
    <ProtectedRoute allowedRole="user">
      <UserDashboardLayout tab="overview" />
    </ProtectedRoute>
  );
}
