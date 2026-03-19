"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/shared/store/auth.store";
import * as agentService from "@/modules/agents/services/agent.service";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import {
  CheckCircle2,
  UserCheck,
  Home,
  TrendingUp,
  MessageSquare,
} from "lucide-react";

const BENEFITS = [
  { icon: Home, text: "Reach thousands of active property buyers" },
  { icon: MessageSquare, text: "Receive direct enquiries from interested buyers" },
  { icon: TrendingUp, text: "Featured listing options to boost your visibility" },
  { icon: UserCheck, text: "Verified agent badge builds buyer trust" },
];

const HOW_IT_WORKS = [
  {
    n: "1",
    t: "Plan selected",
    d: "You chose a listing package — billing happens only when you publish after approval.",
  },
  {
    n: "2",
    t: "Submit your application",
    d: "Tell us who you are so we can verify you as a lister.",
  },
  {
    n: "3",
    t: "Email confirmation & listing",
    d: "We email you when you’re approved; then you complete the listing wizard.",
  },
];

type Props = {
  /** Shown when user arrived from plan selection */
  selectedPlanLabel?: string | null;
};

export default function ApplyToListForm({ selectedPlanLabel }: Props) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setAgentId = useAuthStore((s) => s.setAgentId);

  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        lastName: lastName.trim(),
        phone: phone.trim(),
        bio: bio.trim() || undefined,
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
        <h2 className="text-xl font-semibold text-gray-900 mb-3">Application submitted!</h2>
        <p className="text-gray-500 text-sm max-w-sm mx-auto mb-8">
          We&apos;ll email you at{" "}
          <span className="text-gray-700 font-medium">{user?.email}</span> when your account is
          approved. After that you can finish your listing in the wizard — you&apos;ll only be
          charged for the plan you chose when you publish.
        </p>
        <Button variant="secondary" onClick={() => router.push("/properties")}>
          Continue browsing
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-10">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Submit your application
        </h1>
        <p className="text-gray-500 text-sm max-w-md mx-auto">
          Almost there — tell us a bit about yourself. We&apos;ll verify your account and email you
          when you can complete your listing.
        </p>
        {selectedPlanLabel ? (
          <p className="text-sm text-gray-700 font-medium mt-4 inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2">
            Plan: <span className="text-gray-900">{selectedPlanLabel}</span>
          </p>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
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
                About you <span className="text-gray-400 font-normal">(optional)</span>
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
              <span className="text-gray-600 font-medium">{user?.email}</span> about approval and
              next steps.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
