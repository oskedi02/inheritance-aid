import { useCalculator } from '@/hooks/useCalculator';
import { CurrencyInput } from '@/components/CurrencyInput';
import { FlowBar } from '@/components/FlowBar';
import { formatSEK } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { RotateCcw, TrendingDown, TrendingUp, Shield, Home, Receipt, CheckCircle2 } from 'lucide-react';

function SectionCard({ children, title, icon, delay = 0 }: { children: React.ReactNode; title: string; icon: React.ReactNode; delay?: number }) {
  return (
    <div
      className="section-card p-5 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-2.5 mb-4">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary">
          {icon}
        </div>
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function Calculator() {
  const { state, update, reset, computed } = useCalculator();

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <h1 className="text-lg font-bold leading-tight">Arvs- &amp; lånekalkylator</h1>
          <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground active:scale-95 transition-transform">
            <RotateCcw className="w-4 h-4" />
            Återställ
          </Button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pt-6 space-y-5">
        {/* Life Insurance */}
        <SectionCard title="Livförsäkring" icon={<Shield className="w-4 h-4 text-income" />} delay={0}>
          <div className="space-y-4">
            <CurrencyInput label="Total livförsäkring" value={state.totalInsurance} onChange={v => update('totalInsurance', v)} />
            <CurrencyInput label="Begravningskostnad (avdrag)" value={state.funeralCost} onChange={v => update('funeralCost', v)} colorClass="finance-expense" />
            <CurrencyInput label="Bankförsäkring till partner" value={state.bankInsuranceToPartner} onChange={v => update('bankInsuranceToPartner', v)} />

            <div className="pt-2 border-t">
              <FlowBar items={[
                { label: 'Total försäkring', value: state.totalInsurance, type: 'income' },
                { label: 'Begravning', value: -state.funeralCost, type: 'expense' },
                { label: 'Kvar efter begravning', value: computed.afterFuneral, type: 'neutral' },
                { label: 'Bankförsäkring → partner', value: -state.bankInsuranceToPartner, type: 'expense' },
                { label: 'Lån till partner (barnens arv)', value: computed.autoLoan, type: 'loan' },
              ]} />
            </div>
          </div>
        </SectionCard>

        {/* Loan */}
        <SectionCard title="Arvslån till partner" icon={<Receipt className="w-4 h-4 text-loan" />} delay={80}>
          <div className="space-y-4">
            <CurrencyInput
              label="Arvslån till partner (redigerbart)"
              value={computed.loanAmount}
              onChange={v => update('loanOverride', v)}
              hint={state.loanOverride !== null ? 'Manuellt värde — rensa för automatisk beräkning' : 'Beräknas automatiskt: livförsäkring minus begravning & bankförsäkring'}
              colorClass="finance-loan"
            />
            {state.loanOverride !== null && (
              <button
                onClick={() => update('loanOverride', null)}
                className="text-xs text-loan underline underline-offset-2 active:scale-95 transition-transform"
              >
                Använd automatiskt beräknat värde ({formatSEK(computed.autoLoan)})
              </button>
            )}

            <div className="pt-2 border-t space-y-3">
              <CurrencyInput label="Tröskelpris för försäljning" value={state.thresholdSalePrice} onChange={v => update('thresholdSalePrice', v)} />
              <CurrencyInput label="Avskrivet belopp (under tröskel)" value={state.amountForgiven} onChange={v => update('amountForgiven', v)} colorClass="finance-income" />
              <CurrencyInput label="Extra utbetalning (över tröskel)" value={state.extraPayoutAbove} onChange={v => update('extraPayoutAbove', v)} />
            </div>

            <div className="rounded-lg p-4 finance-highlight-bg space-y-1">
              {computed.isBelowThreshold ? (
                <>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <TrendingDown className="w-4 h-4 text-expense" />
                    Försäljning under tröskeln
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatSEK(computed.forgivenAmount)} avskrivs. Kvar att betala: <strong className="finance-loan">{formatSEK(computed.loanToRepay)}</strong>
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <TrendingUp className="w-4 h-4 text-income" />
                    Försäljning över tröskeln
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Hela lånet återbetalas. Extra utbetalning: <strong className="finance-loan">{formatSEK(computed.extraPayout)}</strong>
                  </p>
                </>
              )}
            </div>
          </div>
        </SectionCard>

        {/* House Sale */}
        <SectionCard title="Bostadsförsäljning" icon={<Home className="w-4 h-4 text-foreground" />} delay={160}>
          <div className="space-y-4">
            <CurrencyInput label="Köpeskilling" value={state.houseBuyoutPrice} onChange={v => update('houseBuyoutPrice', v)} />
            <CurrencyInput label="Försäljningspris" value={state.salePrice} onChange={v => update('salePrice', v)} colorClass="finance-income" />
            <CurrencyInput label="Bolån att lösa" value={state.mortgage} onChange={v => update('mortgage', v)} colorClass="finance-expense" />
            <CurrencyInput label="Övriga kostnader (skatt, mäklare)" value={state.additionalCosts} onChange={v => update('additionalCosts', v)} colorClass="finance-expense" />

            <div className="pt-2 border-t">
              <FlowBar items={[
                { label: 'Försäljningspris', value: computed.grossProceeds, type: 'income' },
                { label: 'Bolån', value: -state.mortgage, type: 'expense' },
                { label: 'Övriga kostnader', value: -state.additionalCosts, type: 'expense' },
                { label: 'Netto efter avdrag', value: computed.netProceeds, type: 'neutral' },
              ]} />
            </div>
          </div>
        </SectionCard>

        {/* Summary */}
        <SectionCard title="Sammanfattning" icon={<CheckCircle2 className="w-4 h-4 text-income" />} delay={240}>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Arvslån (livförsäkring → partner)</h3>
            <SummaryRow label="Totalt arvslån till partner" value={computed.loanAmount} type="loan" />
            <SummaryRow label="Avskrivet belopp" value={computed.forgivenAmount} type="income" />
            <SummaryRow label="Partner ska återbetala" value={computed.loanToRepay} type="expense" />
            {computed.extraPayout > 0 && (
              <SummaryRow label="Extra utbetalning till barnen" value={computed.extraPayout} type="loan" />
            )}

            <div className="border-t pt-3 mt-3" />

            <h3 className="text-sm font-semibold">Bostadsförsäljning</h3>
            <SummaryRow label="Netto från försäljning" value={computed.netProceeds} type="neutral" />
            <SummaryRow label="− Återbetalning av arvslån" value={-computed.loanToRepay} type="expense" />
            {computed.extraPayout > 0 && (
              <SummaryRow label="− Extra utbetalning" value={-computed.extraPayout} type="expense" />
            )}

            <div className="border-t pt-3 mt-3" />

            <div className="rounded-xl p-4 finance-highlight-bg">
              <p className="label-text mb-1">Partner behåller efter försäljning</p>
              <p className={`text-2xl font-bold tabular-nums ${computed.partnerKeeps >= 0 ? 'finance-income' : 'finance-expense'}`}>
                {formatSEK(computed.partnerKeeps)}
              </p>
            </div>

            {/* Who gets what */}
            <div className="space-y-2 pt-2">
              <h3 className="text-sm font-semibold">Vem får vad?</h3>
              <div className="grid grid-cols-1 gap-2">
                <WhoGetsRow emoji="🏠" label="Partner (behåller efter försäljning)" value={computed.partnerKeeps} />
                <WhoGetsRow emoji="👶👶" label="Barnen totalt (arvslån tillbaka)" value={computed.childrenTotal} />
                <WhoGetsRow emoji="👶" label="Barn 1" value={computed.perChild} />
                <WhoGetsRow emoji="👶" label="Barn 2" value={computed.perChild} />
                {computed.forgivenAmount > 0 && (
                  <WhoGetsRow emoji="🎁" label="Avskrivet (behöver ej betalas)" value={computed.forgivenAmount} />
                )}
              </div>
            </div>
          </div>
        </SectionCard>
      </main>
    </div>
  );
}

function SummaryRow({ label, value, type }: { label: string; value: number; type: 'income' | 'expense' | 'loan' | 'neutral' }) {
  const colorMap = { income: 'finance-income', expense: 'finance-expense', loan: 'finance-loan', neutral: '' };
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <span className={`font-semibold tabular-nums ${colorMap[type]}`}>{formatSEK(value)}</span>
    </div>
  );
}

function WhoGetsRow({ emoji, label, value }: { emoji: string; label: string; value: number }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-secondary px-4 py-3">
      <span className="text-lg">{emoji}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{label}</p>
      </div>
      <span className="font-bold tabular-nums text-sm">{formatSEK(value)}</span>
    </div>
  );
}
