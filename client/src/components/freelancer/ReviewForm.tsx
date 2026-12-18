import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { useCreateReview } from '../../hooks/useCreateReview';
import { useToast } from '../../hooks/useToast';
import { describedBy } from '../../utils/a11y';
import { cn } from '../../utils/cn';
import { applyServerErrors } from '../../utils/formErrors';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { Textarea } from '../ui/Input';

const schema = z.object({
  rating: z.number({ error: 'Choose a rating' }).int().min(1, 'Choose a rating').max(5),
  comment: z.string().trim().min(10, 'Write at least 10 characters').max(1000),
});
type ReviewForm = z.infer<typeof schema>;

export function ReviewForm({ slug }: { slug: string }) {
  const toast = useToast();
  const createReview = useCreateReview(slug);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ReviewForm>({ resolver: zodResolver(schema), defaultValues: { rating: 0, comment: '' } });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await createReview.mutateAsync(values);
      reset();
      toast('success', 'Thanks! Your review has been posted.');
    } catch (error) {
      applyServerErrors(error, setError, ['rating', 'comment']);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-xl bg-slate-50 p-4">
      <h3 className="font-semibold text-slate-900">Leave a review</h3>
      {errors.root?.server && (
        <p role="alert" className="text-sm text-red-700">
          {errors.root.server.message}
        </p>
      )}
      <Controller
        control={control}
        name="rating"
        render={({ field }) => (
          <fieldset>
            <legend className="mb-1 text-sm font-medium text-slate-700">Rating</legend>
            <div className="flex gap-1" role="radiogroup">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="cursor-pointer rounded p-0.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600">
                  <input type="radio" name="rating" value={n} checked={field.value === n} onChange={() => field.onChange(n)} className="sr-only" aria-label={`${n} star${n === 1 ? '' : 's'}`} />
                  <Star aria-hidden="true" className={cn('size-7', n <= field.value ? 'fill-amber-400 text-amber-400' : 'text-slate-300')} />
                </label>
              ))}
            </div>
            {errors.rating && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {errors.rating.message}
              </p>
            )}
          </fieldset>
        )}
      />
      <Field id="review-comment" label="Your review" error={errors.comment?.message}>
        <Textarea
          id="review-comment"
          rows={3}
          placeholder="How was working with this freelancer?"
          invalid={Boolean(errors.comment)}
          aria-describedby={describedBy('review-comment', errors.comment?.message)}
          {...register('comment')}
        />
      </Field>
      <Button type="submit" loading={createReview.isPending}>
        Post review
      </Button>
    </form>
  );
}
