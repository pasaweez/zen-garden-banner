import { act, screen, waitFor } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import {
  draw,
  failed,
  fakeServer,
  found,
  garden,
  nameBox,
  openPage,
} from './open-page.tsx';
import { draws, media } from './setup.ts';

const status = (text: string | RegExp) => screen.findByText(text);
const sign = () => screen.queryByRole('img', { name: 'An example garden' });

test('a typed name draws the garden and goes into the address', async () => {
  fakeServer({ 'octo-cat': found('Octo-Cat') });
  const { user, address } = await openPage();
  expect(sign()).not.toBeNull();

  await draw(user, '@octo-cat');

  await garden('Octo-Cat');
  expect(sign()).toBeNull();
  await status(/2 stones, active on 120 days/);
  await waitFor(() => expect(address()).toBe('/?u=Octo-Cat'));
  expect(nameBox().value).toBe('Octo-Cat');
});

test.each([
  ['bad_name', 400, undefined, /only letters, numbers/],
  ['not_found', 404, undefined, /"nobody".*Organizations do not work/],
  ['rate_limited', 429, 40, /You asked many times.*in 40 seconds/],
  ['busy', 503, 120, /Many people.*in 2 minutes/],
  ['github_down', 502, undefined, /GitHub did not answer/],
])('the error %s has its own text', async (code, http, retryAfter, text) => {
  fakeServer({ nobody: failed(http, code, retryAfter) });
  const { user, address } = await openPage();
  await draw(user, 'nobody');
  await status(text);
  expect(address()).toBe('/');
});

test('an answer that is not from our server says to try again', async () => {
  fakeServer({ someone: () => new Response('<html>Bad gateway</html>') });
  const { user } = await openPage();
  await draw(user, 'someone');
  await status(/The server did not answer/);
});

test('while a name loads, the button is off. After an error, the garden and the name stay', async () => {
  let answer: (response: Response) => void = () => {};
  fakeServer({
    first: found('first'),
    nobody: () => new Promise((done) => (answer = done)),
  });
  const { user } = await openPage('/?u=first');
  await garden('first');

  await draw(user, 'nobody');
  await status('Reading nobody');
  const button = screen.getByRole<HTMLButtonElement>('button', {
    name: 'Draw garden',
  });
  expect(button.disabled).toBe(true);

  answer(failed(404, 'not_found')());
  await status(/no user named "nobody"/);
  await garden('first');
  expect(nameBox().value).toBe('nobody');
  expect(button.disabled).toBe(false);
});

test('a late answer does not replace a newer garden', async () => {
  let late: (response: Response) => void = () => {};
  fakeServer({
    first: found('first'),
    slow: () => new Promise((done) => (late = done)),
    quick: found('quick'),
  });
  const { user, history, address } = await openPage('/?u=first');
  await garden('first');
  await draw(user, 'slow');
  await status('Reading slow');
  act(() => history.push('/?u=quick'));
  await garden('quick');

  await act(async () => late(found('slow')()));
  await garden('quick');
  expect(address()).toBe('/?u=quick');
});

test('options changed while a name loads are kept, in the same language', async () => {
  let answer: (response: Response) => void = () => {};
  fakeServer({
    first: found('first'),
    second: () => new Promise((done) => (answer = done)),
  });
  const { user, address } = await openPage('/th/?u=first');
  await screen.findByRole('img', { name: 'สวนเซนของ first' });
  await draw(user, 'second');
  await user.selectOptions(screen.getByLabelText('ลายคราด'), 'ajiro');
  await act(async () => answer(found('second')()));
  await screen.findByRole('img', { name: 'สวนเซนของ second' });
  await waitFor(() => expect(address()).toBe('/th/?u=second&o=rake%3Dajiro'));
});

test('a shared link opens with a loading line, not the sign, and keeps its options', async () => {
  const server = fakeServer({ '123': found('123') });
  const { address } = await openPage('/?u=123&o=season%3Dautumn');
  expect(sign()).toBeNull();
  await status('Reading 123');
  await garden('123');
  expect(server).toHaveBeenCalledTimes(1);
  expect(address()).toBe('/?u=123&o=season%3Dautumn');
});

test('a shared link that fails shows the sign, the name, and the message. A second try works', async () => {
  let up = false;
  fakeServer({
    someone: () => (up ? found('someone')() : failed(502, 'github_down')()),
  });
  const { user } = await openPage('/?u=someone');
  await status(/GitHub did not answer/);
  expect(sign()).not.toBeNull();
  expect(nameBox().value).toBe('someone');

  up = true;
  await user.click(screen.getByRole('button', { name: 'Draw garden' }));
  await garden('someone');
});

test('a person with no repositories gets an empty garden', async () => {
  fakeServer({ newcomer: found('newcomer', 0) });
  await openPage('/?u=newcomer');
  await garden('newcomer');
  await status(/waits for its first stone/);
});

test('the Back button returns to the garden before, then to the sign', async () => {
  const server = fakeServer({ one: found('one'), two: found('two') });
  const { user, history, address } = await openPage();
  await draw(user, 'one');
  await garden('one');
  await draw(user, 'two');
  await garden('two');
  await waitFor(() => expect(address()).toBe('/?u=two'));

  act(() => history.back());
  await garden('one');
  expect(nameBox().value).toBe('one');
  act(() => history.back());
  await waitFor(() => expect(sign()).not.toBeNull());
  expect(server).toHaveBeenCalledTimes(2);
});

test('the garden moves by itself, but not with reduced motion on', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  try {
    fakeServer({});
    media.reducedMotion = true;
    await openPage();
    const first = draws.count;
    act(() => void vi.advanceTimersByTime(1000));
    expect(draws.count).toBe(first);

    act(() => screen.getByRole('button', { name: 'Play' }).click());
    act(() => void vi.advanceTimersByTime(1000));
    expect(draws.count).toBe(first + 10);
    screen.getByRole('button', { name: 'Pause' });
  } finally {
    vi.useRealTimers();
  }
});

test('options belong to their address: a new garden and the Back button bring no old ones', async () => {
  fakeServer({ one: found('one'), two: found('two') });
  const { user, history, address } = await openPage('/?u=one');
  await garden('one');
  const rake = () => screen.getByLabelText<HTMLSelectElement>('Rake pattern');
  await user.selectOptions(rake(), 'ajiro');
  await waitFor(() => expect(address()).toBe('/?u=one&o=rake%3Dajiro'));

  act(() => history.push('/?u=two'));
  await garden('two');
  expect(rake().value).toBe('auto');
  await user.selectOptions(rake(), 'wave');
  await waitFor(() => expect(address()).toBe('/?u=two&o=rake%3Dwave'));
  act(() => history.back());
  await garden('one');
  expect(rake().value).toBe('ajiro');
});

test('an answer that comes after the visitor left changes nothing', async () => {
  let late: (response: Response) => void = () => {};
  fakeServer({ slow: () => new Promise((done) => (late = done)) });
  const { user, address } = await openPage();
  await draw(user, 'slow');
  await user.click(screen.getByRole('link', { name: 'Privacy' }));
  await screen.findByText('What the site reads');
  await act(async () => late(found('slow')()));
  expect(address()).toBe('/privacy/');
});

test('a name typed while another one loads stays in the box', async () => {
  let answer: (response: Response) => void = () => {};
  fakeServer({ slow: () => new Promise((done) => (answer = done)) });
  const { user } = await openPage();
  await draw(user, 'slow');
  await user.clear(nameBox());
  await user.type(nameBox(), 'next');
  await act(async () => answer(found('slow')()));
  await garden('slow');
  expect(nameBox().value).toBe('next');
});
