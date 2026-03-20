import { formatSEK } from '@/lib/format';

interface FlowItem {
  label: string;
  value: number;
  type: 'income' | 'expense' | 'loan' | 'neutral';
}

interface FlowBarProps {
  items: FlowItem[];
}

const typeStyles: Record<FlowItem['type'], string> = {
  income: 'finance-income-bg finance-income',
  expense: 'finance-expense-bg finance-expense',
  loan: 'finance-loan-bg finance-loan',
  neutral: 'bg-secondary text-foreground',
};

export function FlowBar({ items }: FlowBarProps) {
  return (
    <div className="space-y-2">
      {items.map((item, i) => (
        <div
          key={i}
          className={`flex items-center justify-between rounded-lg px-4 py-3 ${typeStyles[item.type]}`}
        >
          <span className="text-sm font-medium">{item.label}</span>
          <span className="font-bold tabular-nums">{formatSEK(item.value)}</span>
        </div>
      ))}
    </div>
  );
}
