import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { useAdminFreelancers, useSetHidden } from '../../hooks/useAdmin';
import { useToast } from '../../hooks/useToast';
import { toApiError } from '../../services/apiClient';
import type { AdminFreelancer } from '../../types/api';
import { SearchBar } from '../search/SearchBar';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ErrorState } from '../ui/ErrorState';
import { Pagination } from '../ui/Pagination';
import { Skeleton } from '../ui/Skeleton';

export function FreelancerModerationTable() {
  const toast = useToast();
  const [query, setQuery] = useState({ q: '', page: 1 });
  const list = useAdminFreelancers({ q: query.q || undefined, page: query.page, limit: 20 });
  const setHidden = useSetHidden();
  const onSearch = useCallback((q: string) => setQuery({ q, page: 1 }), []);

  const toggle = async (f: AdminFreelancer) => {
    try {
      await setHidden.mutateAsync({ id: f.id, isHidden: !f.isHidden });
      toast('success', f.isHidden ? `${f.fullName} is visible again` : `${f.fullName} is now hidden`);
    } catch (error) {
      toast('error', toApiError(error).message);
    }
  };

  return (
    <div className="space-y-4">
      <SearchBar onSearch={onSearch} live defaultValue={query.q} placeholder="Search freelancers by name or skill…" />
      {list.isPending ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : list.isError ? (
        <ErrorState message="Could not load freelancers." onRetry={() => list.refetch()} />
      ) : (
        <>
          <div className="relative overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th scope="col" className="px-3 py-3 sm:px-4">Freelancer</th>
                  <th scope="col" className="hidden px-4 py-3 sm:table-cell">Category</th>
                  <th scope="col" className="px-3 py-3 sm:px-4">Status</th>
                  <th scope="col" className="px-3 py-3 text-right sm:px-4">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.data.data.map((f) => (
                  <tr key={f.id}>
                    <th scope="row" className="px-3 py-3 font-medium text-slate-900 sm:px-4">
                      <Link to={`/freelancers/${f.slug}`} className="flex items-center gap-3 hover:underline">
                        <Avatar src={f.avatarUrl} name={f.fullName} size="sm" />
                        <span className="min-w-0">
                          {f.fullName}
                          <span className="block text-xs font-normal text-slate-500">{f.title}</span>
                          <span className="block text-xs font-normal text-brand-700 sm:hidden">{f.category.name}</span>
                        </span>
                      </Link>
                    </th>
                    <td className="hidden px-4 py-3 text-slate-600 sm:table-cell">{f.category.name}</td>
                    <td className="px-3 py-3 sm:px-4">
                      {f.isHidden ? <Badge tone="danger">Hidden</Badge> : <Badge tone="success">Visible</Badge>}
                    </td>
                    <td className="px-3 py-3 text-right sm:px-4">
                      <Button variant={f.isHidden ? 'secondary' : 'danger'} size="sm" onClick={() => toggle(f)} aria-label={`${f.isHidden ? 'Unhide' : 'Hide'} ${f.fullName}`}>
                        {f.isHidden ? 'Unhide' : 'Hide'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={list.data.meta.page} totalPages={list.data.meta.totalPages} onChange={(page) => setQuery((q) => ({ ...q, page }))} />
        </>
      )}
    </div>
  );
}
