import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { reviewService } from '../../services/review.service';
import { apiError, signedInAs } from '../../test/fixtures';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ReviewForm } from './ReviewForm';

const review = { id: 'r9', rating: 4, comment: 'Great communication!', createdAt: '2026-12-01T00:00:00Z', reviewer: { id: 'c', fullName: 'Hana Desta' } };

describe('ReviewForm', () => {
  it('requires a rating and a comment of at least 10 characters', async () => {
    const create = vi.spyOn(reviewService, 'create');
    renderWithProviders(<ReviewForm slug="abebe-kebede" />, { preloadedState: signedInAs('client') });
    await userEvent.type(screen.getByLabelText(/your review/i), 'Too short');
    await userEvent.click(screen.getByRole('button', { name: /post review/i }));
    expect(await screen.findByText(/choose a rating/i)).toBeInTheDocument();
    expect(screen.getByText(/at least 10 characters/i)).toBeInTheDocument();
    expect(create).not.toHaveBeenCalled();
  });

  it('posts the review and confirms', async () => {
    const create = vi.spyOn(reviewService, 'create').mockResolvedValue(review);
    const { store } = renderWithProviders(<ReviewForm slug="abebe-kebede" />, { preloadedState: signedInAs('client') });
    await userEvent.click(screen.getByRole('radio', { name: '4 stars' }));
    await userEvent.type(screen.getByLabelText(/your review/i), 'Great communication!');
    await userEvent.click(screen.getByRole('button', { name: /post review/i }));
    await vi.waitFor(() => expect(create).toHaveBeenCalledWith('abebe-kebede', { rating: 4, comment: 'Great communication!' }));
    await vi.waitFor(() => expect(store.getState().ui.toasts[0]).toMatchObject({ kind: 'success' }));
  });

  it('explains a duplicate review', async () => {
    vi.spyOn(reviewService, 'create').mockRejectedValue(apiError(409, 'CONFLICT', 'You have already reviewed this freelancer'));
    renderWithProviders(<ReviewForm slug="abebe-kebede" />, { preloadedState: signedInAs('client') });
    await userEvent.click(screen.getByRole('radio', { name: '5 stars' }));
    await userEvent.type(screen.getByLabelText(/your review/i), 'Excellent work overall.');
    await userEvent.click(screen.getByRole('button', { name: /post review/i }));
    expect(await screen.findByText('You have already reviewed this freelancer')).toBeInTheDocument();
  });
});
