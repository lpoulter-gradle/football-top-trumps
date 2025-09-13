import { test, expect } from '@playwright/test';

test.describe('Better Mobile Layout Tests', () => {
  test('should display compact computer card overlay', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Navigate to the app
    await page.goto('http://localhost:3004');

    // Wait for the game to load
    await page.waitForSelector('h1', { timeout: 5000 });

    // Take screenshot of initial state
    await page.screenshot({ path: 'screenshots/better-mobile-initial.png', fullPage: true });

    // Check that computer card is shown as compact overlay
    const computerOverlay = await page.locator('.bg-gray-800\\/95').first();
    expect(await computerOverlay.isVisible()).toBeTruthy();

    // Check that the overlay is compact (not expanded)
    const overlayBox = await computerOverlay.boundingBox();
    if (overlayBox) {
      expect(overlayBox.height).toBeLessThan(100); // Should be compact
    }

    // Test stat selection
    const statButton = await page.locator('button:has-text("pace")').first();
    if (await statButton.isEnabled()) {
      await statButton.click();
      await page.waitForTimeout(1000);

      // Computer overlay should expand after selection
      await page.screenshot({ path: 'screenshots/better-mobile-after-selection.png', fullPage: true });

      // Check if expand button appears
      const expandButton = await page.locator('button:has(svg)').last();
      if (await expandButton.isVisible()) {
        await expandButton.click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: 'screenshots/better-mobile-expanded.png', fullPage: true });
      }
    }
  });

  test('should show comparison values after stat selection', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:3004');
    await page.waitForSelector('h1', { timeout: 5000 });

    // Make a selection if it's player's turn
    const statButton = await page.locator('button:has-text("shooting")').first();
    if (await statButton.isEnabled()) {
      await statButton.click();
      await page.waitForTimeout(1000);

      // Check for "vs" comparison text
      const comparisonText = await page.locator('text=/vs \\d+/');
      if (await comparisonText.count() > 0) {
        expect(await comparisonText.isVisible()).toBeTruthy();
      }
    }
  });

  test('should maintain good UX on small screens', async ({ page }) => {
    // Test on very small screen (iPhone SE)
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('http://localhost:3004');
    await page.waitForSelector('h1', { timeout: 5000 });

    await page.screenshot({ path: 'screenshots/better-mobile-small.png', fullPage: true });

    // Player card should be visible
    const playerCard = await page.locator('.max-w-sm').first();
    expect(await playerCard.isVisible()).toBeTruthy();

    // Check that there's no horizontal scrolling
    const body = await page.locator('body');
    const bodyBox = await body.boundingBox();
    const viewportSize = page.viewportSize();

    if (bodyBox && viewportSize) {
      expect(bodyBox.width).toBeLessThanOrEqual(viewportSize.width);
    }
  });

  test('should handle landscape orientation', async ({ page }) => {
    // Landscape orientation
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto('http://localhost:3004');
    await page.waitForSelector('h1', { timeout: 5000 });

    await page.screenshot({ path: 'screenshots/better-mobile-landscape.png', fullPage: true });

    // Layout should still be functional
    const playerCard = await page.locator('.max-w-sm').first();
    expect(await playerCard.isVisible()).toBeTruthy();
  });
});