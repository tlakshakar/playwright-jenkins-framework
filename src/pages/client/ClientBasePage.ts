import { Page } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { HeaderComponent } from '../../components/HeaderComponent';
import { ToastComponent } from '../../components/ToastComponent';

/**
 * OOP: INHERITANCE (multi-level) + METHOD OVERRIDING + COMPOSITION.
 *
 * BasePage  ->  ClientBasePage  ->  DashboardPage / CartPage / OrdersPage ...
 *
 * Everything shared by logged-in Client pages (header bar, toast messages) lives here.
 */
export abstract class ClientBasePage extends BasePage {
  protected readonly header: HeaderComponent;
  protected readonly toast: ToastComponent;

  constructor(page: Page) {
    super(page); // "super" calls the parent constructor
    this.header = new HeaderComponent(page);
    this.toast = new ToastComponent(page);
  }

  /** OVERRIDING: same method name as the parent, extra behaviour added. */
  public override async open(): Promise<void> {
    await super.open(); // run the parent version first
    await this.header.waitUntilVisible(); // then do our own extra check
  }

  public async goToCart(): Promise<void> {
    await this.header.clickCart();
  }

  public async goToOrders(): Promise<void> {
    await this.header.clickOrders();
  }

  public async signOut(): Promise<void> {
    await this.header.clickSignOut();
  }

  public async expectToast(message: RegExp): Promise<void> {
    await this.toast.expectMessage(message);
  }
}
