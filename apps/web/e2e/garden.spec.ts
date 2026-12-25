import { AxeBuilder } from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { BANNER, gif, parseOptions, type Profile } from '../src/lib/garden.ts';

let visitor = 0;

const test = base.extend<{ page: Page }>({
  // Motion is off, so two pictures of one garden are equal. Each test is its own visitor, so the
  // limits of the server do not mix.
  page: async ({ page }, use, { workerIndex }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    await page.setExtraHTTPHeaders({
      'cf-connecting-ip': `10.0.${workerIndex % 256}.${++visitor}`,
    });
    await use(page);
    expect(errors).toEqual([]);
  },
});

const picture = (page: Page) =>
  page
    .locator('canvas')
    .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

const garden = (page: Page, name: string) =>
  page.getByRole('img', { name: `Zen garden of ${name}` });

const overflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

async function draw(page: Page, name: string) {
  await page.goto('/');
  await page.getByRole('textbox', { name: 'GitHub username' }).fill(name);
  const answer = page.waitForResponse('**/api/garden?*');
  await page.getByRole('button', { name: 'Draw garden' }).click();
  await expect(garden(page, name)).toBeVisible();
  return (await (await answer).json()) as Profile;
}

async function chooseAutumn(page: Page) {
  await page.getByRole('tab', { name: 'Season' }).click();
  await page.getByRole('combobox', { name: 'Season' }).selectOption('Autumn');
  await expect(page).toHaveURL(/o=season%3Dautumn/);
}

test('a drawn and changed garden is the same after a reload', async ({
  page,
}) => {
  await draw(page, 'stone-friend');
  const summer = await picture(page);
  await chooseAutumn(page);
  await expect.poll(() => picture(page)).not.toBe(summer);
  const autumn = await picture(page);
  await page.reload();
  await expect(garden(page, 'stone-friend')).toBeVisible();
  await expect.poll(() => picture(page)).toBe(autumn);
});

test('the garden fits the window and stays in every language', async ({
  page,
}) => {
  await draw(page, 'stone-friend');
  const before = await picture(page);
  for (const [link, option, address] of [
    ['EN', 'Rake pattern', '/?u=stone-friend'],
    ['ไทย', 'ลายคราด', '/th/?u=stone-friend'],
    ['日本語', '砂紋', '/ja/?u=stone-friend'],
  ] as const) {
    await page.getByRole('link', { name: link, exact: true }).click();
    await expect(page).toHaveURL(address);
    const first = page.getByRole('combobox', { name: option });
    await expect(first).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.garden-frame')).toBeInViewport({ ratio: 1 });
    expect(await picture(page)).toBe(before);
    expect(await overflow(page)).toBe(0);
  }

  // The first stone has a very long name.
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  const canvas = garden(page, 'stone-friend');
  const box = (await canvas.boundingBox())!;
  const message = page.getByText(/^stone-path-.*420 commits/);
  for (let x = 0.02; x < 1 && !(await message.isVisible()); x += 0.03)
    for (let y = 0.1; y < 1 && !(await message.isVisible()); y += 0.1)
      await canvas.hover({
        position: { x: box.width * x, y: box.height * y },
      });
  await expect(message).toBeVisible();
  expect(await overflow(page)).toBe(0);

  const scrollDown = () => page.evaluate(() => scrollTo(0, 400));
  await scrollDown();
  await expect(page.locator('.garden-frame')).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 844, height: 450 });
  await scrollDown();
  await expect(page.locator('canvas')).not.toBeInViewport({ ratio: 1 });
});

