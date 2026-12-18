import { Search } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { SEARCH_DEBOUNCE_MS } from '../../utils/constants';
import { cn } from '../../utils/cn';

interface SearchBarProps {
  defaultValue?: string;
  onSearch: (query: string) => void;
  /** Search as the user types (debounced) instead of on submit. */
  live?: boolean;
  size?: 'md' | 'lg';
  placeholder?: string;
}

export function SearchBar({
  defaultValue = '',
  onSearch,
  live = false,
  size = 'md',
  placeholder = 'Search "react developer", "logo design"…',
}: SearchBarProps) {
  const id = useId();
  const [value, setValue] = useState(defaultValue);
  const [syncedDefault, setSyncedDefault] = useState(defaultValue);

  // Follow external changes (e.g. "Clear filters" or back navigation) without clobbering what is being typed.
  if (defaultValue !== syncedDefault) {
    setSyncedDefault(defaultValue);
    if (defaultValue !== value.trim()) setValue(defaultValue);
  }

  useEffect(() => {
    const query = value.trim();
    if (!live || query === defaultValue.trim()) return;
    const timer = setTimeout(() => onSearch(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value, live, defaultValue, onSearch]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={submit} className="flex w-full gap-2">
      <label htmlFor={id} className="sr-only">
        Search freelancers
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          id={id}
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          maxLength={100}
          autoComplete="off"
          className={cn(
            'w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20',
            size === 'lg' ? 'h-14 text-base' : 'h-11 text-sm',
          )}
        />
      </div>
      {!live && (
        <button
          type="submit"
          className={cn(
            'rounded-xl bg-brand-700 px-5 font-medium text-white hover:bg-brand-800',
            size === 'lg' ? 'h-14 text-base' : 'h-11 text-sm',
          )}
        >
          Search
        </button>
      )}
    </form>
  );
}
