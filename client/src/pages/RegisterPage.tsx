import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Search } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../auth/useAuth';
import { AuthCard } from '../components/auth/AuthCard';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Input, Select } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import { useCategories } from '../hooks/useCategories';
import { describedBy } from '../utils/a11y';
import { cn } from '../utils/cn';
import { applyServerErrors } from '../utils/formErrors';
import { registerSchema, type RegisterForm } from '../validators/auth.schemas';

const roles = [
  { value: 'client', label: 'I want to hire', icon: Search },
  { value: 'freelancer', label: 'I want to work', icon: Briefcase },
] as const;

export default function RegisterPage() {
  const { register: signUp } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const categories = useCategories();
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: params.get('role') === 'freelancer' ? 'freelancer' : 'client',
      fullName: '',
      email: '',
      password: '',
      title: '',
      categoryId: '',
    },
  });
  const role = useWatch({ control, name: 'role' });

  const onSubmit = handleSubmit(async ({ categoryId, title, ...values }) => {
    try {
      const user = await signUp({
        ...values,
        ...(values.role === 'freelancer' ? { title, categoryId: Number(categoryId) } : {}),
      });
      navigate(user.role === 'freelancer' ? '/dashboard/profile' : '/freelancers', { replace: true });
    } catch (error) {
      applyServerErrors(error, setError, ['fullName', 'email', 'password', 'title', 'categoryId'], 'email');
    }
  });

  return (
    <AuthCard
      title="Create your account"
      subtitle={
        <>
          Already have one?{' '}
          <Link to="/login" className="font-medium text-brand-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {errors.root?.server && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {errors.root.server.message}
          </p>
        )}

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-slate-700">Account type</legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  'flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-4 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600',
                  role === value ? 'border-brand-700 bg-brand-50 text-brand-800' : 'border-slate-300 text-slate-700',
                )}
              >
                <input type="radio" value={value} className="sr-only" {...register('role')} />
                <Icon className="size-5" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <Field id="fullName" label="Full name" error={errors.fullName?.message}>
          <Input id="fullName" autoComplete="name" invalid={Boolean(errors.fullName)} aria-describedby={describedBy('fullName', errors.fullName?.message)} {...register('fullName')} />
        </Field>
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" invalid={Boolean(errors.email)} aria-describedby={describedBy('email', errors.email?.message)} {...register('email')} />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number.">
          <PasswordInput
            id="password"
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            aria-describedby={describedBy('password', errors.password?.message, 'hint')}
            {...register('password')}
          />
        </Field>

        {role === 'freelancer' && (
          <>
            <Field id="title" label="Professional title" error={errors.title?.message}>
              <Input id="title" placeholder="e.g. Mobile App Developer" invalid={Boolean(errors.title)} aria-describedby={describedBy('title', errors.title?.message)} {...register('title')} />
            </Field>
            <Field id="categoryId" label="Category" error={errors.categoryId?.message}>
              <Select id="categoryId" invalid={Boolean(errors.categoryId)} aria-describedby={describedBy('categoryId', errors.categoryId?.message)} {...register('categoryId')}>
                <option value="">Select a category</option>
                {categories.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        <Button type="submit" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
