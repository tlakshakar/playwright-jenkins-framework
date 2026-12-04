import { expect, Locator, Page } from '@playwright/test';

/** OOP: COMPOSITION. The top navigation bar shown on every logged-in Client page. */
export class HeaderComponent {
  private readonly cartButton: Locator;
  private readonly ordersButton: Locator;
  private readonly signOutButton: Locator;

  constructor(page: Page) {
    this.cartButton = page.locator('button[routerlink*="cart"].btn-custom');
    this.ordersButton = page.locator('button[routerlink*="myorders"]');
    this.signOutButton = page.getByRole('button', { name: /sign out/i });
  }

  public async waitUntilVisible(): Promise<void> {
    await expect(this.cartButton).toBeVisible();
  }

  public async clickCart(): Promise<void> {
    await this.cartButton.click();
  }

  public async clickOrders(): Promise<void> {
    await this.ordersButton.click();
  }

  public async clickSignOut(): Promise<void> {
    await this.signOutButton.click();
  }
}
