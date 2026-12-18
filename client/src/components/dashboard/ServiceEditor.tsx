import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useCreateService, useDeleteService, useUpdateService } from '../../hooks/useMyProfile';
import { useToast } from '../../hooks/useToast';
import { toApiError } from '../../services/apiClient';
import type { Service } from '../../types/api';
import { formatCurrency } from '../../utils/format';
import { MAX_SERVICES } from '../../validators/profile.schemas';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ServiceForm } from './ServiceForm';

export function ServiceEditor({ services }: { services: Service[] }) {
  const toast = useToast();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<Service | null>(null);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteService.mutateAsync(deleting.id);
      toast('success', 'Service deleted');
    } catch (error) {
      toast('error', toApiError(error).message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-4">
      <ul className="space-y-3">
        {services.map((service) =>
          editingId === service.id ? (
            <li key={service.id}>
              <ServiceForm
                label={`Edit ${service.title}`}
                initial={service}
                onCancel={() => setEditingId(null)}
                onSubmit={async (values) => {
                  await updateService.mutateAsync({ id: service.id, patch: values });
                  setEditingId(null);
                  toast('success', 'Service updated');
                }}
              />
            </li>
          ) : (
            <li key={service.id} className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 p-4">
              <div>
                <p className="font-medium text-slate-900">{service.title}</p>
                <p className="mt-0.5 text-sm text-slate-600">{service.description}</p>
                <p className="mt-1 text-sm text-slate-700">
                  {formatCurrency(service.price)} · {service.deliveryDays} day{service.deliveryDays === 1 ? '' : 's'}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button variant="ghost" size="sm" aria-label={`Edit ${service.title}`} onClick={() => setEditingId(service.id)}>
                  <Pencil className="size-4" aria-hidden="true" />
                </Button>
                <Button variant="ghost" size="sm" aria-label={`Delete ${service.title}`} onClick={() => setDeleting(service)}>
                  <Trash2 className="size-4 text-red-600" aria-hidden="true" />
                </Button>
              </div>
            </li>
          ),
        )}
      </ul>

      {adding ? (
        <ServiceForm
          label="New service"
          onCancel={() => setAdding(false)}
          onSubmit={async (values) => {
            await createService.mutateAsync(values);
            setAdding(false);
            toast('success', 'Service added');
          }}
        />
      ) : services.length < MAX_SERVICES ? (
        <Button variant="secondary" onClick={() => setAdding(true)}>
          <Plus className="size-4" aria-hidden="true" /> Add service
        </Button>
      ) : (
        <p className="text-sm text-slate-500">You have reached the maximum of {MAX_SERVICES} services.</p>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete service?"
        message={`"${deleting?.title ?? ''}" will be removed from your public profile.`}
        loading={deleteService.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
