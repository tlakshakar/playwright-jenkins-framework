import { expect, Page } from '@playwright/test';
import { EventHubBasePage } from './EventHubBasePage';
import { EventHubRoute } from '../../types/models';

export class EventHubHomePage extends EventHubBasePage {
  protected readonly path = EventHubRoute.Home;
  protected readonly pageName = 'EventHub Home Page';

  constructor(page: Page) {
    super(page);
  }

  public async waitUntilLoaded(): Promise<void> {
    await this.waitForDocument();
  }

  public async expectLoggedIn(displayName: string): Promise<void> {
    await expect(this.page).not.toHaveURL(/\/login/);
    const userText = await this.page.getByTestId("user-email-display").first().textContent();
    await expect(this.page.getByTestId("user-email-display").first()).toBeVisible();
    console.log("Logged-In at Eventhub using",userText);
  }
}
