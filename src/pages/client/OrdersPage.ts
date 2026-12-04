import { expect, Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';
import { ClientRoute } from '../../types/models';

export class OrdersPage extends ClientBasePage {
  protected readonly path = ClientRoute.Orders;
  protected readonly pageName = 'My Orders Page';

  private readonly orderRows: Locator;

  constructor(page: Page) {
    super(page);
    this.orderRows = page.locator('tbody tr');
  }

  public async waitUntilLoaded(): Promise<void> {
    await expect(this.page.getByText(/your orders/i).first()).toBeVisible();
  }

  public async expectOrderListed(orderId: string): Promise<void> {
    await expect(this.rowFor(orderId)).toBeVisible();
  }

  public async viewOrder(orderId: string): Promise<void> {
    await this.clickOn(this.rowFor(orderId).getByRole('button', { name: /view/i }), `View button for order ${orderId}`);
  }

  public async expectOrderDetailsShown(orderId: string): Promise<void> {
    await expect(this.page).toHaveURL(/order-details/);
    await expect(this.page.getByText(orderId).first()).toBeVisible();
  }

  private rowFor(orderId: string): Locator {
    return this.orderRows.filter({ hasText: orderId });
  }
}
