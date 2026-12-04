import { expect, Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';
import { ClientRoute } from '../../types/models';

export class DashboardPage extends ClientBasePage {
  protected readonly path = ClientRoute.Dashboard;
  protected readonly pageName = 'Dashboard (product list)';

  private readonly productCards: Locator;
  private readonly searchBox: Locator;

  constructor(page: Page) {
    super(page);
    this.productCards = page.locator('.card-body');
    this.searchBox = page.locator('#sidebar .py-2 input[name="search"]');
  }

  public async waitUntilLoaded(): Promise<void> {
    await expect(this.productCards.first()).toBeVisible();
  }

  public async getProductNames(): Promise<string[]> {
    const names = await this.productCards.locator('b').allTextContents();
    return names.map((name) => name.trim());
  }

  public async searchFor(text: string): Promise<void> {
    await this.searchBox.fill(text);
    await this.searchBox.press('Enter');
  }

  /** Waits until EVERY product shown contains the search text. */
  public async expectAllProductsMatch(text: string): Promise<void> {
    await expect
      .poll(async () => {
        const names = await this.getProductNames();
        return names.length > 0 && names.every((n) => n.toLowerCase().includes(text.toLowerCase()));
      })
      .toBe(true);
  }

  /**
   * OOP: POLYMORPHISM via METHOD OVERLOADING.
   * The same method name accepts ONE product (string) or MANY products (string[]).
   * The first two lines are the "signatures" (what callers see). The third holds the real code.
   */
  public async addProductToCart(productName: string): Promise<void>;
  public async addProductToCart(productNames: string[]): Promise<void>;
  public async addProductToCart(input: string | string[]): Promise<void> {
    const names = Array.isArray(input) ? input : [input];
    for (const name of names) {
      await this.clickOn(this.cardFor(name).getByRole('button', { name: /add to cart/i }), `Add To Cart for ${name}`);
      await this.toast.expectMessage(/added to cart/i);
    }
  }

  public async viewProductDetails(productName: string): Promise<void> {
    await this.clickOn(this.cardFor(productName).getByRole('button', { name: /view/i }), `View for ${productName}`);
  }

  public async expectOnProductDetails(productName: string): Promise<void> {
    await expect(this.page).toHaveURL(/product-details/);
    await expect(this.page.locator('h2')).toContainText(new RegExp(productName, 'i'));
  }

  // PRIVATE helper: finds the card of one product by its name.
  private cardFor(productName: string): Locator {
    return this.productCards.filter({ hasText: new RegExp(productName, 'i') });
  }
}
