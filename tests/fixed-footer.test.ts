import { test, expect } from '@playwright/test';

test.describe('Fixed Footer Tests', () => {
  test('should display Next Round button as fixed footer', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Navigate to the app
    await page.goto('http://localhost:3004');

    // Wait for the game to load
    await page.waitForSelector('h1', { timeout: 5000 });

    // Make a selection if it's player's turn
    const statButton = await page.locator('button:has-text("shooting")').first();
    if (await statButton.isEnabled()) {
      await statButton.click();
      await page.waitForTimeout(1000);

      // Check for fixed footer with Next Round button
      const nextRoundFooter = await page.locator('.fixed.bottom-0');
      expect(await nextRoundFooter.isVisible()).toBeTruthy();

      // Take screenshot showing fixed footer
      await page.screenshot({ path: 'screenshots/mobile-fixed-footer.png', fullPage: true });

      // Check that the button stays at bottom when scrolling
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);

      const footerBox = await nextRoundFooter.boundingBox();
      const viewportSize = page.viewportSize();

      if (footerBox && viewportSize) {
        // Footer should be at the bottom of viewport
        expect(footerBox.y + footerBox.height).toBeCloseTo(viewportSize.height, 0);
      }

      // Click Next Round button
      const nextRoundButton = await page.locator('button:has-text("Next Round")');
      await nextRoundButton.click();
      await page.waitForTimeout(500);

      // Footer should disappear after clicking
      expect(await nextRoundFooter.isVisible()).toBeFalsy();
    }
  });

  test('should have proper z-index and styling', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('http://localhost:3004');
    await page.waitForSelector('h1', { timeout: 5000 });

    // Make a selection to trigger round end
    const statButton = await page.locator('button').filter({ hasText: /pace|shooting|passing/ }).first();
    if (await statButton.isEnabled()) {
      await statButton.click();
      await page.waitForTimeout(1000);

      const footer = await page.locator('.fixed.bottom-0');

      // Check for shadow and backdrop blur classes
      const classes = await footer.getAttribute('class');
      expect(classes).toContain('shadow-2xl');
      expect(classes).toContain('backdrop-blur-sm');
      expect(classes).toContain('z-50');
    }
  });
});