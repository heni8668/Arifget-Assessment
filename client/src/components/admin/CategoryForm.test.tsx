import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CategoryForm } from './CategoryForm';

describe('CategoryForm', () => {
  it('validates name, description and icon format', async () => {
    const onSubmit = vi.fn();
    render(<CategoryForm onSubmit={onSubmit} onCancel={() => {}} />);
    await userEvent.type(screen.getByLabelText(/icon/i), 'Not An Icon');
    await userEvent.click(screen.getByRole('button', { name: /save category/i }));
    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    expect(screen.getByText(/lowercase icon name/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
