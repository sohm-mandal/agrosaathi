'use client';

import { useEffect, useState } from 'react';

import { Icon } from './icons';

type Theme = 'light' | 'dark';

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    setTheme(currentTheme());
  }, []);

  function choose(next: Theme) {
    document.documentElement.dataset.theme = next;
    localStorage.setItem('agro-theme', next);
    setTheme(next);
  }

  return (
    <div className="theme-switch" role="group" aria-label="Color theme">
      <button type="button" aria-pressed={theme === 'light'} onClick={() => choose('light')}>
        <Icon name="sun" size={15} />
        Light
      </button>
      <button type="button" aria-pressed={theme === 'dark'} onClick={() => choose('dark')}>
        <Icon name="moon" size={15} />
        Dark
      </button>
    </div>
  );
}
