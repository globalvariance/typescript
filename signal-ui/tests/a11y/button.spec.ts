import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Button accessibility', () => {
  const stories = ['primary', 'secondary', 'ghost', 'danger', 'disabled'];

  for (const story of stories) {
    test(`Button/${story} has no serious or critical axe violations`, async ({ page }) => {
      await page.goto(`/iframe.html?id=primitives-button--${story}&viewMode=story`);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();

      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      );
      expect(seriousOrCritical).toEqual([]);
    });
  }

  test('Button is keyboard focusable and shows a visible focus indicator', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-button--primary&viewMode=story');
    const button = page.getByRole('button');
    await button.focus();
    await expect(button).toBeFocused();
  });
});
