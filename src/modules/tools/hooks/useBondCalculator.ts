// src/modules/tools/hooks/useBondCalculator.ts
// Rule: business logic + API call only.

import { useState, useCallback } from "react";
import { apiClient }             from "@/shared/services/api.client";
import { API }                   from "@/config/api.config";

export interface BondCalculatorResult {
  loanAmount:        number;
  monthlyPayment:    number;
  totalCost:         number;
  totalInterest:     number;
  transferDuty:      number;
  bondRegistration:  number;
  conveyancingFees:  number;
  totalUpfrontCosts: number;
  breakdown: {
    deposit:          number;
    transferDuty:     number;
    bondRegistration: number;
    conveyancingFees: number;
  };
}

export function useBondCalculator() {
  const [result,  setResult]  = useState<BondCalculatorResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const calculate = useCallback(async (input: {
    propertyPrice: number;
    deposit:       number;
    interestRate:  number;
    termYears:     number;
    propertyId?:   string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient<unknown>(
        API.tools.bondCalculator(),
        { method: "POST", body: JSON.stringify(input), auth: false }
      );
      const d = data as Record<string, unknown>;
      if (d?.success === true) {
        setResult(d.data as BondCalculatorResult);
      } else {
        setError((d?.message as string) ?? "Calculation failed.");
      }
    } catch {
      setError("Could not calculate. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  return { calculate, result, loading, error };
}