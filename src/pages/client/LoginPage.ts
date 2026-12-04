import { expect, Locator, Page } from '@playwright/test';
import { BasePage } from '../../core/BasePage';
import { ToastComponent } from '../../components/ToastComponent';
import { ClientRoute, Credentials, Loginable } from '../../types/models';

/**
 * OOP: INHERITANCE (extends BasePage) + INTERFACE IMPLEMENTATION (implements Loginable).
 * Locators are PRIVATE (encapsulation): tests call methods like login(), they never touch raw selectors.
 */
export class LoginPage extends BasePage implements Loginable {
  protected readonly path = ClientRoute.Login;
  protected readonly pageName = 'Client Login Page';

  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly toast: ToastComponent;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('#userEmail');
    this.passwordInput = page.locator('#userPassword');
    this.loginButton = page.locator('#login');
    this.toast = new ToastComponent(page);
  }

  public async waitUntilLoaded(): Promise<void> {
    await expect(this.loginButton).toBeVisible();
  }

  public async login(credentials: Credentials): Promise<void> {
    await this.typeInto(this.emailInput, credentials.email, 'email field');
    await this.typeInto(this.passwordInput, credentials.password, 'password field');
    await this.clickOn(this.loginButton, 'Login button');
  }

  public async submitEmptyForm(): Promise<void> {
    await this.clickOn(this.loginButton, 'Login button (form is empty)');
  }

  public async expectLoginSuccess(): Promise<void> {
    await expect(this.page).toHaveURL(/#\/dashboard/);
  }

  public async expectErrorToast(message: RegExp): Promise<void> {
    await this.toast.expectMessage(message);
  }

  public async expectRequiredFieldMessage(): Promise<void> {
    await expect(this.page.getByText(/is required/i).first()).toBeVisible();
  }

  public async expectStillOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/auth\/login/);
  }
}
