import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('DataTable accessibility', () => {
  test('Default story has no serious or critical axe violations', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-datatable--default&viewMode=story');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();

    const seriousOrCritical = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(seriousOrCritical).toEqual([]);
  });

  test('sortable column headers are announced via aria-sort', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-datatable--default&viewMode=story');
    const amountHeader = page.getByRole('columnheader', { name: /Amount/ });
    await expect(amountHeader).toHaveAttribute('aria-sort', 'none');
  });

  test('table has an accessible caption', async ({ page }) => {
    await page.goto('/iframe.html?id=primitives-datatable--default&viewMode=story');
    await expect(page.getByText('Recent invoices')).toBeVisible();
  });
});
