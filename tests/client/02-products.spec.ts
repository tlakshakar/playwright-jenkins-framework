import { test, expect } from '../../src/fixtures/client.fixtures';
import { KnownProduct } from '../../src/types/models';

test.describe('Suite 2 - Client App: Products', () => {
  // Runs before every test in this file: open the dashboard (already logged in).
  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.open();
  });

  test('dashboard lists products', async ({ dashboardPage }) => {
    const names = await dashboardPage.getProductNames();

    expect(names.length).toBeGreaterThan(0);
    expect(names.map((n) => n.toLowerCase())).toContain(KnownProduct.ZaraCoat.toLowerCase());
  });

  test('searching narrows the product list', async ({ dashboardPage }) => {
    await dashboardPage.searchFor('iphone');

    await dashboardPage.expectAllProductsMatch('iphone');
  });

  test('View button opens the product details page', async ({ dashboardPage }) => {
    await dashboardPage.viewProductDetails(KnownProduct.AdidasOriginal);

    await dashboardPage.expectOnProductDetails(KnownProduct.AdidasOriginal);
  });
});
