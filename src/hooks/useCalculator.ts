import { useState, useMemo, useCallback } from 'react';

export interface CalculatorState {
  totalInsurance: number;
  funeralCost: number;
  bankInsuranceToPartner: number;
  loanOverride: number | null;
  houseBuyoutPrice: number;
  thresholdSalePrice: number;
  amountForgiven: number;
  extraPayoutAbove: number;
  mortgage: number;
  additionalCosts: number;
  salePrice: number;
}

const DEFAULTS: CalculatorState = {
  totalInsurance: 1168000,
  funeralCost: 100000,
  bankInsuranceToPartner: 280000,
  loanOverride: 788000,
  houseBuyoutPrice: 6500000,
  thresholdSalePrice: 6500000,
  amountForgiven: 100000,
  extraPayoutAbove: 0,
  mortgage: 3120000,
  additionalCosts: 200000,
  salePrice: 6400000,
};

export function useCalculator() {
  const [state, setState] = useState<CalculatorState>(DEFAULTS);

  const update = useCallback(<K extends keyof CalculatorState>(key: K, value: CalculatorState[K]) => {
    setState(prev => ({ ...prev, [key]: value }));
  }, []);

  const reset = useCallback(() => setState(DEFAULTS), []);

  const computed = useMemo(() => {
    const afterFuneral = state.totalInsurance - state.funeralCost;
    const autoLoan = afterFuneral - state.bankInsuranceToPartner;
    const loanAmount = state.loanOverride !== null ? state.loanOverride : autoLoan;

    const isBelowThreshold = state.salePrice < state.thresholdSalePrice;
    const forgivenAmount = isBelowThreshold ? state.amountForgiven : 0;
    const loanToRepay = Math.max(0, loanAmount - forgivenAmount);
    const extraPayout = isBelowThreshold ? 0 : state.extraPayoutAbove;

    const grossProceeds = state.salePrice;
    const totalDeductions = state.mortgage + state.additionalCosts;
    const netProceeds = grossProceeds - totalDeductions;

    const partnerKeeps = netProceeds - loanToRepay - extraPayout;
    const childrenTotal = loanToRepay + extraPayout;
    const perChild = childrenTotal / 2;

    return {
      afterFuneral,
      autoLoan,
      loanAmount,
      isBelowThreshold,
      forgivenAmount,
      loanToRepay,
      extraPayout,
      grossProceeds,
      totalDeductions,
      netProceeds,
      partnerKeeps,
      childrenTotal,
      perChild,
    };
  }, [state]);

  return { state, update, reset, computed };
}
