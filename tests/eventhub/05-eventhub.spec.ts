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

  test('valid user can log in', async ({ eventHubLoginPage, eventHubHomePage }) => {
    await attemptLogin(eventHubLoginPage, config.eventHubCredentials);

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
