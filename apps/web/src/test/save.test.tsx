import { act, screen, within } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import { fakeServer, found, garden, openPage } from './open-page.tsx';

const share = vi.fn<(data: ShareData) => Promise<void>>();

function shareSheet(canShare: boolean) {
  Object.assign(navigator, { canShare: () => canShare, share });
}

beforeEach(() => {
  share.mockReset().mockResolvedValue();
  shareSheet(false);
});

async function openGarden() {
  fakeServer({ one: found('one') });
  const page = await openPage('/?u=one');
  await garden('one');
  return page;
}

async function savePng() {
  const { user } = await openGarden();
  await user.click(screen.getByRole('button', { name: 'PNG, dark' }));
  await screen.findByText('Saved zen-garden-one-banner-2x-dark.png');
  return user;
}

test('Save downloads the file. Without a share sheet there is no Share button', async () => {
  const names: string[] = [];
  vi.mocked(HTMLAnchorElement.prototype.click).mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    names.push(this.download);
  });
  const user = await savePng();
  await user.click(screen.getByRole('button', { name: 'GIF, light' }));
  await screen.findByText(/^Drawing \d+%$/);
  await screen.findByText(
    'Saved zen-garden-one-banner-2x-light.gif',
    undefined,
    {
      timeout: 10_000,
    },
  );
  expect(names).toEqual([
    'zen-garden-one-banner-2x-dark.png',
    'zen-garden-one-banner-2x-light.gif',
  ]);
  expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
}, 15_000);

test('the share sheet gets the file, and a change of the garden takes the button away', async () => {
  shareSheet(true);
  const user = await savePng();
  await user.click(screen.getByRole('button', { name: 'Share' }));
  expect(share.mock.calls[0][0].files?.[0].name).toBe(
    'zen-garden-one-banner-2x-dark.png',
  );
  await user.click(screen.getByRole('button', { name: 'Move the stones' }));
  expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
});

test('a garden changed while its file is made is not offered to share', async () => {
  shareSheet(true);
  let finish: BlobCallback = () => {};
  vi.mocked(HTMLCanvasElement.prototype.toBlob).mockImplementation(
    (done) => (finish = done),
  );
  const { user } = await openGarden();
  await user.click(screen.getByRole('button', { name: 'PNG, dark' }));
  await user.click(screen.getByRole('button', { name: 'Move the stones' }));
  await act(async () => finish(new Blob(['png'])));
  expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
  expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
});

test('a closed share sheet is not an error', async () => {
  shareSheet(true);
  share.mockRejectedValue(new DOMException('closed', 'AbortError'));
  const user = await savePng();
  await user.click(screen.getByRole('button', { name: 'Share' }));
  screen.getByText('Saved zen-garden-one-banner-2x-dark.png');
});

test('a share that the browser refuses says where the file is', async () => {
  shareSheet(true);
  share.mockRejectedValue(new DOMException('no', 'NotAllowedError'));
  const user = await savePng();
  await user.click(screen.getByRole('button', { name: 'Share' }));
  await screen.findByText(/did not share the file.*downloads/);
});

test('the profile texts can be copied, or selected when the browser refuses', async () => {
  const { user } = await openGarden();
  await user.selectOptions(screen.getByLabelText('Rake pattern'), 'check');
  await user.click(
    screen.getByRole('button', { name: 'Add to my GitHub profile' }),
  );
  const steps = screen.getAllByRole('listitem');
  screen.getByText('one/one');

  const write = vi.spyOn(navigator.clipboard, 'writeText');
  await user.click(within(steps[0]).getByRole('button', { name: 'Copy' }));
  await within(steps[0]).findByText('Copied');
  expect(write.mock.calls[0][0]).toContain('options: rake=check');

  write.mockRejectedValue(new Error('refused'));
  await user.click(within(steps[2]).getByRole('button', { name: 'Copy' }));
  await within(steps[2]).findByText('Select the text and copy it');
  expect(write.mock.calls[1][0]).toContain('/one/one/zen-garden/dark.gif');
});

test('a size changes the shape on the screen, the file, and what it can save', async () => {
  shareSheet(true);
  const user = await savePng();
  screen.getByText('1680 × 648 pixels');
  const shape = () =>
    document.documentElement.style.getPropertyValue('--garden-shape');

  await user.selectOptions(
    screen.getByLabelText('Picture size'),
    'Post or link picture',
  );
  expect(screen.queryByRole('button', { name: 'Share' })).toBeNull();
  expect(shape()).toBe('1200 / 630');
  await user.click(screen.getByRole('radio', { name: '3x' }));
  screen.getByText('3600 × 1890 pixels');

  await user.selectOptions(
    screen.getByLabelText('Picture size'),
    'LinkedIn cover',
  );
  expect(shape()).toBe('1400 / 350');
  screen.getByText('2800 × 700 pixels');
  expect(screen.queryByRole('radio', { name: '3x' })).toBeNull();
  const gif = screen.getByRole<HTMLButtonElement>('button', {
    name: 'GIF, light',
  });
  expect(gif.disabled).toBe(true);
  await user.click(screen.getByRole('button', { name: 'PNG, light' }));
  await screen.findByText('Saved zen-garden-one-linkedin-cover-2x-light.png');
});
