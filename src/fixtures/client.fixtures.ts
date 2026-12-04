import { test as base, Page } from '@playwright/test';
import { TestConfig } from '../config/TestConfig';
import { ClientApi } from '../api/ClientApi';
import { OrderCleaner } from '../api/OrderCleaner';
import { LoginPage } from '../pages/client/LoginPage';
import { DashboardPage } from '../pages/client/DashboardPage';
import { CartPage } from '../pages/client/CartPage';
import { CheckoutPage } from '../pages/client/CheckoutPage';
import { OrderConfirmationPage } from '../pages/client/OrderConfirmationPage';
import { OrdersPage } from '../pages/client/OrdersPage';
import { ApiSession, KnownProduct } from '../types/models';

const config = TestConfig.getInstance();

type ClientFixtures = {
  clientApi: ClientApi;
  session: ApiSession;
  orderCleaner: OrderCleaner;
  newOrderId: string;
  loggedInPage: Page;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  confirmationPage: OrderConfirmationPage;
  ordersPage: OrdersPage;
};

/**
 * WHAT IS A FIXTURE? A fixture is something a test can ask for by name.
 * Playwright builds it fresh for EACH test and cleans it up afterwards.
 * That is what keeps tests ISOLATED: no test ever shares a browser, login or data with another test.
 *
 * OOP: DEPENDENCY INJECTION. Tests never write "new DashboardPage(page)".
 * They just list "dashboardPage" and Playwright hands it over, already built.
 */
export const test = base.extend<ClientFixtures>({
  // --- API helpers ---
  clientApi: async ({ request }, use) => {
    await use(new ClientApi(request, config.clientApiUrl));
  },

  // Logs in through the API (fast) and gives the test a token.
  session: async ({ clientApi }, use) => {
    await use(await clientApi.login(config.clientCredentials));
  },

  // Anything a test registers here is deleted after the test finishes.
  orderCleaner: async ({ clientApi, session }, use) => {
    const cleaner = new OrderCleaner();
    await use(cleaner);
    await cleaner.deleteAll(clientApi, session);
  },

  // A brand-new order created for THIS test only, and removed afterwards.
  newOrderId: async ({ clientApi, session, orderCleaner }, use) => {
    const productId = await clientApi.findProductId(session, KnownProduct.ZaraCoat);
    const orderId = await clientApi.createOrder(session, productId);
    orderCleaner.track(orderId);
    await use(orderId);
  },

  // A browser page that is ALREADY logged in (the login token is stored before the app starts).
  loggedInPage: async ({ page, session }, use) => {
    await page.addInitScript((token: string) => {
      window.localStorage.setItem('token', token);
    }, session.token);
    await use(page);
  },

  // --- Page objects ---
  // The login page uses the plain (logged-out) page.
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  // All pages below use the logged-in page.
  dashboardPage: async ({ loggedInPage }, use) => {
    await use(new DashboardPage(loggedInPage));
  },
  cartPage: async ({ loggedInPage }, use) => {
    await use(new CartPage(loggedInPage));
  },
  checkoutPage: async ({ loggedInPage }, use) => {
    await use(new CheckoutPage(loggedInPage));
  },
  confirmationPage: async ({ loggedInPage }, use) => {
    await use(new OrderConfirmationPage(loggedInPage));
  },
  ordersPage: async ({ loggedInPage }, use) => {
    await use(new OrdersPage(loggedInPage));
  },
});

export { expect } from '@playwright/test';
