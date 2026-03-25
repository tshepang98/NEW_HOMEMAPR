"use client";

// src/app/(main)/onboarding/agent/page.tsx
// Called after AGENT registration. Creates the agent profile via POST /agents.

import { useState }     from "react";
import { useRouter }    from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import * as agentService from "@/modules/agents/services/agent.service";
import { useAuthStore }  from "@/shared/store/auth.store";
import { cn }            from "@/shared/utils/cn";

type AgentType = "INDEPENDENT" | "FRANCHISE" | "AGENCY_AGENT";

const AGENT_TYPES: { value: AgentType; label: string; desc: string }[] = [
  { value: "INDEPENDENT",   label: "Independent",   desc: "I operate on my own"         },
  { value: "FRANCHISE",     label: "Franchise",     desc: "I belong to a franchise"      },
  { value: "AGENCY_AGENT",  label: "Agency Agent",  desc: "I work for an agency"         },
];

function Field({ label, required, error, children }: {
  label:    string;
  required?: boolean;
  error?:   string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12.5px] font-medium text-gray-600 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {error && <p className="text-[11.5px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default function AgentOnboardingPage() {
  const router = useRouter();
  const store  = useAuthStore();
  const user   = store.user;

  const [form, setForm] = useState({
    firstName:   user?.firstName ?? "",
    lastName:    user?.lastName  ?? "",
    phone:       (user as unknown as {phone?: string})?.phone ?? "",
    bio:         "",
    agentType:   "INDEPENDENT" as AgentType,
    ppraNumber:  "",
    ffcNumber:   "",
  });
  const [errors,     setErrors]     = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError,   setApiError]   = useState<string | null>(null);

  function validate() {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim())  e.lastName  = "Last name is required";
    if (!form.phone.trim())     e.phone     = "Phone number is required";
    if (!form.ppraNumber.trim()) e.ppraNumber = "PPRA number is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const { data } = await agentService.createAgentProfile({
        firstName:  form.firstName.trim(),
        lastName:   form.lastName.trim(),
        phone:      form.phone.trim(),
        bio:        form.bio.trim() || undefined,
        agentType:  form.agentType,
        ppraNumber: form.ppraNumber.trim(),
        ffcNumber:  form.ffcNumber.trim() || undefined,
      });
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        const profile = d.data as { id: string };
        store.setAgentId(profile.id);
        router.push("/dashboard");
      } else {
        setApiError((d?.message as string) ?? "Failed to create profile.");
      }
    } catch {
      setApiError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-[14px] bg-[#1B4332] flex items-center justify-center mx-auto mb-4">
            <span className="text-white text-xl font-bold" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>H</span>
          </div>
          <h1 className="text-[26px] font-bold text-gray-900 mb-1.5" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            Set up your agent profile
          </h1>
          <p className="text-[14px] text-gray-500">
            Complete your profile to start listing properties.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
          {apiError && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl mb-5">
              <AlertCircle size={15} strokeWidth={1.75} />
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div className="grid grid-cols-2 gap-4">
              <Field label="First name" required error={errors.firstName}>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                  className={cn(
                    "w-full h-10 px-3.5 text-[13.5px] border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332] transition-all",
                    errors.firstName ? "border-red-300" : "border-gray-200"
                  )}
                />
              </Field>
              <Field label="Last name" required error={errors.lastName}>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                  className={cn(
                    "w-full h-10 px-3.5 text-[13.5px] border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332] transition-all",
                    errors.lastName ? "border-red-300" : "border-gray-200"
                  )}
                />
              </Field>
            </div>

            {/* Phone */}
            <Field label="Phone number" required error={errors.phone}>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+27 82 123 4567"
                className={cn(
                  "w-full h-10 px-3.5 text-[13.5px] border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332] transition-all",
                  errors.phone ? "border-red-300" : "border-gray-200"
                )}
              />
            </Field>

            {/* Agent type */}
            <Field label="Agent type" required>
              <div className="grid grid-cols-3 gap-2.5">
                {AGENT_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, agentType: t.value }))}
                    className={cn(
                      "flex flex-col items-center gap-1 px-3 py-3 rounded-xl border text-center transition-all",
                      form.agentType === t.value
                        ? "bg-[#1B4332]/8 border-[#1B4332] text-[#1B4332]"
                        : "border-gray-200 text-gray-600 hover:border-gray-300",
                    )}
                  >
                    <span className="text-[13px] font-semibold">{t.label}</span>
                    <span className="text-[10.5px] text-gray-400 leading-tight">{t.desc}</span>
                  </button>
                ))}
              </div>
            </Field>

            {/* PPRA */}
            <Field label="PPRA Number" required error={errors.ppraNumber}>
              <input
                type="text"
                value={form.ppraNumber}
                onChange={(e) => setForm((f) => ({ ...f, ppraNumber: e.target.value }))}
                placeholder="e.g. 1234567"
                className={cn(
                  "w-full h-10 px-3.5 text-[13.5px] border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332] transition-all",
                  errors.ppraNumber ? "border-red-300" : "border-gray-200"
                )}
              />
              <p className="text-[11px] text-gray-400 mt-1">Your Property Practitioners Regulatory Authority number</p>
            </Field>

            {/* FFC */}
            <Field label="FFC Number (optional)">
              <input
                type="text"
                value={form.ffcNumber}
                onChange={(e) => setForm((f) => ({ ...f, ffcNumber: e.target.value }))}
                placeholder="e.g. FFC-2026-001"
                className="w-full h-10 px-3.5 text-[13.5px] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332] transition-all"
              />
            </Field>

            {/* Bio */}
            <Field label="Bio (optional)">
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Tell buyers about your experience and areas you specialise in..."
                className="w-full px-3.5 py-2.5 text-[13.5px] border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1B4332]/10 focus:border-[#1B4332] transition-all resize-none"
              />
            </Field>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {submitting ? <Loader2 size={15} className="animate-spin" /> : <ArrowRight size={15} strokeWidth={2} />}
              {submitting ? "Creating profile..." : "Create profile & continue"}
            </button>
          </form>
        </div>

        <p className="text-center text-[12px] text-gray-400 mt-4">
          Your profile will be reviewed and verified within 24 hours.
        </p>
      </div>
    </div>
  );
}