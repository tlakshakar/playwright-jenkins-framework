import { test, expect } from '../../src/fixtures/client.fixtures';
import { TestConfig } from '../../src/config/TestConfig';
import { TestDataFactory } from '../../src/data/TestDataFactory';
import { attemptLogin } from '../../src/core/LoginFlow';

const config = TestConfig.getInstance();

test.describe('Suite 1 - Client App: Login', () => {
  test('valid user can log in and reach the dashboard', async ({ loginPage }) => {
    await attemptLogin(loginPage, config.clientCredentials);

    await loginPage.expectLoginSuccess();
  });

  test('wrong password shows an error message', async ({ loginPage }) => {
    const wrongCredentials = TestDataFactory.withWrongPassword(config.clientCredentials);

    await attemptLogin(loginPage, wrongCredentials);

    await loginPage.expectErrorToast(/incorrect email or password/i);
    await loginPage.expectStillOnLoginPage();
  });

  test('empty form shows "required" messages', async ({ loginPage }) => {
    await loginPage.open();

    await loginPage.submitEmptyForm();

    await loginPage.expectRequiredFieldMessage();
    await loginPage.expectStillOnLoginPage();
  });

  test('user who is not registered cannot log in', async ({ loginPage }) => {
    await attemptLogin(loginPage, TestDataFactory.unknownUser());

    await loginPage.expectErrorToast(/incorrect email or password/i);
  });

  test('signing out returns the user to the login page', async ({ dashboardPage, loginPage }) => {
    // dashboardPage is already logged in (see fixtures), so we can go straight to it.
    await dashboardPage.open();

    await dashboardPage.signOut();

    await loginPage.waitUntilLoaded();
    expect(loginPage.currentUrl).toContain('auth/login');
  });
});
