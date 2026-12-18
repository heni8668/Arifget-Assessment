import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { safeRedirect } from '../auth/safeRedirect';
import { useAuth } from '../auth/useAuth';
import { AuthCard } from '../components/auth/AuthCard';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Input } from '../components/ui/Input';
import { describedBy } from '../utils/a11y';
import { applyServerErrors } from '../utils/formErrors';
import { loginSchema, type LoginForm } from '../validators/auth.schemas';

const DEMO_PASSWORD = 'Demo@12345';
const demoAccounts = [
  { role: 'client', email: 'client@demo.example.com', can: 'save freelancers and write reviews' },
  { role: 'freelancer', email: 'freelancer@demo.example.com', can: 'edit a profile, skills and services' },
  { role: 'admin', email: 'admin@demo.example.com', can: 'manage categories and moderate' },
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
          <Input
            id="password"
            type="password"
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

      <section aria-labelledby="demo-heading" className="mt-8 rounded-xl bg-slate-50 p-4">
        <h2 id="demo-heading" className="text-sm font-semibold text-slate-900">
          Try a demo account
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          All demo accounts use the password <code className="font-mono">{DEMO_PASSWORD}</code>.
        </p>
        <ul className="mt-3 space-y-2">
          {demoAccounts.map((a) => (
            <li key={a.role} className="flex items-center justify-between gap-3 text-sm">
              <span>
                <span className="font-medium capitalize text-slate-900">{a.role}</span>
                <span className="block text-xs text-slate-500">Can {a.can}</span>
              </span>
              <Button variant="secondary" size="sm" onClick={() => fillDemo(a.email)}>
                Use {a.role} demo
              </Button>
            </li>
          ))}
        </ul>
      </section>
    </AuthCard>
  );
}
