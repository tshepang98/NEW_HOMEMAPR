"use client";

import { useState } from "react";
import { useAuthStore } from "@/shared/store/auth.store";
import { useAuth }      from "@/modules/auth/hooks/useAuth";
import { useUiStore }   from "@/shared/store/ui.store";
import { apiClient }    from "@/shared/services/api.client";
import { API }          from "@/config/api.config";
import Card, { CardHeader, CardTitle } from "@/shared/components/ui/Card";
import Input  from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

export default function AccountPage() {
  const user     = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const addToast = useUiStore((s) => s.addToast);

  // Password change
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword,     setNewPassword]     = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPw,        setSavingPw]        = useState(false);
  const [pwError,         setPwError]         = useState<string | null>(null);

  async function handlePasswordChange() {
    setPwError(null);
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setPwError("Password must be at least 8 characters.");
      return;
    }
    setSavingPw(true);
    try {
      const { data } = await apiClient(API.users.password(), {
        method: "PATCH",
        body:   JSON.stringify({ currentPassword, newPassword }),
        auth:   true,
      });
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        addToast("Password updated successfully.", "success");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPwError((d?.message as string | undefined) ?? "Failed to update password.");
      }
    } catch {
      setPwError("Something went wrong.");
    } finally {
      setSavingPw(false);
    }
  }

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

      {/* Change password */}
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-4">
          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            placeholder="Enter current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label="New password"
            name="newPassword"
            type="password"
            placeholder="At least 8 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            placeholder="Repeat new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          {pwError && <p className="text-xs text-red-500">{pwError}</p>}
          <Button
            onClick={handlePasswordChange}
            loading={savingPw}
            disabled={!currentPassword || !newPassword || !confirmPassword}
          >
            Update password
          </Button>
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