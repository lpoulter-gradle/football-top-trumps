import { test, expect } from '@playwright/test';

test.describe('Mobile UX Tests', () => {
  test('should display tabbed interface on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Navigate to the app
    await page.goto('http://localhost:3004');

    // Wait for the game to load
    await page.waitForSelector('h1', { timeout: 5000 });

    // Take screenshot of new mobile view
    await page.screenshot({ path: 'screenshots/new-mobile-view.png', fullPage: true });

    // Check for tab buttons
    const playerTab = await page.locator('button:has-text("Your Card")');
    const computerTab = await page.locator('button:has-text("Computer")');

    expect(await playerTab.isVisible()).toBeTruthy();
    expect(await computerTab.isVisible()).toBeTruthy();

    // Click on computer tab
    await computerTab.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'screenshots/mobile-computer-tab.png', fullPage: true });

    // Click back to player tab
    await playerTab.click();
    await page.waitForTimeout(500);

    // Test stat selection if it's player's turn
    const statButton = await page.locator('button:has-text("pace")').first();
    if (await statButton.isEnabled()) {
      await statButton.click();
      await page.waitForTimeout(1000);

      // Should automatically switch to computer tab after selection
      await page.screenshot({ path: 'screenshots/mobile-after-selection.png', fullPage: true });
    }
  });

  test('should handle different mobile sizes', async ({ page }) => {
    const devices = [
      { name: 'iPhone SE', width: 375, height: 667 },
      { name: 'iPhone 12 Pro', width: 390, height: 844 },
      { name: 'Pixel 5', width: 393, height: 851 },
      { name: 'Samsung Galaxy S8+', width: 360, height: 740 }
    ];

    for (const device of devices) {
      await page.setViewportSize({ width: device.width, height: device.height });
      await page.goto('http://localhost:3004');
      await page.waitForSelector('h1', { timeout: 5000 });
      await page.screenshot({
        path: `screenshots/mobile-${device.name.replace(/\s+/g, '-').toLowerCase()}.png`,
        fullPage: true
      });
    }
  });

  test('should maintain proper spacing and readability', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:3004');
    await page.waitForSelector('h1', { timeout: 5000 });

    // Check that the header is compact
    const header = await page.locator('.bg-gray-900\\/90').first();
    const headerBox = await header.boundingBox();
    expect(headerBox?.height).toBeLessThan(80); // Header should be compact

    // Check that tabs are visible and clickable
    const tabs = await page.locator('[class*="border-b border-gray-600"] button');
    const tabCount = await tabs.count();
    expect(tabCount).toBe(2); // Should have 2 tabs

    // Check that card fits in viewport without horizontal scroll
    const body = await page.locator('body');
    const bodyBox = await body.boundingBox();
    const viewportSize = page.viewportSize();

    if (bodyBox && viewportSize) {
      expect(bodyBox.width).toBeLessThanOrEqual(viewportSize.width);
    }
  });
});