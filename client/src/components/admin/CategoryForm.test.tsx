import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryForm } from './CategoryForm';

describe('CategoryForm', () => {
  it('requires a name, a description and an icon', async () => {
    const onSubmit = vi.fn();
    render(<CategoryForm onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: /create category/i }));
    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    expect(screen.getByText(/choose an icon/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('previews the category as it is typed', async () => {
    render(<CategoryForm onSubmit={vi.fn()} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText('Name'), 'Music & Audio');
    await userEvent.click(screen.getByRole('radio', { name: 'Music' }));
    expect(screen.getByTestId('category-preview')).toHaveTextContent('Music & Audio');
  });
});
