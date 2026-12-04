import { expect, Locator, Page } from '@playwright/test';

/**
 * OOP: COMPOSITION ("has-a" relationship).
 * A small reusable piece of screen (the pop-up message) written once and USED INSIDE many pages.
 * LoginPage HAS a ToastComponent. DashboardPage HAS a ToastComponent. No copy-paste.
 */
export class ToastComponent {
  private readonly container: Locator;

  constructor(page: Page) {
    this.container = page.locator('#toast-container');
  }

  public async expectMessage(message: RegExp): Promise<void> {
    await expect(this.container).toContainText(message);
  }
}
