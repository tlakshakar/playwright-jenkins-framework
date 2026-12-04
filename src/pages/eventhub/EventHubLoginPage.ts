import { expect, Locator, Page } from '@playwright/test';
import { EventHubBasePage } from './EventHubBasePage';
import { Credentials, EventHubRoute, Loginable } from '../../types/models';

/**
 * Implements the SAME interface (Loginable) as the Client LoginPage,
 * but finds the fields in its own way. That is polymorphism in action.
 *
 * NOTE FOR THE TEAM: these locators were written without seeing the live EventHub screen.
 * If a test fails with "locator not found", fix the locator HERE (one place) and nowhere else.
 */
export class EventHubLoginPage extends EventHubBasePage implements Loginable {
  protected readonly path = EventHubRoute.Login;
  protected readonly pageName = 'EventHub Login Page';

  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page
      .getByLabel(/email|username/i)
      .or(page.locator('input[type="email"], input[name="email"], input[name="username"]'))
      .first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.loginButton = page.getByRole('button', { name: /sign in|log in|login/i }).first();
    this.errorMessage = page.getByRole('alert').or(page.getByText(/invalid|incorrect|wrong|failed/i)).first();
  }

  public async waitUntilLoaded(): Promise<void> {
    await this.waitForDocument();
    await expect(this.loginButton).toBeVisible();
  }

  public async login(credentials: Credentials): Promise<void> {
    await this.typeInto(this.emailInput, credentials.email, 'email field');
    await this.typeInto(this.passwordInput, credentials.password, 'password field');
    await this.clickOn(this.loginButton, 'Login button');
  }

  public async expectFormVisible(): Promise<void> {
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }

  public async expectLoginError(): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
  }

  public async expectStillOnLoginPage(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/);
  }
}