test('no text is cut on a narrow phone', async ({ page }) => {
  // Text in a form field that is wider than the field.
  const cut = () =>
    page.evaluate(() => {
      const pen = document.createElement('canvas').getContext('2d')!;
      return [...document.querySelectorAll('input, select')].flatMap((el) => {
        const field = el as HTMLInputElement | HTMLSelectElement;
        const style = getComputedStyle(field);
        const room =
          field.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight);
        pen.font = style.font;
        const texts =
          field instanceof HTMLSelectElement
            ? [...field.options].map((option) => option.text)
            : [field.placeholder];
        return texts.filter((text) => pen.measureText(text).width > room + 1);
      });
    });

  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ['/', '/th/', '/ja/']) {
    await page.goto(path);
    expect(await cut()).toEqual([]);
    await page.goto(`${path}?u=stone-friend`);
    await expect(page.getByRole('combobox').first()).toBeVisible();
    for (const tab of await page.getByRole('tab').all()) {
      await tab.click();
      expect(await cut()).toEqual([]);
      expect(await overflow(page)).toBe(0);
    }
  }
});

test('the saved files hold the garden on the screen', async ({ page }) => {
  const profile = await draw(page, 'stone-friend');
  await chooseAutumn(page);

  const save = async (name: string) => {
    const waiting = page.waitForEvent('download');
    await page.getByRole('button', { name }).click();
    const file = await waiting;
    return {
      name: file.suggestedFilename(),
      bytes: await readFile(await file.path()),
    };
  };

  const moving = await save('GIF, dark');
  expect(moving.name).toBe('zen-garden-stone-friend-banner-2x-dark.gif');
  const autumn = parseOptions('season=autumn');
  const expected = await gif(
    profile,
    autumn,
    'dark',
    null,
    undefined,
    BANNER,
    2,
  );
  expect(moving.bytes.equals(expected)).toBe(true);

  const box = async () => (await page.locator('.garden-frame').boundingBox())!;
  await page
    .getByRole('combobox', { name: 'Picture size' })
    .selectOption('LinkedIn cover');
  await expect
    .poll(async () => (await box()).width / (await box()).height)
    .toBeCloseTo(4, 1);
  expect(await overflow(page)).toBe(0);
  const still = await save('PNG, light');
  expect(still.name).toBe(
    'zen-garden-stone-friend-linkedin-cover-2x-light.png',
  );
  expect(still.bytes.toString('latin1', 1, 4)).toBe('PNG');
  expect(still.bytes.readUInt32BE(16)).toBe(2800);
  expect(still.bytes.readUInt32BE(20)).toBe(700);
  // Each garden pixel is 6 x 6 in the file. Read the middle of each one, and compare with the screen.
  const same = await page
    .locator('canvas')
    .evaluate(async (canvas: HTMLCanvasElement, file) => {
      const bytes = Uint8Array.from(atob(file), (c) => c.charCodeAt(0));
      const picture = await createImageBitmap(new Blob([bytes]));
      const copy = document.createElement('canvas');
      copy.width = picture.width;
      copy.height = picture.height;
      const read = copy.getContext('2d')!;
      read.drawImage(picture, 0, 0);
      const inFile = read.getImageData(0, 0, copy.width, copy.height).data;
      const onScreen = canvas
        .getContext('2d')!
        .getImageData(0, 0, canvas.width, canvas.height).data;
      for (let y = 0; y * 6 + 3 < copy.height; y++)
        for (let x = 0; x * 6 + 3 < copy.width; x++)
          for (let part = 0; part < 3; part++)
            if (
              inFile[((y * 6 + 3) * copy.width + x * 6 + 3) * 4 + part] !==
              onScreen[(y * canvas.width + x) * 4 + part]
            )
              return `different at ${x}, ${y}`;
      return 'same';
    }, still.bytes.toString('base64'));
  expect(same).toBe('same');
});

test('works with the keyboard and has no axe findings', async ({ page }) => {
  const scan = async () =>
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.goto('/');
  await scan();
  await page.getByRole('textbox', { name: 'GitHub username' }).focus();
  await page.keyboard.type('stone-friend');
  await page.keyboard.press('Enter');
  await expect(garden(page, 'stone-friend')).toBeVisible();
  await page.getByRole('tab', { name: 'Sand' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('slider', { name: 'Most stones' })).toBeVisible();
  await scan();
  await page.goto('/privacy/');
  await scan();
});
