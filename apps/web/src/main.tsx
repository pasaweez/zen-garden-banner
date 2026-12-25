import { RouterProvider } from '@tanstack/react-router';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { typedEarly } from '@/lib/typed-early';
import './index.css';
import { makeRouter } from './router.ts';

const router = makeRouter();
await router.load();

// The page is drawn again, not hydrated. Keep the name and focus the visitor already has.
const nameBox = () =>
  document.querySelector<HTMLInputElement>('input[name="u"]');
const early = nameBox();
const hadFocus = early !== null && early === document.activeElement;
const selection = [
  early?.selectionStart ?? 0,
  early?.selectionEnd ?? 0,
] as const;
typedEarly.name = early?.value ?? '';

const root = createRoot(document.getElementById('root')!);
flushSync(() => root.render(<RouterProvider router={router} />));
if (hadFocus) {
  nameBox()?.focus({ preventScroll: true });
  nameBox()?.setSelectionRange(...selection);
}
