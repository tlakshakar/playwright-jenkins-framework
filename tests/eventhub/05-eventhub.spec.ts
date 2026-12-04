import { test, expect } from '../../src/fixtures/eventhub.fixtures';
import { TestConfig } from '../../src/config/TestConfig';
import { TestDataFactory } from '../../src/data/TestDataFactory';
import { attemptLogin } from '../../src/core/LoginFlow';

const config = TestConfig.getInstance();

test.describe('Suite 5 - EventHub: Login and API', () => {
  test('login page shows the sign-in form', async ({ eventHubLoginPage }) => {
    await eventHubLoginPage.open();

    await eventHubLoginPage.expectFormVisible();
  });

  /**
   * Step by step:
   *    Call:         the test passes the login page object and the credentials to attemptLogin().
   *    Interface:    attemptLogin() accepts anything that follows the Loginable contract, so it never knows it is dealing with EventHub. It calls open() on the page object.
   *    Inheritance:  EventHubLoginPage has no open() of its own. The inherited code in BasePage runs.
   *    Navigation:   BasePage.open() goes to /login. The full address comes from the eventhub-app project's base URL in the config.
   *    Waiting:      BasePage then calls waitUntilLoaded(), which each child page writes for itself. EventHub's version waits for the document and for the Login button to appear.
   *    Check:        that wait is the "form visible" check. It stops the test from typing into a page that has not rendered yet.
   *    Login call:   attemptLogin() calls login(credentials) on the page object.
   *    Email:        the page types into the email box, using the shared typeInto() helper from BasePage.
   *    Password:     the same for the password box.
   *    Submit:       it clicks the Login button.
   *    Verify call:  the test calls expectLoggedIn('Tony Stark') on the home page object.
   *    Checks:       the home page confirms the address no longer contains /login, and that the name "Tony Stark" appears on screen. If either fails, the test fails with a screenshot and trace
   */
  test('valid user can log in', async ({ eventHubLoginPage, eventHubHomePage }) => {
    await attemptLogin(eventHubLoginPage, config.eventHubCredentials); // The email and password come from TestConfig

    await eventHubHomePage.expectLoggedIn(config.eventHubDisplayName);
  });

  test('wrong password does not log the user in', async ({ eventHubLoginPage }) => {
    const wrongCredentials = TestDataFactory.withWrongPassword(config.eventHubCredentials);

    await attemptLogin(eventHubLoginPage, wrongCredentials);

    await eventHubLoginPage.expectLoginError();
    await eventHubLoginPage.expectStillOnLoginPage();
  });

  test('API login returns a token', async ({ eventHubApi }) => {
    const token = await eventHubApi.login(config.eventHubCredentials);

    expect(token.length).toBeGreaterThan(10);
  });

  test('API returns the list of events', async ({ eventHubApi }) => {
    const token = await eventHubApi.login(config.eventHubCredentials);

    const events = await eventHubApi.getEvents(token);

    expect(events).toBeTruthy();
  });
});
