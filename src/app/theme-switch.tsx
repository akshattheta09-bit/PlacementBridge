'use client';

import { useEffect, useState } from 'react';

type Theme = 'system' | 'light' | 'dark';

export function ThemeSwitch() {
  const [theme, setTheme] = useState<Theme>('system');

  useEffect(() => {
    const initial = document.documentElement.dataset.theme;
    if (initial === 'dark' || initial === 'light') setTheme(initial);
  }, []);

  function selectTheme(value: Theme) {
    setTheme(value);
    if (value === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = value;
    try {
      localStorage.setItem('placementbridge.theme', value);
    } catch {
      // The theme still applies for this page when storage is unavailable.
    }
  }

  return (
    <select
      className="theme-switch"
      aria-label="Color theme"
      value={theme}
      onChange={(event) => selectTheme(event.target.value as Theme)}
    >
      <option value="system">System</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  );
}
