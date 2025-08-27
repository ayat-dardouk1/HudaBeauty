import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'https://hudabeauty.com';
const EMAIL = process.env.EMAIL || 'example@email.com';
const PASSWORD = process.env.PASSWORD || 'examplePassword123!';

// Helper: safely dismiss any modal/overlay close control if present
async function dismissCloseIfPresent(page: import('@playwright/test').Page, browserName: string): Promise<void> {
  // Try common close controls
  const commonCandidates = [
    page.getByRole('button', { name: /close/i }),
    page.getByLabel(/close/i),
    page.locator('[aria-label="Close" i]'),
    page.locator('[data-testid*="close" i]'),
    page.locator('button.close, .modal__close, .close-button')
  ];

  // Firefox can expose different accessible names/attributes for the same control
  const firefoxCandidates = browserName === 'firefox' ? [
    page.locator('button[title="Close" i]'),
    page.locator('[aria-label*="close" i]'),
    page.locator('button:has(svg[aria-label*="close" i])'),
    page.locator('button:has([data-icon="xmark"])'),
  ] : [];

  const candidates = [...firefoxCandidates, ...commonCandidates];

  for (const locator of candidates) {
    const candidate = locator.first();
    const visible = await candidate.isVisible({ timeout: 1500 }).catch(() => false);
    if (visible) {
      await candidate.click({ timeout: 5000 });
      return;
    }
  }
  // Fallback: try Escape once
  await page.keyboard.press('Escape');
}

test('test', async ({ page, browserName }) => {
  await page.goto(BASE_URL + '/');
  await page.getByRole('button', { name: 'STAY ON SITE' }).click();
  await page.goto(BASE_URL + '/default/login');
  await page.getByRole('dialog', { name: 'Change Country Change' }).getByLabel('Close').click();
  await page.getByRole('textbox', { name: 'Email *' }).click();
  await page.getByRole('textbox', { name: 'Email *' }).fill(EMAIL);
  await page.getByRole('textbox', { name: 'Password *' }).click();
  await page.getByRole('textbox', { name: 'Password *' }).fill(PASSWORD);
  await page.locator('#togglePassword').click();
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('dialog', { name: 'Change Country Change' }).getByLabel('Close').click();
  await page.getByRole('link', { name: 'Huda Beauty Home' }).click();
  await page.getByRole('button', { name: 'STAY ON SITE' }).click();
  await page.getByRole('button', { name: 'Accept All Cookies' }).click();
  await page.getByRole('button', { name: 'New' }).click();
  await page.getByRole('button', { name: 'STAY ON SITE' }).click();
  await page.getByRole('link', { name: 'Mini Perfect Blurred' }).first().click();
  
  // Navigate and use robust close instead of brittle direct click
  await page.goto(BASE_URL + '/default/new');
  await dismissCloseIfPresent(page, browserName);

  // Continue with your next steps here...
});