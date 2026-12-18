import { Clock } from 'lucide-react';
import type { Service } from '../../types/api';
import { formatCurrency } from '../../utils/format';

export function ServiceList({ services }: { services: Service[] }) {
  if (!services.length) return <p className="text-sm text-slate-600">No services listed yet.</p>;
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {services.map((s) => (
        <li key={s.id} className="flex flex-col rounded-xl border border-slate-200 p-4">
          <h3 className="font-semibold text-slate-900">{s.title}</h3>
          <p className="mt-1 flex-1 text-sm text-slate-600">{s.description}</p>
          <div className="mt-3 flex items-center justify-between text-sm">
            <span className="font-semibold text-slate-900">{formatCurrency(s.price)}</span>
            <span className="inline-flex items-center gap-1 text-slate-500">
              <Clock className="size-4" aria-hidden="true" />
              {s.deliveryDays} day{s.deliveryDays === 1 ? '' : 's'} delivery
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
