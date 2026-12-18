import { X } from 'lucide-react';
import { useId, useState, type KeyboardEvent } from 'react';
import { useSetSkills } from '../../hooks/useMyProfile';
import { useToast } from '../../hooks/useToast';
import { toApiError } from '../../services/apiClient';
import { MAX_SKILLS } from '../../validators/profile.schemas';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function SkillsEditor({ initialSkills }: { initialSkills: string[] }) {
  const id = useId();
  const toast = useToast();
  const setSkills = useSetSkills();
  const [skills, setList] = useState(initialSkills);
  const [draft, setDraft] = useState('');
  const full = skills.length >= MAX_SKILLS;

  const add = () => {
    const name = draft.trim().slice(0, 30);
    setDraft('');
    if (!name || full || skills.some((s) => s.toLowerCase() === name.toLowerCase())) return;
    setList([...skills, name]);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    }
  };

  const save = async () => {
    try {
      await setSkills.mutateAsync(skills);
      toast('success', 'Skills updated');
    } catch (error) {
      toast('error', toApiError(error).message);
    }
  };

  return (
    <div className="space-y-3">
      <ul className="flex flex-wrap gap-2" aria-label="Your skills">
        {skills.map((skill) => (
          <li key={skill} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pl-3 pr-1 text-sm text-brand-800">
            {skill}
            <button
              type="button"
              aria-label={`Remove ${skill}`}
              onClick={() => setList(skills.filter((s) => s !== skill))}
              className="rounded-full p-0.5 hover:bg-brand-100"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
          Add a skill
        </label>
        <Input
          id={id}
          value={draft}
          disabled={full}
          maxLength={30}
          placeholder={full ? `Maximum of ${MAX_SKILLS} skills reached` : 'Type a skill and press Enter'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={add}
        />
        <p className="mt-1 text-xs text-slate-500">
          {skills.length}/{MAX_SKILLS} skills
        </p>
      </div>
      <Button onClick={save} loading={setSkills.isPending} disabled={skills.length === 0}>
        Save skills
      </Button>
    </div>
  );
}
