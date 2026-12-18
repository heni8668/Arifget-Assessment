import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import type { Category } from '../../types/api';
import { describedBy } from '../../utils/a11y';
import { cn } from '../../utils/cn';
import { applyServerErrors } from '../../utils/formErrors';
import { CATEGORY_ICON_OPTIONS } from '../category/categoryIconOptions';
import { CategoryIcon } from '../category/categoryIcons';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Input, Textarea } from '../ui/Input';

const DESCRIPTION_MAX = 200;

const schema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(60, 'Keep the name under 60 characters'),
  description: z.string().trim().min(2, 'Description is required').max(DESCRIPTION_MAX, `Keep it under ${DESCRIPTION_MAX} characters`),
  icon: z
    .string()
    .min(1, 'Choose an icon')
    .regex(/^[a-z0-9-]+$/, 'Choose an icon'),
});
export type CategoryFormValues = z.infer<typeof schema>;

/** Create or edit a category; rendered inside a modal by CategoryTable. */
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
    control,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: initial?.name ?? '', description: initial?.description ?? '', icon: initial?.icon ?? '' },
  });
  const [name, description, icon] = useWatch({ control, name: ['name', 'description', 'icon'] });

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmit(values);
    } catch (error) {
      applyServerErrors(error, setError, ['name', 'description', 'icon'], 'name');
    }
  });

  const f = (n: string) => `${uid}-${n}`;
  const iconError = errors.icon?.message;

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {errors.root?.server && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {errors.root.server.message}
        </p>
      )}

      <Field id={f('name')} label="Name" error={errors.name?.message}>
        <Input
          id={f('name')}
          placeholder="e.g. Music & Audio"
          data-autofocus
          invalid={Boolean(errors.name)}
          aria-describedby={describedBy(f('name'), errors.name?.message)}
          {...register('name')}
        />
      </Field>

      <Field
        id={f('description')}
        label="Description"
        error={errors.description?.message}
        hint={`Shown on the category card. ${description.trim().length}/${DESCRIPTION_MAX} characters.`}
      >
        <Textarea
          id={f('description')}
          rows={3}
          placeholder="e.g. Mixing, mastering and voice-over"
          invalid={Boolean(errors.description)}
          aria-describedby={describedBy(f('description'), errors.description?.message, 'hint')}
          {...register('description')}
        />
      </Field>

      <fieldset aria-describedby={iconError ? f('icon-error') : undefined}>
        <legend className="text-sm font-medium text-slate-800">Icon</legend>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
          {CATEGORY_ICON_OPTIONS.map(({ value, label, icon: Icon }) => (
            <label key={value} className="relative cursor-pointer">
              <input type="radio" value={value} className="peer sr-only" {...register('icon')} />
              <span
                className={cn(
                  'flex flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-[11px] font-medium text-slate-600 transition',
                  'border-slate-200 hover:border-brand-300 hover:bg-brand-50/50',
                  'peer-checked:border-brand-600 peer-checked:bg-brand-50 peer-checked:text-brand-800 peer-checked:ring-1 peer-checked:ring-brand-600',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </span>
            </label>
          ))}
        </div>
        {iconError && (
          <p id={f('icon-error')} className="mt-1.5 text-sm text-red-600">
            {iconError}
          </p>
        )}
      </fieldset>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Preview</p>
        <div data-testid="category-preview" className="mt-2 flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
            <CategoryIcon name={icon || 'box'} className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{name.trim() || 'Category name'}</p>
            <p className="line-clamp-2 text-sm text-slate-600">{description.trim() || 'A short description of the work in this category.'}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {initial ? 'Save changes' : 'Create category'}
        </Button>
      </div>
    </form>
  );
}
