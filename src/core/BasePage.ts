import { Locator, Page, test } from '@playwright/test';

/**
 * OOP: ABSTRACTION + INHERITANCE (parent class) + ENCAPSULATION.
 *
 * "abstract" means: you can NOT create a BasePage directly (new BasePage() is an error).
 * It is only a template. Every real page (LoginPage, CartPage ...) must "extend" it
 * and provide the parts marked "abstract".
 *
 * Why this helps the team: the common code (open a page, click, type) is written ONCE here.
 */
export abstract class BasePage {
  // PROTECTED: this class and its children can use it, but tests cannot.
  protected readonly page: Page;

  // ABSTRACT PROPERTIES: each child page MUST say what its own URL path and name are.
  protected abstract readonly path: string;
  protected abstract readonly pageName: string;

  constructor(page: Page) {
    this.page = page;
  }

  /** Go to this page's URL and wait until it is ready. Children may OVERRIDE this. */
  public async open(): Promise<void> {
    await test.step(`Open ${this.pageName}`, async () => {
      await this.page.goto(this.path);
      await this.waitUntilLoaded();
    });
  }

  /** ABSTRACT METHOD: no code here. Each page decides what "loaded" means for itself (POLYMORPHISM). */
  public abstract waitUntilLoaded(): Promise<void>;

  public get currentUrl(): string {
    return this.page.url();
  }

  // Small helpers shared by all pages. "test.step" makes the HTML report easy to read.
  protected async clickOn(locator: Locator, description: string): Promise<void> {
    await test.step(`Click ${description}`, async () => {
      await locator.click();
    });
  }

  protected async typeInto(locator: Locator, text: string, description: string): Promise<void> {
    await test.step(`Type into ${description}`, async () => {
      await locator.fill(text);
    });
  }
}
