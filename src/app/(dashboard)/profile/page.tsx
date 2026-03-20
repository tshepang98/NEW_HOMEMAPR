// src/app/(dashboard)/profile/page.tsx
"use client";

import { useState, useEffect } from "react";
import {
  ShieldCheck, ShieldOff, User, Phone,
  FileText, Building2, Loader2, CheckCircle2, UserPlus, Camera,
} from "lucide-react";
import Link from "next/link";
import * as agentService from "@/modules/agents/services/agent.service";
import { useAuthStore }  from "@/shared/store/auth.store";
import { useUiStore }    from "@/shared/store/ui.store";
import { useAuth }       from "@/modules/auth/hooks/useAuth";
import type { AgentProfile } from "@/modules/agents/services/agent.service";
import Input  from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";

function NoProfileSetup() {
  const user     = useAuthStore((s) => s.user);
  const { logout } = useAuth();
  return (
    <div className="max-w-lg flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">Agent profile unavailable</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          Your agent profile is not available yet. Please contact the administrator to activate it.
        </p>
      </div>
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-start gap-3">
        <UserPlus size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-700">
          No agent profile found for <span className="font-semibold">{user?.email}</span>.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <Link href="/properties">
          <Button variant="secondary" type="button">Browse properties</Button>
        </Link>
        <Button onClick={logout} type="button" fullWidth>
          Sign out
        </Button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const user     = useAuthStore((s) => s.user);
  const addToast = useUiStore((s) => s.addToast);

  const [profile,    setProfile]    = useState<AgentProfile | null>(null);
  const [loading,    setLoading]    = useState(true);
  const [noProfile,  setNoProfile]  = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [saving,     setSaving]     = useState(false);
  const [saved,      setSaved]      = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [phone,     setPhone]     = useState("");
  const [bio,       setBio]       = useState("");

  const [avatarFile,     setAvatarFile]     = useState<File | null>(null);
  const [avatarPreview,  setAvatarPreview]  = useState<string | null>(null);
  const [avatarUploading,setAvatarUploading]= useState(false);

  useEffect(() => {
    return () => {
      if (avatarPreview && avatarPreview.startsWith("blob:")) URL.revokeObjectURL(avatarPreview);
    };
  }, [avatarPreview]);

  useEffect(() => {
    agentService.getAgentMe()
      .then(({ data }) => {
        const d = data as Record<string, unknown>;
        if (d?.success === true) {
          const p = d.data as AgentProfile;
          setProfile(p);
          setFirstName(p.firstName ?? "");
          setLastName(p.lastName   ?? "");
          setPhone(p.phone         ?? "");
          setBio(p.bio             ?? "");
          setAvatarFile(null);
          setAvatarPreview(null);
        } else {
          setNoProfile(true);
        }
      })
      .catch(() => setFetchError("Could not load your profile. Please refresh."))
      .finally(() => setLoading(false));
  }, []);

  async function handleUploadAvatar() {
    if (!avatarFile) return;
    setAvatarUploading(true);
    try {
      const { data } = await agentService.uploadAgentAvatar(avatarFile);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        setProfile(d.data as AgentProfile);
        setAvatarFile(null);
        setAvatarPreview(null);
        addToast("Profile photo updated.", "success");
      } else {
        addToast((d?.message as string | undefined) ?? "Failed to upload photo.", "error");
      }
    } catch {
      addToast("Failed to upload photo. Please try again.", "error");
    } finally {
      setAvatarUploading(false);
    }
  }

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    try {
      const { data } = await agentService.updateAgent(profile.id, {
        firstName: firstName.trim(),
        lastName:  lastName.trim(),
        phone:     phone.trim()  || undefined,
        bio:       bio.trim()    || undefined,
      });
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setProfile(d.data as AgentProfile);
        setSaved(true);
        addToast("Profile updated.", "success");
        setTimeout(() => setSaved(false), 3000);
      } else {
        addToast((d?.message as string | undefined) ?? "Failed to save.", "error");
      }
    } catch {
      addToast("Something went wrong.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={22} className="animate-spin text-gray-300" />
    </div>
  );

  if (fetchError) return (
    <div className="max-w-xl py-12">
      <p className="text-sm text-gray-400">{fetchError}</p>
    </div>
  );

  if (noProfile) return (
    <NoProfileSetup />
  );

  if (!profile) return null;

  const initials = `${profile.firstName?.[0] ?? ""}${profile.lastName?.[0] ?? ""}`.toUpperCase() || "?";
  const isDirty  = firstName !== (profile.firstName ?? "") || lastName !== (profile.lastName ?? "") ||
                   phone     !== (profile.phone     ?? "") || bio      !== (profile.bio      ?? "");

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <h1 className="text-lg font-semibold text-gray-900">Profile</h1>
        <p className="text-sm text-gray-400 mt-0.5">Your public agent profile — visible to buyers on your listings.</p>
      </div>

      {/* Avatar + status */}
      <div className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-2xl">
        <div className="flex flex-col items-start gap-3">
          <div className="w-16 h-16 rounded-full bg-gray-900 flex items-center justify-center flex-shrink-0 overflow-hidden">
            {(avatarPreview ?? profile.avatarUrl)
              ? <img
                  src={avatarPreview ?? (profile.avatarUrl as string)}
                  alt={profile.firstName}
                  className="w-full h-full rounded-full object-cover"
                />
              : <span className="text-white text-xl font-semibold">{initials}</span>
            }
          </div>

          <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer">
            <Camera size={14} className="text-gray-500" />
            Change photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (avatarPreview && avatarPreview.startsWith("blob:")) {
                  URL.revokeObjectURL(avatarPreview);
                }
                setAvatarFile(file);
                setAvatarPreview(URL.createObjectURL(file));
              }}
            />
          </label>

          {avatarPreview && avatarPreview.startsWith("blob:") && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => void handleUploadAvatar()}
              loading={avatarUploading}
              disabled={avatarUploading}
            >
              Upload
            </Button>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900">{profile.firstName} {profile.lastName}</p>
          <p className="text-sm text-gray-400 truncate">{profile.user?.email ?? user?.email}</p>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {profile.verified ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-full">
                <ShieldCheck size={11} /> Verified agent
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">
                <ShieldOff size={11} /> Pending verification
              </span>
            )}
            {profile.agency && (
              <span className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                <Building2 size={11} /> {profile.agency.name}
              </span>
            )}
          </div>

          {profile.bio && (
            <p className="text-sm text-gray-600 leading-relaxed mt-3 whitespace-pre-line">
              {profile.bio}
            </p>
          )}
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col gap-5">
        <p className="text-sm font-semibold text-gray-700">Personal information</p>
        <div className="grid grid-cols-2 gap-4">
          <Input label="First name" name="firstName" placeholder="John"  value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <Input label="Last name"  name="lastName"  placeholder="Smith" value={lastName}  onChange={(e) => setLastName(e.target.value)}  />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-phone" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <Phone size={13} className="text-gray-400" /> Phone number
          </label>
          <input id="profile-phone" name="phone" type="tel" placeholder="+27 82 123 4567" value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-bio" className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
            <FileText size={13} className="text-gray-400" /> Bio
            <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <textarea id="profile-bio" name="bio" placeholder="Your experience, specialties, areas you cover..." value={bio}
            onChange={(e) => setBio(e.target.value)} rows={4} maxLength={500}
            className="w-full rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 resize-none"
          />
          <p className="text-xs text-gray-400 text-right">{bio.length}/500</p>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Button onClick={handleSave} loading={saving} disabled={!isDirty || saving}>
            Save changes
          </Button>
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-green-600">
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
        </div>
      </div>

      {/* Account — read only */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 flex flex-col gap-3">
        <p className="text-sm font-semibold text-gray-700">Account</p>
        <div className="flex items-center gap-3 py-2 border-b border-gray-100">
          <User size={14} className="text-gray-400 flex-shrink-0" />
          <div>
            <p className="text-xs text-gray-400">Email</p>
            <p className="text-sm text-gray-900">{profile.user?.email ?? user?.email}</p>
          </div>
        </div>
        <p className="text-xs text-gray-400">Email cannot be changed. Contact support if needed.</p>
      </div>

      {/* Verification notice */}
      {!profile.verified && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-100 rounded-2xl p-4">
          <ShieldOff size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">Verification pending</p>
            <p className="text-xs text-amber-600 mt-0.5">
              Our team will review and verify your account. Once verified, your listings show a verified badge and rank higher in search results.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}