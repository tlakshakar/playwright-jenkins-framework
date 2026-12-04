import { BasePage } from '../../core/BasePage';

/**
 * OOP: INHERITANCE. A second family of pages (EventHub app) built on the same BasePage.
 * This shows the parent class is reusable across different applications.
 */
export abstract class EventHubBasePage extends BasePage {
  /** Single-page apps render after the HTML loads, so we wait for the document first. */
  protected async waitForDocument(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }
}
