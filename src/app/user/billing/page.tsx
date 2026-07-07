"use client";

import { ProtectedRoute } from "../../../components/RoleProtection";
import UserDashboardLayout from "../../../components/UserDashboardLayout";

export default function UserBillingPage() {
  return (
    <ProtectedRoute allowedRole="user">
      <UserDashboardLayout tab="billing" />
    </ProtectedRoute>
  );
}
