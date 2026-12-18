import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import type { Service } from '../../types/api';
import { describedBy } from '../../utils/a11y';
import { applyServerErrors } from '../../utils/formErrors';
import { serviceSchema, type ServiceFormInput, type ServiceFormOutput } from '../../validators/profile.schemas';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Input, Textarea } from '../ui/Input';

export function ServiceForm({
  label,
  initial,
  onSubmit,
  onCancel,
}: {
  label: string;
  initial?: Service;
  onSubmit: (values: ServiceFormOutput) => Promise<void>;
  onCancel: () => void;
}) {
  const uid = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ServiceFormInput, unknown, ServiceFormOutput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      title: initial?.title ?? '',
      description: initial?.description ?? '',
      price: initial ? String(initial.price) : '',
      deliveryDays: initial ? String(initial.deliveryDays) : '',
    },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors(error, setError, ['title', 'description', 'price', 'deliveryDays']);
    }
  });

  const f = (name: string) => `${uid}-${name}`;
  return (
    <form aria-label={label} onSubmit={submit} noValidate className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      {errors.root?.server && (
        <p role="alert" className="text-sm text-red-700">
          {errors.root.server.message}
        </p>
      )}
      <Field id={f('title')} label="Title" error={errors.title?.message}>
        <Input id={f('title')} invalid={Boolean(errors.title)} aria-describedby={describedBy(f('title'), errors.title?.message)} {...register('title')} />
      </Field>
      <Field id={f('description')} label="Description" error={errors.description?.message}>
        <Textarea id={f('description')} rows={3} invalid={Boolean(errors.description)} aria-describedby={describedBy(f('description'), errors.description?.message)} {...register('description')} />
      </Field>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field id={f('price')} label="Price (ETB)" error={errors.price?.message}>
          <Input id={f('price')} inputMode="numeric" invalid={Boolean(errors.price)} aria-describedby={describedBy(f('price'), errors.price?.message)} {...register('price')} />
        </Field>
        <Field id={f('days')} label="Delivery (days)" error={errors.deliveryDays?.message}>
          <Input id={f('days')} inputMode="numeric" invalid={Boolean(errors.deliveryDays)} aria-describedby={describedBy(f('days'), errors.deliveryDays?.message)} {...register('deliveryDays')} />
        </Field>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save service
        </Button>
      </div>
    </form>
  );
}
