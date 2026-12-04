import { test, expect } from '../../src/fixtures/client.fixtures';
import { KnownProduct } from '../../src/types/models';

// "newOrderId" is a fixture: before each test an order is created through the API,
// and it is deleted after the test. So these tests do not depend on any other test.
test.describe('Suite 4 - Client App: My Orders', () => {
  test('a new order is listed on the My Orders page', async ({ ordersPage, newOrderId }) => {
    await ordersPage.open();

    await ordersPage.expectOrderListed(newOrderId);
  });

  test('View button shows the order details', async ({ ordersPage, newOrderId }) => {
    await ordersPage.open();

    await ordersPage.viewOrder(newOrderId);

    await ordersPage.expectOrderDetailsShown(newOrderId);
  });

  test('API returns the correct product for the order', async ({ clientApi, session, newOrderId }) => {
    const details = await clientApi.getOrderDetails(session, newOrderId);

    expect(details.productName.toLowerCase()).toBe(KnownProduct.ZaraCoat.toLowerCase());
  });
});
