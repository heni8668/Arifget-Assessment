import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  it('submits the trimmed query', async () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);
    await userEvent.type(screen.getByRole('searchbox'), '  react dev  {Enter}');
    expect(onSearch).toHaveBeenCalledWith('react dev');
  });

  it('in live mode, searches once 300ms after typing stops', () => {
    vi.useFakeTimers();
    try {
      const onSearch = vi.fn();
      render(<SearchBar onSearch={onSearch} live />);
      const box = screen.getByRole('searchbox');
      fireEvent.change(box, { target: { value: 'de' } });
      act(() => vi.advanceTimersByTime(200));
      fireEvent.change(box, { target: { value: 'design' } });
      act(() => vi.advanceTimersByTime(299));
      expect(onSearch).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(onSearch).toHaveBeenCalledTimes(1);
      expect(onSearch).toHaveBeenCalledWith('design');
    } finally {
      vi.useRealTimers();
    }
  });
});
