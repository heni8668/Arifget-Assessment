import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, ShieldCheck, UserRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { safeRedirect } from '../auth/safeRedirect';
import { useAuth } from '../auth/useAuth';
import { AuthCard } from '../components/auth/AuthCard';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Input } from '../components/ui/Input';
import { PasswordInput } from '../components/ui/PasswordInput';
import { describedBy } from '../utils/a11y';
import { DEMO_PASSWORD } from '../utils/constants';
import { applyServerErrors } from '../utils/formErrors';
import { loginSchema, type LoginForm } from '../validators/auth.schemas';

const demoAccounts = [
  { role: 'client', email: 'client@demo.example.com', can: 'save freelancers and write reviews', icon: Briefcase },
  { role: 'freelancer', email: 'freelancer@demo.example.com', can: 'edit a profile, skills and services', icon: UserRound },
  { role: 'admin', email: 'admin@demo.example.com', can: 'manage categories and moderate', icon: ShieldCheck },
] as const;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login(values);
      navigate(safeRedirect(params.get('next')), { replace: true });
    } catch (error) {
      applyServerErrors(error, setError, ['email', 'password']);
    }
  });

  const fillDemo = (email: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', DEMO_PASSWORD, { shouldValidate: true });
  };

  return (
    <AuthCard
      title="Log in"
      subtitle={
        <>
          New here?{' '}
          <Link to="/register" className="font-medium text-brand-700 hover:underline">
            Create an account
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
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            invalid={Boolean(errors.email)}
            aria-describedby={describedBy('email', errors.email?.message)}
            {...register('email')}
          />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            invalid={Boolean(errors.password)}
            aria-describedby={describedBy('password', errors.password?.message)}
            {...register('password')}
          />
        </Field>
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Log in
        </Button>
      </form>

      <section aria-labelledby="demo-heading" className="mt-8">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-slate-200" />
          <h2 id="demo-heading" className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Or try a demo account
          </h2>
          <span className="h-px flex-1 bg-slate-200" />
        </div>
        <ul className="mt-4 space-y-2">
          {demoAccounts.map(({ role, email, can, icon: Icon }) => (
            <li key={role}>
              <button
                type="button"
                aria-label={`Use ${role} demo`}
                onClick={() => fillDemo(email)}
                className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-brand-300 hover:bg-brand-50/50"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-brand-700 group-hover:text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold capitalize text-slate-900">{role}</span>
                  <span className="block truncate text-xs text-slate-500">Can {can}</span>
                </span>
                <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-brand-700">Use demo →</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-center text-xs text-slate-500">
          Password for every demo account: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-700">{DEMO_PASSWORD}</code>
        </p>
      </section>
    </AuthCard>
  );
}
