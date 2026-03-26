import Link from "next/link";

export default function OnboardingAgentPage() {
  return (
    <div className="pt-16 max-w-2xl mx-auto px-4 sm:px-6">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Agent onboarding</h1>
      <p className="text-sm text-gray-600 mb-6">
        This route is a deprecated onboarding placeholder. Continue to the current Agents Zone flow.
      </p>
      <Link
        href="/agents-zone"
        className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#1B4332] text-white text-sm font-medium hover:opacity-90 transition-opacity"
      >
        Go to Agents Zone
      </Link>
    </div>
  );
}