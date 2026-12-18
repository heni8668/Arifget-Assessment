import { ShieldX } from 'lucide-react';
import { ButtonLink } from '../components/ui/Button';

export default function ForbiddenPage() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <ShieldX className="size-12 text-slate-400" aria-hidden="true" />
      <h1 className="mt-4 text-3xl font-bold text-slate-900">You do not have access</h1>
      <p className="mt-2 text-slate-600">Your account type cannot open this page. Try logging in with a different demo account.</p>
      <ButtonLink to="/" className="mt-8">
        Back to home
      </ButtonLink>
    </section>
  );
}
