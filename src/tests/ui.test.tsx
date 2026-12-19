import { render, screen } from '@testing-library/react';
import { MixedText } from '../features/runner/Feedback';
import { g } from '../utils/text';

describe('UI text helpers', () => {
  it('wraps English inside Hebrew with an LTR bdi', () => {
    const { container } = render(
      <p>
        <MixedText text="עם They משתמשים ב-are." />
      </p>,
    );
    const bdis = container.querySelectorAll('bdi[dir="ltr"]');
    expect([...bdis].map((b) => b.textContent)).toEqual(['They', 'are']);
    expect(screen.getByText('They')).toHaveAttribute('lang', 'en');
  });

  it('adapts gender tokens', () => {
    expect(g('{התחל|התחילי|התחילו}', 'm')).toBe('התחל');
    expect(g('{התחל|התחילי|התחילו}', 'f')).toBe('התחילי');
    expect(g('{התחל|התחילי|התחילו}', 'n')).toBe('התחילו');
    expect(g('היי {name}!', 'f', 'ליאור')).toBe('היי ליאור!');
  });
});
