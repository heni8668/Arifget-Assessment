import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Category } from '../../types/api';
import { describedBy } from '../../utils/a11y';
import { applyServerErrors } from '../../utils/formErrors';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Input } from '../ui/Input';

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(60),
  description: z.string().trim().min(2, 'Description is required').max(200),
  icon: z
    .string()
    .trim()
    .min(1, 'Icon is required')
    .regex(/^[a-z0-9-]+$/, 'Use a lowercase icon name, e.g. "code"')
    .max(40),
});
export type CategoryFormValues = z.infer<typeof schema>;

export function CategoryForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Category;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const uid = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: initial?.name ?? '', description: initial?.description ?? '', icon: initial?.icon ?? '' },
  });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors(error, setError, ['name', 'description', 'icon'], 'name');
    }
  });

  const f = (n: string) => `${uid}-${n}`;
  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[1fr_2fr_1fr_auto] sm:items-start">
      <Field id={f('name')} label="Name" error={errors.name?.message}>
        <Input id={f('name')} invalid={Boolean(errors.name)} aria-describedby={describedBy(f('name'), errors.name?.message)} {...register('name')} />
      </Field>
      <Field id={f('description')} label="Description" error={errors.description?.message}>
        <Input id={f('description')} invalid={Boolean(errors.description)} aria-describedby={describedBy(f('description'), errors.description?.message)} {...register('description')} />
      </Field>
      <Field id={f('icon')} label="Icon (lucide name)" error={errors.icon?.message}>
        <Input id={f('icon')} placeholder="code" invalid={Boolean(errors.icon)} aria-describedby={describedBy(f('icon'), errors.icon?.message)} {...register('icon')} />
      </Field>
      <div className="flex gap-2 sm:pt-7">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Save category
        </Button>
      </div>
    </form>
  );
}
