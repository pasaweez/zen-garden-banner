import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import type { Profile } from '@/lib/garden';
import { makeRouter } from '../router.ts';

export const profile = (label: string, stones = 2): Profile => ({
  label,
  age: 4,
  active: 120,
  repos: Array.from({ length: stones }, (_, i) => ({
    name: `${label}-repo-${i}`,
    stars: 1,
    commits: 40,
    born: 300,
    push: 5,
    lang: 'Go',
  })),
});

const reply = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status });

type Answer = Response | Promise<Response>;

/** The only fake part of the server: what `GET /api/garden` answers for each name. */
export function fakeServer(answers: Record<string, () => Answer>) {
  const server = vi.fn(async (address: string) => {
    const name = new URL(address, 'http://x').searchParams.get('u') ?? '';
    return answers[name]?.() ?? reply(404, { code: 'not_found' });
  });
  vi.stubGlobal('fetch', server);
  return server;
}

export const found = (label: string, stones?: number) => () =>
  reply(200, profile(label, stones));

export const failed =
  (status: number, code: string, retryAfter?: number) => () =>
    reply(status, { code, retryAfter });

export async function openPage(address = '/') {
  const history = createMemoryHistory({ initialEntries: [address] });
  const router = makeRouter(history);
  await router.load();
  const user = userEvent.setup();
  render(<RouterProvider router={router} />);
  return {
    user,
    history,
    address: () => history.location.pathname + history.location.search,
  };
}

export const nameBox = () => screen.getByRole<HTMLInputElement>('textbox');
export const garden = (label: string) =>
  screen.findByRole('img', { name: `Zen garden of ${label}` });

type User = Awaited<ReturnType<typeof openPage>>['user'];

export async function draw(user: User, name: string) {
  await user.clear(nameBox());
  await user.type(nameBox(), `${name}{Enter}`);
}
