import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authService } from '../services/auth.service';
import { categoryService } from '../services/category.service';
import { apiError, categoriesFixture, makeUser } from '../test/fixtures';
import { renderRoute } from '../test/renderWithProviders';

beforeEach(() => {
  vi.spyOn(categoryService, 'list').mockResolvedValue(categoriesFixture);
});

async function fillBasics() {
  await userEvent.type(await screen.findByLabelText('Full name'), 'Sara Yohannes');
  await userEvent.type(screen.getByLabelText('Email'), 'sara@example.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd!');
}

describe('RegisterPage', () => {
  it('explains the password rule inline', async () => {
    renderRoute('/register');
    await userEvent.type(await screen.findByLabelText('Password'), 'abcdefgh');
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/must contain a number/i)).toBeInTheDocument();
  });

  it('asks freelancers for a title and category', async () => {
    renderRoute('/register');
    expect(screen.queryByLabelText('Professional title')).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole('radio', { name: /i want to work/i }));
    expect(screen.getByLabelText('Professional title')).toBeInTheDocument();
    await fillBasics();
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText(/title is required/i)).toBeInTheDocument();
    expect(screen.getByText(/choose a category/i)).toBeInTheDocument();
  });

  it('registers a freelancer and goes to their dashboard', async () => {
    const register = vi.spyOn(authService, 'register').mockResolvedValue({ user: makeUser('freelancer'), accessToken: 't' });
    const { router } = renderRoute('/register?role=freelancer');
    await fillBasics();
    await userEvent.type(screen.getByLabelText('Professional title'), 'Illustrator');
    await userEvent.selectOptions(await screen.findByLabelText('Category'), await screen.findByRole('option', { name: 'Design & Creative' }));
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/dashboard/profile'));
    expect(register).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'freelancer', title: 'Illustrator', categoryId: 3, email: 'sara@example.com' }),
    );
  });

  it('flags an email that is already taken', async () => {
    vi.spyOn(authService, 'register').mockRejectedValue(apiError(409, 'CONFLICT', 'An account with this email already exists'));
    renderRoute('/register');
    await fillBasics();
    await userEvent.click(screen.getByRole('button', { name: /create account/i }));
    expect(await screen.findByText('An account with this email already exists')).toBeInTheDocument();
  });
});
