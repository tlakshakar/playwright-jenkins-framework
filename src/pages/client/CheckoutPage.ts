import { expect, Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

export class CheckoutPage extends ClientBasePage {
  protected readonly path = ''; // not used, see open() below
  protected readonly pageName = 'Checkout (payment) Page';

  private readonly countryInput: Locator;
  private readonly countryOptions: Locator;
  private readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.countryInput = page.locator('input[placeholder*="Country"]');
    this.countryOptions = page.locator('.ta-results button');
    this.placeOrderButton = page.locator('.action__submit');
  }

  /**
   * OVERRIDING (full replacement): this page has no direct URL we can visit.
   * It is only reachable from the cart, so we stop anyone calling open() by mistake.
   */
  public override async open(): Promise<void> {
    throw new Error('Checkout page cannot be opened directly. Use CartPage.proceedToCheckout().');
  }

  public async waitUntilLoaded(): Promise<void> {
    await expect(this.countryInput).toBeVisible();
  }

  public async selectCountry(countryName: string): Promise<void> {
    await this.countryInput.pressSequentially(countryName.slice(0, 3), { delay: 100 });
    const exactMatch = new RegExp(`^\\s*${countryName}\\s*$`, 'i');
    await this.clickOn(this.countryOptions.filter({ hasText: exactMatch }), `country "${countryName}"`);
  }

  public async placeOrder(): Promise<void> {
    await this.clickOn(this.placeOrderButton, 'Place Order button');
  }
}
