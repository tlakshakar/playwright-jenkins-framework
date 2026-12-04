import { expect, Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

export class OrderConfirmationPage extends ClientBasePage {
  protected readonly path = ''; // not used, see open() below
  protected readonly pageName = 'Order Confirmation Page';

  private readonly thankYouMessage: Locator;
  private readonly orderIdArea: Locator;

  constructor(page: Page) {
    super(page);
    this.thankYouMessage = page.locator('.hero-primary');
    // An order id is 24 letters/numbers. We look for the block of text that contains one.
    this.orderIdArea = page.locator('.em-spacer-1').filter({ hasText: /[a-f0-9]{24}/ }).first();
  }

  public override async open(): Promise<void> {
    throw new Error('Confirmation page is shown only after placing an order.');
  }

  public async waitUntilLoaded(): Promise<void> {
    await expect(this.thankYouMessage).toContainText(/thank\s*you for the order/i);
  }

  public async getOrderId(): Promise<string> {
    const text = await this.orderIdArea.innerText();
    const match = text.match(/[a-f0-9]{24}/);
    if (!match) {
      throw new Error(`Could not find an order id in: "${text}"`);
    }
    return match[0];
  }
}
