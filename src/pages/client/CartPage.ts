import { expect, Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';
import { ClientRoute } from '../../types/models';

export class CartPage extends ClientBasePage {
  protected readonly path = ClientRoute.Cart;
  protected readonly pageName = 'Cart Page';

  private readonly itemRows: Locator;
  private readonly emptyMessage: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemRows = page.locator('li.items');
    this.emptyMessage = page.getByText(/No Products in Your Cart/i);
    this.checkoutButton = page.getByRole('button', { name: /checkout/i });
  }

  public async waitUntilLoaded(): Promise<void> {
    // The cart is "loaded" when we see EITHER the items OR the empty-cart message.
    await expect(this.itemRows.or(this.emptyMessage).first()).toBeVisible();
  }

  public async expectProductInCart(productName: string): Promise<void> {
    await expect(this.rowFor(productName)).toBeVisible();
  }

  public async expectProductNotInCart(productName: string): Promise<void> {
    await expect(this.rowFor(productName)).toHaveCount(0);
  }

  public async expectCartEmpty(): Promise<void> {
    await expect(this.emptyMessage).toBeVisible();
  }

  public async removeProduct(productName: string): Promise<void> {
    await this.clickOn(this.rowFor(productName).locator('button.btn-danger'), `Remove button for ${productName}`);
  }

  /** Used at the start of cart tests so every test begins with an empty cart. */
  public async removeAllItems(): Promise<void> {
    let remaining = await this.itemRows.count();
    while (remaining > 0) {
      await this.itemRows.first().locator('button.btn-danger').click();
      remaining -= 1;
      await expect(this.itemRows).toHaveCount(remaining);
    }
  }

  public async proceedToCheckout(): Promise<void> {
    await this.clickOn(this.checkoutButton, 'Checkout button');
  }

  private rowFor(productName: string): Locator {
    return this.itemRows.filter({ hasText: new RegExp(productName, 'i') });
  }
}
