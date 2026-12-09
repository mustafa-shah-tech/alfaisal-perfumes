// ============================================================
// Theme Context — Dynamic CSS Variables from Firestore
// ============================================================
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { DEFAULT_THEME, ThemeColors } from '@/types';
import { getTheme } from '@/lib/firestore';

interface ThemeContextType {
  theme: ThemeColors;
  loading: boolean;
  updateLocalTheme: (newTheme: ThemeColors) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: DEFAULT_THEME,
  loading: true,
  updateLocalTheme: () => {},
});

function luminance(color: string) {
  const match = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  if (!match) return undefined;
  const channels = match.slice(1).map((channel) => {
    const value = Number.parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: string) {
  const first = luminance(foreground);
  const second = luminance(background);
  if (first === undefined || second === undefined) return 0;
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeColors>(DEFAULT_THEME);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTheme() {
      try {
        const dbTheme = await getTheme();
        if (dbTheme) {
          setTheme((prev) => ({ ...prev, ...dbTheme }));
        }
      } catch (error) {
        console.warn('Theme loading notice (using defaults until initialized):', error);
      } finally {
        setLoading(false);
      }
    }
    loadTheme();
  }, []);

  // Apply CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    // The aliases in globals.css share these values with Tailwind utilities.
    root.style.setProperty('--color-bg', theme.background);
    root.style.setProperty('--color-sf', theme.surface);
    root.style.setProperty('--color-pt', theme.primaryText);
    root.style.setProperty('--color-st', theme.secondaryText);
    root.style.setProperty('--color-ac', theme.accent);
    root.style.setProperty('--color-acd', theme.accentDark);
    root.style.setProperty('--color-dbg', theme.darkBg);
    root.style.setProperty('--color-bd', theme.borders);

    const actionText = ['#14110F', '#FFFFFF', '#000000'].find((color) => contrast(color, theme.accent) >= 4.5);
    const accentInk = [theme.accentDark, theme.primaryText, '#000000', '#FFFFFF'].find((color) =>
      [theme.background, theme.surface, '#FFFFFF'].every((background) => contrast(color, background) >= 4.5)
    );
    const darkAccent = [theme.accent, '#E0BF70', '#FFFFFF', '#000000'].find((color) => contrast(color, theme.darkBg) >= 4.5);
    root.style.setProperty('--color-on-accent', actionText ?? 'var(--brand-black)');
    root.style.setProperty('--color-accent-ink', accentInk ?? 'var(--brand-gold-ink)');
    root.style.setProperty('--color-on-dark-accent', darkAccent ?? 'var(--brand-champagne)');
    root.style.setProperty('--color-action-hover', `color-mix(in srgb, var(--color-ac) 85%, ${actionText === '#FFFFFF' ? '#000000' : '#FFFFFF'})`);
  }, [theme]);

  const updateLocalTheme = (newTheme: ThemeColors) => {
    setTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, loading, updateLocalTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
