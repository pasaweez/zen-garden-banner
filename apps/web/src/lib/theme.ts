import { useSyncExternalStore } from 'react';
import type { Theme } from '@/lib/garden';

// The class on <html> is the one place that holds the theme. first-paint.js sets it first.
const listeners = new Set<() => void>();

const readTheme = (): Theme =>
  document.documentElement.classList.contains('dark') ? 'dark' : 'light';

export function setTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useTheme = () =>
  useSyncExternalStore<Theme>(subscribe, readTheme, () => 'light');
