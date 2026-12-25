import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { expect, test } from 'vitest';
import { fakeServer, found, garden, openPage } from './open-page.tsx';

const optionsIn = (address: string) =>
  new URLSearchParams(address.split('?')[1]).get('o');

async function openGarden(address = '/?u=one') {
  const server = fakeServer({ one: found('one') });
  const page = await openPage(address);
  await garden('one');
  return { ...page, server };
}

test('each kind of option changes the address and adds no step to Back', async () => {
  const { user, address, history } = await openGarden();
  const steps = history.length;

  await user.selectOptions(screen.getByLabelText('Rake pattern'), 'ajiro');
  await waitFor(() => expect(optionsIn(address())).toBe('rake=ajiro'));

  await user.click(screen.getByRole('tab', { name: 'Objects' }));
  await user.click(screen.getByRole('switch', { name: 'Stone lantern' }));
  await waitFor(() =>
    expect(optionsIn(address())).toBe('rake=ajiro&lantern=true'),
  );

  await user.click(screen.getByRole('tab', { name: 'Stones' }));
  act(() => screen.getByRole('slider', { name: 'Most stones' }).focus());
  await user.keyboard('{ArrowLeft}');
  await waitFor(() =>
    expect(optionsIn(address())).toBe('rake=ajiro&max=14&lantern=true'),
  );

  await user.click(screen.getByRole('button', { name: 'Move the stones' }));
  await waitFor(() => expect(optionsIn(address())).toContain('salt=1'));

  await user.click(screen.getByRole('button', { name: 'Reset options' }));
  await waitFor(() => expect(address()).toBe('/?u=one'));
  expect(history.length).toBe(steps);
});

test('another language keeps the garden and its options', async () => {
  const { user, address, server } = await openGarden(
    '/?u=one&o=season%3Dwinter',
  );
  await user.click(screen.getByRole('link', { name: '日本語' }));
  await screen.findByRole('img', { name: 'oneの枯山水' });
  expect(address()).toBe('/ja/?u=one&o=season%3Dwinter');
  expect(document.documentElement.lang).toBe('ja');
  const current = within(screen.getByRole('navigation'))
    .getAllByRole('link')
    .filter((link) => link.hasAttribute('aria-current'));
  expect(current.map((link) => link.textContent)).toEqual(['日本語']);
  await waitFor(() => expect(document.title).toContain('枯山水'));

  await user.click(screen.getByRole('link', { name: 'EN' }));
  await garden('one');
  expect(address()).toBe('/?u=one&o=season%3Dwinter');
  expect(server).toHaveBeenCalledTimes(1);
});

test('the dark side of the switch makes the page dark', async () => {
  const { user } = await openGarden();
  await user.click(screen.getByRole('radio', { name: 'Dark' }));
  expect(document.documentElement.classList.contains('dark')).toBe(true);
  await user.click(screen.getByRole('radio', { name: 'Light' }));
  expect(document.documentElement.classList.contains('dark')).toBe(false);
});

test('a stone tells its repository', async () => {
  await openGarden('/?u=one&o=size%3D150');
  const canvas = await garden('one');
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 840, 324);
  // The first group of stones is always at this place.
  fireEvent.pointerDown(canvas, { clientX: 95, clientY: 157 });
  await screen.findByText(/one-repo-\d: 40 commits, made 10 months ago.*Go/);
});

test('a stone tells its repository in another picture size', async () => {
  const { user } = await openGarden('/?u=one&o=size%3D150');
  await user.selectOptions(
    screen.getByLabelText('Picture size'),
    'LinkedIn cover',
  );
  const canvas = await garden('one');
  // 467 x 117 garden pixels of 3. The garden starts 93 and 4 garden pixels in.
  canvas.getBoundingClientRect = () => new DOMRect(0, 0, 1401, 351);
  fireEvent.pointerDown(canvas, { clientX: 95 + 279, clientY: 157 + 12 });
  await screen.findByText(/one-repo-\d: 40 commits/);
});

test.each(['/en/', '/xx/'])('%s is not a page', async (address) => {
  fakeServer({});
  await openPage(address);
  await screen.findByRole('heading', { name: 'Nothing grows here' });
});
