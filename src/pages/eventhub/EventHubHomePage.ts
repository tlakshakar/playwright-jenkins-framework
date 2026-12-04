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
    await expect(this.page.getByText(displayName).first()).toBeVisible();
  }
}
