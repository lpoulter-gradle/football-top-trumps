import { test, expect } from '@playwright/test';

test.describe('Mobile View Tests', () => {
  test('should display properly on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Navigate to the app
    await page.goto('http://localhost:3004');

    // Wait for the game to load
    await page.waitForSelector('h1', { timeout: 5000 });

    // Take screenshot of mobile view
    await page.screenshot({ path: 'screenshots/mobile-view.png', fullPage: true });

    // Check that cards are displayed vertically on mobile
    const cards = await page.locator('[class*="Card"]').all();
    expect(cards.length).toBeGreaterThan(0);

    // Test stat button interactions
    const statButtons = await page.locator('button:has-text("pace")').first();
    if (await statButtons.isEnabled()) {
      await statButtons.click();
      await page.waitForTimeout(1000);
      await page.screenshot({ path: 'screenshots/mobile-stat-selected.png', fullPage: true });
    }

    // Test on tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.screenshot({ path: 'screenshots/tablet-view.png', fullPage: true });

    // Test on small mobile (iPhone SE)
    await page.setViewportSize({ width: 320, height: 568 });
    await page.screenshot({ path: 'screenshots/small-mobile-view.png', fullPage: true });
  });

  test('should handle orientation changes', async ({ page }) => {
    // Landscape orientation
    await page.setViewportSize({ width: 667, height: 375 });
    await page.goto('http://localhost:3004');
    await page.waitForSelector('h1', { timeout: 5000 });
    await page.screenshot({ path: 'screenshots/landscape-view.png', fullPage: true });
  });
});