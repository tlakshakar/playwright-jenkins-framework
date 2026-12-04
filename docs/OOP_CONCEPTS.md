# OOP concepts in this framework (TypeScript)

Every concept below is used in real framework code, with comments marked in the source files.

| # | Concept | In plain words | Where to see it |
|---|---|---|---|
| 1 | **Class and Object** | A class is a blueprint, an object is one thing built from it | `LoginPage` is a class. `new LoginPage(page)` in `client.fixtures.ts` makes an object |
| 2 | **Encapsulation** | Hide the inner details, expose only safe methods | `private` locators in every page. Tests call `login()`, never touch selectors |
| 3 | **Access modifiers** | `public`, `private`, `protected` control who can use something | `BasePage` (`protected page`), `BaseApiClient` (`private assertOk`) |
| 4 | **Abstraction** | Define WHAT must exist, leave HOW to children | `abstract class BasePage` with abstract `waitUntilLoaded()`, `path`, `pageName` |
| 5 | **Inheritance** | Child class reuses the parent's code | `BasePage -> ClientBasePage -> CartPage`; `BaseApiClient -> ClientApi` |
| 6 | **Polymorphism: overriding** | Child changes a parent method | `ClientBasePage.open()` extends it; `CheckoutPage.open()` replaces it |
| 7 | **Polymorphism: overloading** | Same method name, different inputs | `DashboardPage.addProductToCart(string)` and `(string[])` |
| 8 | **Polymorphism: interface** | One function works with many types | `attemptLogin(Loginable, ...)` accepts both login pages |
| 9 | **Interface** | A contract describing the shape of an object | `Loginable`, `Credentials`, `ApiSession` in `types/models.ts` |
| 10 | **Composition ("has-a")** | Build big things from small parts | `ClientBasePage` HAS a `HeaderComponent` and a `ToastComponent` |
| 11 | **Constructor and `super`** | Set up an object, call the parent's setup | Every page constructor |
| 12 | **Static members** | Belong to the class, no object needed | `TestDataFactory.withWrongPassword()`, `TestConfig.getInstance()` |
| 13 | **Singleton** | Only one object may exist | `TestConfig` (private constructor + static `getInstance`) |
| 14 | **Getters and setters** | Property-like access with logic | `TestConfig.clientCredentials` (getter), `ClientApi.country` (getter + setter with validation) |
| 15 | **Readonly** | Set once, never changed | `TestConfig.clientBaseUrl` |
| 16 | **Generics** | A type placeholder, one method works for many types | `BaseApiClient.get<T>()` |
| 17 | **Enums** | Named constants, no magic strings | `ClientRoute`, `KnownProduct` |
| 18 | **Parameter properties** | Declare and assign a field in the constructor | `BaseApiClient` constructor |
| 19 | **Dependency injection** | Objects are handed in, not created inside | Playwright fixtures: tests ask for `dashboardPage` by name |

## Short code picture

```ts
// Abstraction + Inheritance
abstract class BasePage {
  protected abstract readonly path: string;     // children MUST define
  abstract waitUntilLoaded(): Promise<void>;    // children MUST implement
  async open() { await this.page.goto(this.path); await this.waitUntilLoaded(); }
}
class CartPage extends ClientBasePage { /* uses open() from the parents */ }

// Overriding
class ClientBasePage extends BasePage {
  override async open() { await super.open(); await this.header.waitUntilVisible(); }
}

// Overloading
async addProductToCart(name: string): Promise<void>;
async addProductToCart(names: string[]): Promise<void>;

// Interface polymorphism
async function attemptLogin(page: Loginable, c: Credentials) { await page.open(); await page.login(c); }

// Singleton
const config = TestConfig.getInstance();   // new TestConfig() is not allowed
```

## JavaScript/TypeScript notes

- TypeScript `private` is checked at compile time. JavaScript's own `#field` is private at runtime. Either works. This framework uses `private` because it is easier to read for newcomers.
- JavaScript has **no multiple inheritance**. Use composition (`HeaderComponent`) or interfaces instead. A class can `implements` many interfaces.
- True method overloading does not exist at runtime in JavaScript. TypeScript fakes it with overload signatures plus one implementation (see `addProductToCart`).
