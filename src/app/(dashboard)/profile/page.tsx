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

export default function ProfilePage() {
  const user     = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  const addToast = useUiStore((s) => s.addToast);

  const [name,    setName]    = useState("");
  const [phone,   setPhone]   = useState("");
  const [bio,     setBio]     = useState("");
  const [saving,  setSaving]  = useState(false);

  async function handleSave() {
    if (!user?.agentId) {
      addToast("No agent profile linked to this account.", "warning");
      return;
    }
    setSaving(true);
    try {
      const { data } = await apiClient(
        API.agents.update(user.agentId),
        {
          method: "PUT",
          body:   JSON.stringify({ name, phone, bio }),
          auth:   true,
        }
      );
      if ((data as { success: boolean }).success) {
        addToast("Profile updated.", "success");
      } else {
        addToast("Failed to update profile.", "error");
      }
    } catch {
      addToast("Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl flex flex-col gap-6">
      <h1 className="text-lg font-semibold text-gray-900">Profile</h1>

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
          Email and role cannot be changed here. Contact support if needed.
        </div>
      </Card>

      {/* Agent profile (only if agentId exists) */}
      {user?.agentId && (
        <Card>
          <CardHeader>
            <CardTitle>Agent profile</CardTitle>
          </CardHeader>
          <div className="flex flex-col gap-4">
            <Input
              label="Display name"
              placeholder="Your name as shown on listings"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Phone number"
              placeholder="+27 ..."
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Bio</label>
              <textarea
                placeholder="A short bio shown on your listings..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 resize-none"
              />
            </div>
            <Button onClick={handleSave} loading={saving}>Save changes</Button>
          </div>
        </Card>
      )}

      {/* Danger zone */}
      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
        </CardHeader>
        <Button variant="danger" onClick={logout}>Sign out</Button>
      </Card>
    </div>
  );
}