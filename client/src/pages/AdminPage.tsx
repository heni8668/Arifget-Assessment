import { useState } from 'react';
import { CategoryTable } from '../components/admin/CategoryTable';
import { FreelancerModerationTable } from '../components/admin/FreelancerModerationTable';
import { Tabs } from '../components/ui/Tabs';
import { Container } from '../components/layout/Container';

type Tab = 'categories' | 'freelancers';

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('categories');
  return (
    <Container className="py-10">
      <h1 className="text-3xl font-bold text-slate-900">Admin</h1>
      <p className="mt-1 text-slate-600">Manage categories and moderate freelancer profiles.</p>
      <div className="mt-8">
        <Tabs
          label="Admin sections"
          value={tab}
          onChange={setTab}
          tabs={[
            { id: 'categories', label: 'Categories' },
            { id: 'freelancers', label: 'Freelancers' },
          ]}
        />
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-6">
          {tab === 'categories' ? <CategoryTable /> : <FreelancerModerationTable />}
        </div>
      </div>
    </Container>
  );
}
