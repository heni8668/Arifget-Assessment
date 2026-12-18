import { screen, within } from '@testing-library/react';
import { makeFreelancer } from '../../test/fixtures';
import { renderWithProviders } from '../../test/renderWithProviders';
import { FreelancerCard } from './FreelancerCard';

describe('FreelancerCard', () => {
  it('shows the key facts and links to the profile', () => {
    renderWithProviders(<FreelancerCard freelancer={makeFreelancer()} />);
    const card = screen.getByRole('article');
    expect(within(card).getByRole('heading', { name: 'Abebe Kebede' })).toBeInTheDocument();
    expect(within(card).getByText('Full-Stack Developer')).toBeInTheDocument();
    expect(within(card).getByText('ETB 1,200')).toBeInTheDocument();
    expect(within(card).getByText('Hourly rate · Ethiopian Birr')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: /abebe kebede/i })).toHaveAttribute('href', '/freelancers/abebe-kebede');
  });

  it('shows at most 4 skills plus a count of the rest', () => {
    renderWithProviders(<FreelancerCard freelancer={makeFreelancer()} />);
    expect(screen.getByText('Docker')).toBeInTheDocument();
    expect(screen.queryByText('AWS')).not.toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });

  it('renders an action slot', () => {
    renderWithProviders(<FreelancerCard freelancer={makeFreelancer()} action={<button type="button">Save</button>} />);
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });
});
