import { test } from '../../src/fixtures/client.fixtures';
import { KnownProduct } from '../../src/types/models';

test.describe('Suite 3 - Client App: Cart and Checkout', () => {
  // The cart belongs to the user account and is stored on the server.
  // So every test starts by emptying it. That keeps each test independent of the others.
  test.beforeEach(async ({ cartPage }) => {
    await cartPage.open();
    await cartPage.removeAllItems();
  });

  test('added product appears in the cart', async ({ dashboardPage, cartPage }) => {
    await dashboardPage.open();
    await dashboardPage.addProductToCart(KnownProduct.ZaraCoat);

    await dashboardPage.goToCart();

    await cartPage.waitUntilLoaded();
    await cartPage.expectProductInCart(KnownProduct.ZaraCoat);
  });

  test('two products can be added to the cart', async ({ dashboardPage, cartPage }) => {
    await dashboardPage.open();
    await dashboardPage.addProductToCart([KnownProduct.ZaraCoat, KnownProduct.Iphone]);

    await dashboardPage.goToCart();

    await cartPage.waitUntilLoaded();
    await cartPage.expectProductInCart(KnownProduct.ZaraCoat);
    await cartPage.expectProductInCart(KnownProduct.Iphone);
  });

  test('removed product disappears from the cart', async ({ dashboardPage, cartPage }) => {
    await dashboardPage.open();
    await dashboardPage.addProductToCart(KnownProduct.AdidasOriginal);
    await dashboardPage.goToCart();
    await cartPage.waitUntilLoaded();

    await cartPage.removeProduct(KnownProduct.AdidasOriginal);

    await cartPage.expectProductNotInCart(KnownProduct.AdidasOriginal);
    await cartPage.expectCartEmpty();
  });

  test('customer can place an order', async ({
    dashboardPage,
    cartPage,
    checkoutPage,
    confirmationPage,
    orderCleaner,
  }) => {
    await dashboardPage.open();
    await dashboardPage.addProductToCart(KnownProduct.ZaraCoat);
    await dashboardPage.goToCart();
    await cartPage.waitUntilLoaded();
    await cartPage.proceedToCheckout();

    await checkoutPage.waitUntilLoaded();
    await checkoutPage.selectCountry('India');
    await checkoutPage.placeOrder();

    await confirmationPage.waitUntilLoaded();
    // Register the new order so it is deleted when the test ends.
    orderCleaner.track(await confirmationPage.getOrderId());
  });
});
