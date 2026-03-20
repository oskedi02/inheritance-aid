import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';

interface CurrencyInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  hint?: string;
  colorClass?: string;
}

export function CurrencyInput({ label, value, onChange, hint, colorClass }: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState(formatDisplay(value));

  useEffect(() => {
    setDisplayValue(formatDisplay(value));
  }, [value]);

  function formatDisplay(n: number) {
    return new Intl.NumberFormat('sv-SE').format(n);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^\d-]/g, '');
    setDisplayValue(e.target.value);
    const parsed = parseInt(raw, 10);
    if (!isNaN(parsed)) {
      onChange(parsed);
    } else if (raw === '' || raw === '-') {
      onChange(0);
    }
  }

  function handleBlur() {
    setDisplayValue(formatDisplay(value));
  }

  return (
    <div className="space-y-1.5">
      <label className="label-text">{label}</label>
      <div className="relative">
        <Input
          type="text"
          inputMode="numeric"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          className={`pr-10 tabular-nums font-medium ${colorClass || ''}`}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">kr</span>
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
