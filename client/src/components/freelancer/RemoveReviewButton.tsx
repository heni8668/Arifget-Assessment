import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useDeleteReview } from '../../hooks/useAdmin';
import { useToast } from '../../hooks/useToast';
import { toApiError } from '../../services/apiClient';
import type { Review } from '../../types/api';
import { Button } from '../ui/Button';
import { ConfirmDialog } from '../ui/ConfirmDialog';

export function RemoveReviewButton({ slug, review }: { slug: string; review: Review }) {
  const toast = useToast();
  const deleteReview = useDeleteReview(slug);
  const [confirming, setConfirming] = useState(false);

  const remove = async () => {
    try {
      await deleteReview.mutateAsync(review.id);
      toast('success', 'Review removed');
    } catch (error) {
      toast('error', toApiError(error).message);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <>
      <Button variant="ghost" size="sm" aria-label={`Remove review by ${review.reviewer.fullName}`} onClick={() => setConfirming(true)}>
        <Trash2 className="size-4 text-red-600" aria-hidden="true" />
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Remove this review?"
        message={`The review by ${review.reviewer.fullName} will be permanently removed.`}
        confirmLabel="Remove"
        loading={deleteReview.isPending}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
