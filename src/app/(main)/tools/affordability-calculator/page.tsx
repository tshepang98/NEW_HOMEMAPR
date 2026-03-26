"use client";

// src/app/(main)/tools/affordability-calculator/page.tsx

import { useState }    from "react";
import { Loader2 }     from "lucide-react";
import { apiClient }   from "@/shared/services/api.client";
import { API }         from "@/config/api.config";
import { formatPrice } from "@/shared/utils/format";

interface AffordabilityResult {
  maxAffordablePrice: number;
  maxLoanAmount:      number;
  maxMonthlyPayment:  number;
  recommendedDeposit: number;
  message:            string;
}

const PRIME_RATE = 11.75;

export default function AffordabilityCalculatorPage() {
  const [income,   setIncome]   = useState("");
  const [expenses, setExpenses] = useState("");
  const [rate,     setRate]     = useState(String(PRIME_RATE));
  const [term,     setTerm]     = useState("20");
  const [result,   setResult]   = useState<AffordabilityResult | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.tools.affordabilityCalculator(),
        {
          method: "POST",
          body:   JSON.stringify({
            grossMonthlyIncome: Number(income),
            monthlyExpenses:    Number(expenses),
            interestRate:       Number(rate),
            termYears:          Number(term),
          }),
          auth: false,
        }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) setResult(d.data as AffordabilityResult);
      else setError((d?.message as string) ?? "Calculation failed.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "w-full h-11 px-4 text-[14px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all";
  const labelCls = "block text-[12.5px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide";

  const disposable = (Number(income) || 0) - (Number(expenses) || 0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="mb-10">
        <h1 className="text-[32px] font-bold text-gray-900 mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
          Affordability Calculator
        </h1>
        <p className="text-[15px] text-gray-500">
          Find out how much property you can afford based on your income and expenses.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={labelCls}>Gross monthly income (R)</label>
            <input type="number" value={income} onChange={(e) => setIncome(e.target.value)}
              placeholder="e.g. 45000" required className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Monthly expenses (R)</label>
            <input type="number" value={expenses} onChange={(e) => setExpenses(e.target.value)}
              placeholder="e.g. 15000" required className={inputCls} />
            {disposable > 0 && (
              <p className="text-[12px] text-[#1B4332] font-medium mt-1">
                Disposable income: {formatPrice(disposable)}/month
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Interest rate (%)</label>
              <input type="number" min={1} max={30} step={0.25}
                value={rate} onChange={(e) => setRate(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Loan term</label>
              <select value={term} onChange={(e) => setTerm(e.target.value)} className={inputCls}>
                {[10,15,20,25,30].map((y) => <option key={y} value={y}>{y} years</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading}
            className="w-full h-12 bg-[#1B4332] text-white text-[15px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2">
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Calculating..." : "Calculate affordability"}
          </button>
          {error && <p className="text-[13px] text-red-500">{error}</p>}
        </form>

        <div className="space-y-4">
          {result ? (
            <>
              <div className="bg-[#1B4332] text-white rounded-2xl p-6 text-center">
                <p className="text-[13px] text-white/70 mb-1">Maximum property price</p>
                <p className="text-[36px] font-bold">{formatPrice(result.maxAffordablePrice)}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Max loan amount",     value: formatPrice(result.maxLoanAmount)      },
                  { label: "Max monthly payment", value: formatPrice(result.maxMonthlyPayment)  },
                  { label: "Recommended deposit", value: formatPrice(result.recommendedDeposit) },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] text-gray-400 mb-1">{label}</p>
                    <p className="text-[14px] font-bold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>
              {result.message && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-[13px] text-blue-800">{result.message}</p>
                </div>
              )}
            </>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
              <p className="text-[15px] font-semibold text-gray-700 mb-1">Enter your income details</p>
              <p className="text-[13px] text-gray-400">Your affordability estimate will appear here.</p>
            </div>
          )}
        </div>
      </div>

      <p className="text-[11.5px] text-gray-400 mt-8">
        * Based on a 30% debt-to-income ratio guideline. Banks assess affordability differently. Consult a bond originator for a pre-qualification.
      </p>
    </div>
  );
}