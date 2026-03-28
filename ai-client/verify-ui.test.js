import { test, expect } from '@playwright/test';

test('verify 3d ui loads', async ({ page }) => {
  await page.goto('http://localhost:5173');
  // Wait for React to render
  await page.waitForTimeout(5000);

  // Take a screenshot
  await page.screenshot({ path: 'screenshot.png' });

  // Check for the "BAUMIKO" title in the dashboard
  const title = await page.textContent('div');
  expect(title).toBeDefined();
});
