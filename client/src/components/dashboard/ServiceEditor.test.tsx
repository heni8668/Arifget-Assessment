import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { profileService } from '../../services/profile.service';
import { makeProfile, signedInAs } from '../../test/fixtures';
import { renderWithProviders } from '../../test/renderWithProviders';
import { ServiceEditor } from './ServiceEditor';

const services = makeProfile().services;
const setup = (list = services) => renderWithProviders(<ServiceEditor services={list} />, { preloadedState: signedInAs('freelancer') });

describe('ServiceEditor', () => {
  it('adds a service', async () => {
    const create = vi.spyOn(profileService, 'createService').mockResolvedValue({ id: 's-9', title: 'Logo', description: 'A nice logo for you.', price: 5000, deliveryDays: 4 });
    setup();
    await userEvent.click(screen.getByRole('button', { name: /add service/i }));
    const form = screen.getByRole('form', { name: /new service/i });
    await userEvent.type(within(form).getByLabelText('Title'), 'Logo');
    await userEvent.type(within(form).getByLabelText('Description'), 'A nice logo for you.');
    await userEvent.type(within(form).getByLabelText(/price/i), '5000');
    await userEvent.type(within(form).getByLabelText(/delivery/i), '4');
    await userEvent.click(within(form).getByRole('button', { name: /save service/i }));
    expect(create).toHaveBeenCalledWith({ title: 'Logo', description: 'A nice logo for you.', price: 5000, deliveryDays: 4 });
  });

  it('edits a service inline', async () => {
    const update = vi.spyOn(profileService, 'updateService').mockResolvedValue({ ...services[0]!, price: 40000 });
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Edit REST API development' }));
    const form = screen.getByRole('form', { name: /edit rest api development/i });
    const price = within(form).getByLabelText(/price/i);
    await userEvent.clear(price);
    await userEvent.type(price, '40000');
    await userEvent.click(within(form).getByRole('button', { name: /save service/i }));
    expect(update).toHaveBeenCalledWith('s-1', expect.objectContaining({ price: 40000 }));
  });

  it('deletes only after confirmation', async () => {
    const remove = vi.spyOn(profileService, 'deleteService').mockResolvedValue();
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Delete REST API development' }));
    expect(remove).not.toHaveBeenCalled();
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: /^delete$/i }));
    expect(remove).toHaveBeenCalledWith('s-1');
  });

  it('hides "Add service" at the limit of 6', () => {
    setup(Array.from({ length: 6 }, (_, i) => ({ ...services[0]!, id: `s-${i}`, title: `Service ${i}` })));
    expect(screen.queryByRole('button', { name: /add service/i })).not.toBeInTheDocument();
    expect(screen.getByText(/maximum of 6 services/i)).toBeInTheDocument();
  });
});
