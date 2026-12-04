import { test as base } from '@playwright/test';
import { TestConfig } from '../config/TestConfig';
import { EventHubApi } from '../api/EventHubApi';
import { EventHubLoginPage } from '../pages/eventhub/EventHubLoginPage';
import { EventHubHomePage } from '../pages/eventhub/EventHubHomePage';

const config = TestConfig.getInstance();

type EventHubFixtures = {
  eventHubApi: EventHubApi;
  eventHubLoginPage: EventHubLoginPage;
  eventHubHomePage: EventHubHomePage;
};

export const test = base.extend<EventHubFixtures>({
  eventHubApi: async ({ request }, use) => {
    await use(new EventHubApi(request, config.eventHubApiUrl));
  },
  eventHubLoginPage: async ({ page }, use) => {
    await use(new EventHubLoginPage(page));
  },
  eventHubHomePage: async ({ page }, use) => {
    await use(new EventHubHomePage(page));
  },
});

export { expect } from '@playwright/test';
