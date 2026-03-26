"use client";

// src/app/(main)/tools/bond-calculator/page.tsx

import { useState }       from "react";
import { Loader2 }        from "lucide-react";
import { useBondCalculator } from "@/modules/tools/hooks/useBondCalculator";
import { formatPrice }    from "@/shared/utils/format";
import { cn }             from "@/shared/utils/cn";

const PRIME_RATE = 11.75;

export default function BondCalculatorPage() {
  const { calculate, result, loading, error } = useBondCalculator();

  const [price,    setPrice]    = useState("");
  const [deposit,  setDeposit]  = useState("");
  const [rate,     setRate]     = useState(String(PRIME_RATE));
  const [term,     setTerm]     = useState("20");

  const priceNum   = Number(price)   || 0;
  const depositNum = Number(deposit) || 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!priceNum) return;
    calculate({
      propertyPrice: priceNum,
      deposit:       depositNum,
      interestRate:  Number(rate),
      termYears:     Number(term),
    });
  }

  const inputCls = "w-full h-11 px-4 text-[14px] border border-gray-200 rounded-xl focus:outline-none focus:border-[#1B4332] focus:ring-2 focus:ring-[#1B4332]/10 transition-all";
  const labelCls = "block text-[12.5px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide";

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12" style={{ fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <div className="mb-10">
        <h1 className="text-[32px] font-bold text-gray-900 mb-2" style={{ fontFamily: "'Fraunces', Georgia, serif" }}>
          Bond Calculator
        </h1>
        <p className="text-[15px] text-gray-500">
          Estimate your monthly repayment, transfer duty and total upfront costs.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className={labelCls}>Property price (R)</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 2500000" required className={inputCls} />
            {priceNum > 0 && (
              <p className="text-[12px] text-[#1B4332] font-medium mt-1">{formatPrice(priceNum)}</p>
            )}
          </div>

          <div>
            <label className={labelCls}>Deposit (R)</label>
            <input type="number" value={deposit} onChange={(e) => setDeposit(e.target.value)}
              placeholder="e.g. 250000 (10%)" className={inputCls} />
            {depositNum > 0 && priceNum > 0 && (
              <p className="text-[12px] text-gray-400 mt-1">
                {((depositNum / priceNum) * 100).toFixed(1)}% of purchase price
              </p>
            )}
          </div>

          {/* Deposit slider */}
          {priceNum > 0 && (
            <div>
              <label className={labelCls}>Deposit slider</label>
              <input type="range" min={0} max={priceNum * 0.5} step={10000}
                value={depositNum}
                onChange={(e) => setDeposit(e.target.value)}
                className="w-full accent-[#1B4332]"
              />
              <div className="flex justify-between text-[11px] text-gray-400 mt-1">
                <span>R0</span>
                <span>{formatPrice(priceNum * 0.5)}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Interest rate (%)</label>
              <input type="number" min={1} max={30} step={0.25}
                value={rate} onChange={(e) => setRate(e.target.value)}
                className={inputCls} />
              <p className="text-[11px] text-gray-400 mt-1">Prime: {PRIME_RATE}%</p>
            </div>
            <div>
              <label className={labelCls}>Loan term</label>
              <select value={term} onChange={(e) => setTerm(e.target.value)}
                className={inputCls}>
                {[5,10,15,20,25,30].map((y) => (
                  <option key={y} value={y}>{y} years</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading || !priceNum}
            className="w-full h-12 bg-[#1B4332] text-white text-[15px] font-semibold rounded-xl hover:bg-[#1B4332]/90 disabled:opacity-60 transition-all flex items-center justify-center gap-2">
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Calculating..." : "Calculate"}
          </button>

          {error && <p className="text-[13px] text-red-500">{error}</p>}
        </form>

        {/* Results */}
        <div className="space-y-4">
          {result ? (
            <>
              <div className="bg-[#1B4332] text-white rounded-2xl p-6 text-center">
                <p className="text-[13px] text-white/70 mb-1">Monthly repayment</p>
                <p className="text-[36px] font-bold">{formatPrice(result.monthlyPayment)}</p>
                <p className="text-[12px] text-white/60 mt-1">
                  over {term} years at {rate}% p.a.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Loan amount",        value: formatPrice(result.loanAmount)        },
                  { label: "Total repayment",     value: formatPrice(result.totalCost)         },
                  { label: "Total interest",      value: formatPrice(result.totalInterest)     },
                  { label: "Transfer duty",       value: formatPrice(result.transferDuty)      },
                  { label: "Bond registration",   value: formatPrice(result.bondRegistration)  },
                  { label: "Conveyancing fees",   value: formatPrice(result.conveyancingFees)  },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl p-4">
                    <p className="text-[11px] text-gray-400 mb-1">{label}</p>
                    <p className="text-[14px] font-bold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                <p className="text-[12px] font-semibold text-amber-800 mb-1">Total upfront costs</p>
                <p className="text-[22px] font-bold text-amber-900">{formatPrice(result.totalUpfrontCosts)}</p>
                <p className="text-[11px] text-amber-700 mt-1">
                  Deposit + transfer duty + bond registration + conveyancing
                </p>
              </div>
            </>
          ) : (
            <div className="bg-gray-50 rounded-2xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[300px]">
              <p className="text-[15px] font-semibold text-gray-700 mb-1">Enter property details</p>
              <p className="text-[13px] text-gray-400">Your repayment estimate will appear here.</p>
            </div>
          )}
        </div>
      </div>

      <p className="text-[11.5px] text-gray-400 mt-8">
        * Estimates only. Actual costs depend on bank, credit profile and conveyancer. Consult a bond originator for a formal quote.
      </p>
    </div>
  );
}