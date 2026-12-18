import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useCategories } from '../../hooks/useCategories';
import { useUpdateProfile } from '../../hooks/useMyProfile';
import { useToast } from '../../hooks/useToast';
import type { ProfilePatch } from '../../services/profile.service';
import type { FreelancerProfile } from '../../types/api';
import { describedBy } from '../../utils/a11y';
import { applyServerErrors } from '../../utils/formErrors';
import { profileSchema, type ProfileFormInput, type ProfileFormOutput } from '../../validators/profile.schemas';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Input, Select, Textarea } from '../ui/Input';

const FIELDS = ['title', 'bio', 'hourlyRate', 'location', 'languages', 'isAvailable', 'categoryId', 'avatarUrl'] as const;

export function ProfileForm({ profile }: { profile: FreelancerProfile }) {
  const toast = useToast();
  const categories = useCategories();
  const updateProfile = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, dirtyFields, isSubmitting, isDirty },
  } = useForm<ProfileFormInput, unknown, ProfileFormOutput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      title: profile.title,
      bio: profile.bio,
      hourlyRate: String(profile.hourlyRate),
      location: profile.location,
      languages: profile.languages.join(', '),
      isAvailable: profile.isAvailable,
      categoryId: String(profile.category.id),
      avatarUrl: profile.avatarUrl,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    // Send only what changed: smaller requests, and no accidental overwrite of untouched fields.
    const patch: ProfilePatch = Object.fromEntries(
      FIELDS.filter((name) => dirtyFields[name]).map((name) => [name, values[name]]),
    );
    try {
      await updateProfile.mutateAsync(patch);
      reset(undefined, { keepValues: true });
      toast('success', 'Profile updated');
    } catch (error) {
      applyServerErrors(error, setError, FIELDS);
    }
  });

  const err = (name: (typeof FIELDS)[number]) => errors[name]?.message;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {errors.root?.server && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {errors.root.server.message}
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="p-title" label="Professional title" error={err('title')}>
          <Input id="p-title" invalid={Boolean(err('title'))} aria-describedby={describedBy('p-title', err('title'))} {...register('title')} />
        </Field>
        <Field id="p-category" label="Category" error={err('categoryId')}>
          {/* Remount when the list arrives so the form re-applies its value; otherwise the browser keeps option #1. */}
          <Select
            key={categories.data ? 'loaded' : 'loading'}
            id="p-category"
            invalid={Boolean(err('categoryId'))}
            {...register('categoryId')}
          >
            {categories.data?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            )) ?? <option value={profile.category.id}>{profile.category.name}</option>}
          </Select>
        </Field>
      </div>
      <Field id="p-bio" label="About you" error={err('bio')} hint="Tell clients what you do best. Up to 2000 characters.">
        <Textarea id="p-bio" rows={6} invalid={Boolean(err('bio'))} aria-describedby={describedBy('p-bio', err('bio'), 'hint')} {...register('bio')} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id="p-rate" label="Hourly rate (ETB)" error={err('hourlyRate')}>
          <Input id="p-rate" inputMode="numeric" invalid={Boolean(err('hourlyRate'))} aria-describedby={describedBy('p-rate', err('hourlyRate'))} {...register('hourlyRate')} />
        </Field>
        <Field id="p-location" label="Location" error={err('location')}>
          <Input id="p-location" invalid={Boolean(err('location'))} aria-describedby={describedBy('p-location', err('location'))} {...register('location')} />
        </Field>
        <Field id="p-languages" label="Languages" error={err('languages')} hint="Separate with commas, e.g. Amharic, English">
          <Input id="p-languages" invalid={Boolean(err('languages'))} aria-describedby={describedBy('p-languages', err('languages'), 'hint')} {...register('languages')} />
        </Field>
        <Field id="p-avatar" label="Photo URL" error={err('avatarUrl')}>
          <Input id="p-avatar" type="url" invalid={Boolean(err('avatarUrl'))} aria-describedby={describedBy('p-avatar', err('avatarUrl'))} {...register('avatarUrl')} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" className="size-4 rounded border-slate-300 text-brand-700" {...register('isAvailable')} />
        Available for new work
      </label>
      <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
        Save profile
      </Button>
    </form>
  );
}
