import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { freelancerService } from '../services/freelancer.service';
import { apiError, makeProfile } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

describe('FreelancerProfilePage', () => {
  it('shows the full profile', async () => {
    vi.spyOn(freelancerService, 'get').mockResolvedValue(makeProfile());
    renderRoute('/freelancers/abebe-kebede');

    expect(await screen.findByRole('heading', { level: 1, name: 'Abebe Kebede' })).toBeInTheDocument();
    expect(screen.getByText('Full-Stack Developer')).toBeInTheDocument();
    expect(screen.getAllByText('Addis Ababa, Ethiopia').length).toBeGreaterThan(0);
    expect(screen.getAllByText('ETB 1,200').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByText('I build fast, secure web applications.')).toBeInTheDocument();

    const services = screen.getByRole('region', { name: 'Services' });
    expect(within(services).getByText('REST API development')).toBeInTheDocument();
    expect(within(services).getByText('ETB 35,000')).toBeInTheDocument();
    expect(within(services).getByText('14 days delivery')).toBeInTheDocument();

    const reviews = screen.getByRole('region', { name: /reviews/i });
    expect(within(reviews).getByText('Delivered ahead of schedule.')).toBeInTheDocument();
    expect(within(reviews).getByText('Hana Desta')).toBeInTheDocument();
    expect(freelancerService.get).toHaveBeenCalledWith('abebe-kebede');
  });

  it('shows a not-found state for an unknown freelancer', async () => {
    vi.spyOn(freelancerService, 'get').mockRejectedValue(apiError(404, 'NOT_FOUND', 'Freelancer not found'));
    renderRoute('/freelancers/nobody');
    expect(await screen.findByRole('heading', { name: /freelancer not found/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse freelancers/i })).toHaveAttribute('href', '/freelancers');
  });

  it('opens and closes the contact modal', async () => {
    vi.spyOn(freelancerService, 'get').mockResolvedValue(makeProfile());
    renderRoute('/freelancers/abebe-kebede');
    await userEvent.click(await screen.findByRole('button', { name: /contact/i }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/outside the scope of this demo/i);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
