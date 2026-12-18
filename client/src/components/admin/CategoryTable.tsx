import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useCreateCategory, useDeleteCategory, useUpdateCategory } from '../../hooks/useAdmin';
import { useCategories } from '../../hooks/useCategories';
import { useToast } from '../../hooks/useToast';
import { toApiError } from '../../services/apiClient';
import type { Category } from '../../types/api';
import { CategoryIcon } from '../category/categoryIcons';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { ErrorState } from '../ui/ErrorState';
import { Modal } from '../ui/Modal';
import { Skeleton } from '../ui/Skeleton';
import { CategoryForm } from './CategoryForm';

export function CategoryTable() {
  const toast = useToast();
  const categories = useCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);

  const close = useCallback(() => {
    setAdding(false);
    setEditing(null);
  }, []);

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteCategory.mutateAsync(deleting.id);
      toast('success', `Deleted "${deleting.name}"`);
    } catch (error) {
      toast('error', toApiError(error).message);
    } finally {
      setDeleting(null);
    }
  };

  if (categories.isPending) return <Skeleton className="h-64 w-full rounded-2xl" />;
  if (categories.isError) return <ErrorState message="Could not load categories." onRetry={() => categories.refetch()} />;

  return (
    <div className="space-y-4">
      <Button variant="secondary" onClick={() => setAdding(true)}>
        <Plus className="size-4" aria-hidden="true" /> New category
      </Button>

      <Modal
        open={adding || Boolean(editing)}
        onClose={close}
        size="lg"
        title={editing ? 'Edit category' : 'New category'}
        description={editing ? `Changes apply everywhere "${editing.name}" appears.` : 'Add a category freelancers can choose for their profile.'}
      >
        <CategoryForm
          key={editing?.id ?? 'new'}
          initial={editing ?? undefined}
          onCancel={close}
          onSubmit={async (values) => {
            if (editing) {
              await updateCategory.mutateAsync({ id: editing.id, patch: values });
              toast('success', 'Category updated');
            } else {
              await createCategory.mutateAsync(values);
              toast('success', 'Category created');
            }
            close();
          }}
        />
      </Modal>

      <div className="relative overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th scope="col" className="px-3 py-3 sm:px-4">Category</th>
              <th scope="col" className="hidden px-4 py-3 sm:table-cell">Slug</th>
              <th scope="col" className="px-3 py-3 text-right sm:px-4">Freelancers</th>
              <th scope="col" className="px-4 py-3 text-right">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.data.map((c) => (
              <tr key={c.id}>
                <th scope="row" className="px-3 py-3 font-medium text-slate-900 sm:px-4">
                  <span className="flex items-center gap-2">
                    <CategoryIcon name={c.icon} className="size-4 text-brand-700" />
                    {c.name}
                  </span>
                </th>
                <td className="hidden px-4 py-3 text-slate-500 sm:table-cell">{c.slug}</td>
                <td className="px-3 py-3 text-right sm:px-4">{c.freelancerCount}</td>
                <td className="px-2 py-3 sm:px-4">
                  <div className="flex justify-end gap-1">
                    <Button variant="ghost" size="sm" aria-label={`Edit ${c.name}`} onClick={() => setEditing(c)}>
                      <Pencil className="size-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="sm" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}>
                      <Trash2 className="size-4 text-red-600" aria-hidden="true" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete category?"
        message={`"${deleting?.name ?? ''}" will be removed. Categories that still have freelancers cannot be deleted.`}
        loading={deleteCategory.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
