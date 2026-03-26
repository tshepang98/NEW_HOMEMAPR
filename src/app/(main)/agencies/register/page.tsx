"use client";

// src/app/(main)/agencies/register/page.tsx
// Agency registration — company info + FFC + CIPC

import { useState }     from "react";
import { useRouter }    from "next/navigation";
import Link             from "next/link";
import { Loader2, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { apiClient }    from "@/shared/services/api.client";
import { API }          from "@/config/api.config";
import { useAuthStore } from "@/shared/store/auth.store";
import { cn }           from "@/shared/utils/cn";

function Field({ label, required, error, hint, children }: {
  label:     string;
  required?: boolean;
  error?:    string;
  hint?:     string;
  children:  React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-[12.5px] font-medium text-gray-600 mb-1.5">
        {label} {required && <span className="text-red-400">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-[11.5px] text-gray-400 mt-1">{hint}</p>}
      {error && <p className="text-[11.5px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

export default function AgencyRegisterPage() {
  const router     = useRouter();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const user       = useAuthStore((s) => s.user);

  const [form, setForm] = useState({
    name:          "",
    phone:         "",
    email:         "",
    website:       "",
    cipcNumber:    "",
    ffcNumber:     "",
    ffcExpiryDate: "",
  });
  const [errors,     setErrors]     = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted,  setSubmitted]  = useState(false);
  const [apiError,   setApiError]   = useState<string | null>(null);

  const inputCls = (field: string) => cn(
    "w-full h-10 px-3.5 text-[13.5px] border rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all",
    errors[field] ? "border-red-300" : "border-gray-200"
  );

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim())       e.name       = "Agency name is required";
    if (!form.phone.trim())      e.phone      = "Phone number is required";
    if (!form.email.trim())      e.email      = "Email is required";
    if (!form.cipcNumber.trim()) e.cipcNumber = "CIPC number is required";
    if (!form.ffcNumber.trim())  e.ffcNumber  = "FFC number is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setApiError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.agencies.register(),
        { method: "POST", body: JSON.stringify(form), auth: true }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setSubmitted(true);
      } else {
        setApiError((d?.message as string) ?? "Registration failed.");
      }
    } catch {
      setApiError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <div className="text-center max-w-sm">
          <h1 className="text-[20px] font-bold text-gray-900 mb-2">Sign in to register your agency</h1>
          <p className="text-[14px] text-gray-500 mb-6">You need an account to register an agency.</p>
          <Link href="/register?next=/agencies/register"
            className="flex items-center justify-center h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all mb-2.5">
            Create free account
          </Link>
          <Link href="/login?next=/agencies/register"
            className="flex items-center justify-center h-11 border border-gray-200 text-gray-700 text-[14px] font-medium rounded-xl hover:bg-gray-50 transition-all">
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={28} className="text-green-600" strokeWidth={2} />
          </div>
          <h1 className="text-[22px] font-bold text-gray-900 mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            Application submitted!
          </h1>
          <p className="text-[14px] text-gray-500 mb-6">
            Your agency registration is under review. We'll notify you within 24–48 hours once verified.
          </p>
          <Link href="/dashboard"
            className="flex items-center justify-center h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 transition-all">
            Go to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="max-w-lg mx-auto">
        <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-[#1B4332] transition-colors mb-6">
          <ArrowLeft size={13} strokeWidth={2} /> Back
        </Link>

        <div className="mb-8">
          <h1 className="text-[26px] font-bold text-gray-900 mb-1" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
            Register your agency
          </h1>
          <p className="text-[14px] text-gray-500">
            List your agency on HomeMapr and manage your agents and listings.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 shadow-sm">
          {apiError && (
            <div className="flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-[13px] px-4 py-3 rounded-xl mb-5">
              <AlertCircle size={14} strokeWidth={1.75} /> {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Agency name" required error={errors.name}>
              <input type="text" value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Acme Properties" className={inputCls("name")} />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Phone" required error={errors.phone}>
                <input type="tel" value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+27 11 123 4567" className={inputCls("phone")} />
              </Field>
              <Field label="Email" required error={errors.email}>
                <input type="email" value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="info@agency.co.za" className={inputCls("email")} />
              </Field>
            </div>

            <Field label="Website" hint="Optional">
              <input type="url" value={form.website}
                onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                placeholder="https://agency.co.za" className={inputCls("website")} />
            </Field>

            <Field label="CIPC number" required error={errors.cipcNumber}
              hint="Company registration number from CIPC">
              <input type="text" value={form.cipcNumber}
                onChange={(e) => setForm((f) => ({ ...f, cipcNumber: e.target.value }))}
                placeholder="e.g. 2020/123456/07" className={inputCls("cipcNumber")} />
            </Field>

            <Field label="FFC number" required error={errors.ffcNumber}
              hint="Fidelity Fund Certificate number (PPRA)">
              <input type="text" value={form.ffcNumber}
                onChange={(e) => setForm((f) => ({ ...f, ffcNumber: e.target.value }))}
                placeholder="e.g. FFC-2026-001234" className={inputCls("ffcNumber")} />
            </Field>

            <Field label="FFC expiry date" hint="Optional but recommended">
              <input type="date" value={form.ffcExpiryDate}
                onChange={(e) => setForm((f) => ({ ...f, ffcExpiryDate: e.target.value }))}
                className={inputCls("ffcExpiryDate")} />
            </Field>

            <button type="submit" disabled={submitting}
              className="w-full h-11 bg-[#1B4332] text-white text-[14px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2 mt-2">
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {submitting ? "Submitting..." : "Submit application"}
            </button>
          </form>
        </div>

        <p className="text-[12px] text-gray-400 text-center mt-4">
          Your application will be reviewed by our team within 24–48 hours.
        </p>
      </div>
    </div>
  );
}