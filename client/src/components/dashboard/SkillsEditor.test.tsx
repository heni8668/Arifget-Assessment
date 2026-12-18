import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { profileService } from '../../services/profile.service';
import { makeProfile, signedInAs } from '../../test/fixtures';
import { renderWithProviders } from '../../test/renderWithProviders';
import { SkillsEditor } from './SkillsEditor';

const setup = (skills: string[]) =>
  renderWithProviders(<SkillsEditor initialSkills={skills} />, { preloadedState: signedInAs('freelancer') });

describe('SkillsEditor', () => {
  it('adds a skill on Enter and ignores case-insensitive duplicates', async () => {
    setup(['React']);
    const input = screen.getByLabelText(/add a skill/i);
    await userEvent.type(input, 'Go{Enter}');
    await userEvent.type(input, 'react{Enter}');
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['React', 'Go'].map((s) => expect.stringContaining(s)));
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('removes a skill', async () => {
    setup(['React', 'Go']);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Go' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('stops accepting skills at 15', () => {
    setup(Array.from({ length: 15 }, (_, i) => `Skill ${i}`));
    expect(screen.getByLabelText(/add a skill/i)).toBeDisabled();
  });

  it('saves the list', async () => {
    const setSkills = vi.spyOn(profileService, 'setSkills').mockResolvedValue(makeProfile({ skills: ['React', 'Go'] }));
    setup(['React']);
    await userEvent.type(screen.getByLabelText(/add a skill/i), 'Go{Enter}');
    await userEvent.click(screen.getByRole('button', { name: /save skills/i }));
    expect(setSkills).toHaveBeenCalledWith(['React', 'Go']);
  });
});
