"use client";

import { useState }      from "react";
import { useRouter }     from "next/navigation";
import { useAuthStore }  from "@/shared/store/auth.store";
import { useUiStore }    from "@/shared/store/ui.store";
import * as agentService from "@/modules/agents/services/agent.service";
import PlanSelector      from "@/modules/listings/components/PlanSelector";
import Input             from "@/shared/components/ui/Input";
import Button            from "@/shared/components/ui/Button";
import {
  CheckCircle2, UserCheck, Home,
  TrendingUp, MessageSquare, ArrowRight,
} from "lucide-react";

const BENEFITS = [
  { icon: Home,          text: "Reach thousands of active property buyers"         },
  { icon: MessageSquare, text: "Receive direct enquiries from interested buyers"   },
  { icon: TrendingUp,    text: "Featured listing options to boost your visibility" },
  { icon: UserCheck,     text: "Verified agent badge builds buyer trust"           },
];

const HOW_IT_WORKS = [
  { n: "1", t: "Submit your details",  d: "Fill in the short form — takes less than 2 minutes."             },
  { n: "2", t: "We verify you",        d: "Our team reviews and activates your account within 24 hours."    },
  { n: "3", t: "Start listing",        d: "Choose a plan, publish your property and start getting enquiries." },
];

// ─── Application form (USER role) ────────────────────────────────────────────
function ApplyToListForm() {
  const router     = useRouter();
  const user       = useAuthStore((s) => s.user);
  const setAgentId = useAuthStore((s) => s.setAgentId);
  const addToast   = useUiStore((s) => s.addToast);

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName,  setLastName]  = useState(user?.lastName  ?? "");
  const [phone,     setPhone]     = useState("");
  const [bio,       setBio]       = useState("");
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  async function handleApply() {
    if (!firstName.trim() || !lastName.trim() || !phone.trim()) {
      setError("Please fill in your first name, last name and phone number.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const { data } = await agentService.createAgentProfile({
        firstName: firstName.trim(),
        lastName:  lastName.trim(),
        phone:     phone.trim(),
        bio:       bio.trim() || undefined,
      });
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) {
        const profile = d.data as { id: string };
        setAgentId(profile.id);
        setSubmitted(true);
      } else {
        const msg = (d?.message as string | undefined) ?? "";
        if (msg.toLowerCase().includes("already") || msg.toLowerCase().includes("exists")) {
          setSubmitted(true);
        } else {
          setError(msg || "Something went wrong. Please try again.");
        }
      }
    } catch {
      setError("Could not connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={32} className="text-green-500" strokeWidth={1.5} />
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mb-3">
          Application submitted!
        </h2>
        <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
          Our team will review your details and verify your account within 24 hours.
          Once verified, you can start listing properties immediately.
        </p>
        <Button variant="secondary" onClick={() => router.push("/properties")}>
          Continue browsing
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          List your property on HomeMapr
        </h1>
        <p className="text-gray-500 text-sm max-w-md mx-auto">
          Submit your details below. Our team will verify your account and
          you&apos;ll be listing within 24 hours — completely free to apply.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left — Benefits + How it works */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-4">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-gray-700" strokeWidth={1.75} />
                </div>
                <p className="text-sm text-gray-600 mt-1.5">{text}</p>
              </div>
            ))}
          </div>

          <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
              How it works
            </p>
            {HOW_IT_WORKS.map(({ n, t, d }) => (
              <div key={n} className="flex items-start gap-3 mb-4 last:mb-0">
                <div className="w-6 h-6 rounded-full bg-gray-900 text-white flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5">
                  {n}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{t}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right — Application form */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
          <p className="text-sm font-semibold text-gray-900 mb-5">Your details</p>

          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="First name"
                name="firstName"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <Input
                label="Last name"
                name="lastName"
                placeholder="Smith"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>

            <Input
              label="Phone number"
              name="phone"
              type="tel"
              placeholder="+27 82 123 4567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label htmlFor="bio" className="text-sm font-medium text-gray-700">
                About you{" "}
                <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <textarea
                id="bio"
                name="bio"
                placeholder="e.g. Private seller, or estate agent with 5 years experience in Johannesburg..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full rounded-[10px] border border-gray-200 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900/10 resize-none"
              />
            </div>

            {error && (
              <p className="text-xs text-red-500 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <Button onClick={handleApply} loading={loading} fullWidth>
              Submit application
            </Button>

            <p className="text-xs text-gray-400 text-center leading-relaxed">
              We&apos;ll contact you at{" "}
              <span className="text-gray-600 font-medium">{user?.email}</span>{" "}
              once your account is verified.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Guest CTA (not logged in) ────────────────────────────────────────────────
function GuestCTA() {
  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-6">
        <Home size={28} className="text-gray-700" strokeWidth={1.5} />
      </div>
      <h1 className="text-2xl font-semibold text-gray-900 mb-3">
        List your property on HomeMapr
      </h1>
      <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
        Create a free account to get started. It only takes 2 minutes and
        your property could be live within 24 hours.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <a href="/register?next=/list-privately">
          <Button rightIcon={<ArrowRight size={14} />}>
            Create free account
          </Button>
        </a>
        <a href="/login?next=/list-privately">
          <Button variant="secondary">Sign in</Button>
        </a>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ListPrivatelyPage() {
  const user       = useAuthStore((s) => s.user);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const _hydrated  = useAuthStore((s) => s._hydrated);

  // Wait for store to hydrate from localStorage
  if (!_hydrated) return null;

  // Not logged in → show sign up / sign in CTA
  if (!isLoggedIn) return <GuestCTA />;

  // Agent or Admin → already verified, show plan selector
  if (user?.role === "AGENT" || user?.role === "ADMIN") return <PlanSelector />;

  // USER role → show application form
  return <ApplyToListForm />;
}