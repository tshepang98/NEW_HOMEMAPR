"use client";

import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth }      from "@/modules/auth/hooks/useAuth";
import Card, { CardHeader, CardTitle } from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";

export default function AccountPage() {
  const user     = useAuthStore((s) => s.user);
  const { logout } = useAuth();

  return (
    <div className="max-w-xl mx-auto px-4 py-8 flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-gray-900">Account settings</h1>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
        </CardHeader>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
            <span className="text-base font-semibold text-gray-600">
              {user?.email?.slice(0, 2).toUpperCase() ?? "?"}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">{user?.email}</p>
            <p className="text-xs text-gray-400 capitalize">
              {user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : ""}
            </p>
          </div>
        </div>
        <div className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
          Email cannot be changed. Contact support if needed.
        </div>
      </Card>

      {/* Password change */}
      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
        </CardHeader>
        <div className="text-sm text-gray-600">
          Password updates are handled via the `Forgot password` flow (email reset token).
          Use the link on the login page to change your password.
        </div>
      </Card>

      {/* Sign out */}
      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
        </CardHeader>
        <Button variant="danger" onClick={logout}>Sign out</Button>
      </Card>
    </div>
  );
}