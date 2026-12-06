# SOLID, DRY and KISS in this framework (explained simply)

Good code is like a good kitchen. Everything has a place, nothing is cooked twice, and a new cook can find things on day one. SOLID, DRY and KISS are just **rules of thumb** that keep our test code like that kitchen.

You do not need to memorise them. Read the "In simple words" line of each principle, look at where it appears in our framework, and use the checklist at the end when you write or review code.

| Principle | Short meaning |
|---|---|
| **S**ingle Responsibility | One class, one job |
| **O**pen / Closed | Add new things without editing old, working code |
| **L**iskov Substitution | A child can stand in for its parent without surprises |
| **I**nterface Segregation | Small, focused contracts, not one giant one |
| **D**ependency Inversion | Ask for what you need, do not build it yourself |
| **DRY** | Don't Repeat Yourself |
| **KISS** | Keep It Simple |

---

## S: Single Responsibility Principle

**In simple words:** every class does **one job**, so there is only **one reason** to change it. Like a restaurant: the chef cooks, the waiter serves, the cashier bills. If the chef also did the billing, every menu change would risk breaking the bill.

### Where we use it

| Class | Its ONE job | It does NOT |
|---|---|---|
| `LoginPage` | Knows the Client login screen (where the boxes are, how to log in) | Know about carts or orders |
| `CartPage` | Knows the cart screen | Log in or place orders |
| `ToastComponent` | Knows the pop-up message area | Know which page it is on |
| `HeaderComponent` | Knows the top menu bar | Check test results |
| `TestConfig` | Reads settings (URLs, logins) from `.env` | Open browsers or call APIs |
| `ClientApi` | Talks to the shop backend | Click anything in the browser |
| `OrderCleaner` | Remembers order ids and deletes them after the test | Create orders |
| `TestDataFactory` | Creates test data (wrong passwords, unknown users) | Run tests |
| Test files (`*.spec.ts`) | Describe the test steps and expected results | Contain selectors or URLs |

**Real effect:** the shop changes the login button. We edit **one line in `LoginPage.ts`**. No test file changes.

### Where we bend it
`ClientApi` has several jobs (login, products, orders). It is still small and all of them talk to the same backend, so we kept it together. If it grows past about 10 methods, split it (for example `ClientOrderApi`).

---

## O: Open / Closed Principle

**In simple words:** code should be **open for extension** (you can add) but **closed for modification** (you should not need to edit working code to add something). Like a power strip: plug in a new device without rewiring the house.

### Where we use it

- **New screen?** Create a new page class that `extends ClientBasePage`. `BasePage` and the other pages stay untouched.
  ```ts
  export class WishlistPage extends ClientBasePage { ... }   // new file only
  ```
- **New login page?** If it follows the `Loginable` contract, the existing `attemptLogin()` function works with it unchanged.
- **New backend to test?** Create a class that `extends BaseApiClient`. It gets checked `get`, `post` and `delete` for free (EventHub did exactly this with `EventHubApi`).
- **New product or route?** Add one line to the `KnownProduct` or `ClientRoute` enum.
- **Third parallel group in Jenkins?** Copy one stage block. Nothing else changes.

**Rule of thumb:** if adding a feature forces you to edit five old files, something is wrong.

---

## L: Liskov Substitution Principle

**In simple words:** wherever the code expects a **parent**, you should be able to hand it **any child** and it must still work, with no nasty surprises. If a recipe says "use any citrus fruit", a lemon and an orange should both work. A rock painted like a lemon should not be allowed.

### Where we use it
Anything that works with a `BasePage` works with `LoginPage`, `DashboardPage`, `CartPage`, `OrdersPage` and the EventHub pages. `ClientBasePage.open()` calls the parent's `open()` first and then adds one extra check, so it still keeps the parent's promise:

```ts
public override async open(): Promise<void> {
  await super.open();                       // parent behaviour is kept
  await this.header.waitUntilVisible();     // extra check only
}
```

### Where we bend it (honest note)
`CheckoutPage` and `OrderConfirmationPage` **throw an error** in `open()`, because those screens cannot be opened directly. That is the "painted rock": code expecting any `BasePage` could call `open()` and get a surprise.
We accepted this because it fails immediately with a clear message, and these two pages are only used inside one flow.
**Cleaner design for later:** split pages into "pages you can open" and "pages you reach by a flow", so only the first group has `open()`.

---

## I: Interface Segregation Principle

**In simple words:** do not force anyone to depend on things they do not use. Give **small, focused contracts**. A TV remote with 3 buttons for the TV is better than one remote that also controls the fridge and the car.

### Where we use it

- `Loginable` has only **two** methods, `open()` and `login()`. `attemptLogin()` needs nothing more, so that is all it asks for.
  ```ts
  export interface Loginable {
    open(): Promise<void>;
    login(credentials: Credentials): Promise<void>;
  }
  ```
- **Tests ask only for what they use.** A products test lists `{ dashboardPage }`. It does not get a cart, an API client or a checkout page it never touches.
- **Small components.** `ToastComponent` and `HeaderComponent` are separate. A page that only needs pop-ups does not drag along the menu bar.

---

## D: Dependency Inversion Principle

**In simple words:** a class should **ask for what it needs**, not build it itself, and it should depend on a **general idea** (an interface) rather than a specific thing. Like a lamp that works with any socket-matching plug, not one that is welded into one wall.

### Where we use it

| What | How it shows the principle |
|---|---|
| Playwright fixtures | A test writes `{ dashboardPage }`. It never writes `new DashboardPage(page)`. Playwright builds and hands it over (this is called dependency injection) |
| `attemptLogin(loginPage: Loginable, ...)` | Depends on the `Loginable` idea, not on `LoginPage` or `EventHubLoginPage` |
| `BaseApiClient` constructor | Receives the request tool and the base URL from outside, so it never decides where to connect |
| Page classes | Receive `page` in their constructor. They never open their own browser |
| Settings | Come from `TestConfig` (one place), not typed inside tests |

**Real effect:** to point the whole framework at a different environment, change `.env` or Jenkins Credentials. No code changes.

### Where we bend it
`ClientBasePage` creates its own `HeaderComponent` and `ToastComponent` inside its constructor (`new HeaderComponent(page)`). That is simple and these parts never change, so we did not inject them. If we ever needed a different header, we would pass it in.

---

## DRY: Don't Repeat Yourself

**In simple words:** write each piece of knowledge **once**. If the same thing is copied in five places, a change means five edits, and you will forget one.

### Where we use it

| Repeated thing | Written ONCE in |
|---|---|
| Open a page and wait until ready | `BasePage.open()` |
| Click and type with readable report steps | `BasePage.clickOn()` and `typeInto()` |
| Pop-up message checks | `ToastComponent` (used by every Client page) |
| Top menu navigation | `HeaderComponent` |
| URLs, emails, passwords | `TestConfig` and `.env` |
| Page routes | `ClientRoute` and `EventHubRoute` enums |
| Product names | `KnownProduct` enum |
| Logged-in browser, API login, page objects | Fixtures (`client.fixtures.ts`) |
| API request, error check, JSON parsing | `BaseApiClient.get/post/delete` |
| Wrong-password and unknown-user data | `TestDataFactory` |
| "Try to log in" steps | `attemptLogin()`, used by both apps |
| Jenkins: install, check browser, run, publish | `runSuiteGroup()` function, used by both parallel stages |
| Windows or Linux command | `runCmd()` in the Jenkinsfile |

### Where we bend it
- The fixtures file has several similar blocks (`cartPage`, `ordersPage` ...). We repeat them on purpose: each is three lines, easy to read, and a clever loop would be harder to understand.
- The two Jenkins stages repeat their small `environment` block. Again clarity wins.

**Warning:** DRY does not mean "never repeat a line". Two pieces of code that only look alike today but change for different reasons should stay separate.

---

## KISS: Keep It Simple

**In simple words:** pick the **simplest solution that works** and that a new teammate can understand. Clever code impresses nobody at 2 AM when a build is red.

### Where we use it

- **Tests read like manual test cases:** steps, then expected results. Nothing else.
  ```ts
  await dashboardPage.addProductToCart(KnownProduct.ZaraCoat);
  await dashboardPage.goToCart();
  await cartPage.expectProductInCart(KnownProduct.ZaraCoat);
  ```
- **No selectors, URLs or waits in tests.** `waitForTimeout` is not used anywhere. Playwright's auto-waiting and `expect` do the job.
- **Plain TypeScript.** No decorators, no custom test runner, no extra libraries beyond Playwright and `dotenv`.
- **Small methods with names that say what they do:** `expectProductInCart`, `removeAllItems`, `proceedToCheckout`.
- **Setup by API, test by UI.** Logging in by API is simpler and faster than clicking through the login screen in every test.
- **Each test stands alone.** No hidden order between tests, so you can run any one in isolation.
- **Pipeline:** one `Jenkinsfile`, two clearly named stages, one helper function per job.

### Where we bend it
- `DashboardPage.addProductToCart` accepts one product **or** a list (method overloading). It is a small cleverness that makes tests shorter. If your team finds it confusing, make two methods.
- The EventHub locators use fallbacks (`.or(...)`) because we could not see the real page. They are less simple than a single exact selector. Replace them with one exact locator after checking the live app.

---

## When principles disagree

| Situation | What to do |
|---|---|
| DRY makes the code harder to read | Choose **KISS**. A little repetition is cheaper than a confusing helper |
| SOLID asks for many tiny classes for a small thing | Choose **KISS**. Do not build a skyscraper for a garden shed |
| Same code in 3 or more places | Choose **DRY**. Pull it into one helper |
| One class keeps changing for different reasons | Choose **SRP**. Split it |

---

## Checklist for writing and reviewing code

Ask these questions before you push a change.

1. **S:** Does each new class do one job? Can I describe it in one sentence without "and"?
2. **O:** Did I add a new file instead of editing five old ones?
3. **L:** Can my new page be used anywhere its parent is used, without surprises?
4. **I:** Does my interface or fixture contain only what its users need?
5. **D:** Did I ask for things (constructor, fixture) instead of creating them inside? Are there any hard-coded URLs or passwords? (There must be none.)
6. **DRY:** Have I copied code from another file? Should it move to a shared helper?
7. **KISS:** Would a manual tester understand this test on first read? Is there a simpler way?
8. **Framework rules:** no selectors in `tests/`, each test independent, no fixed waits.

## Quick map: principle to file

| Want to see... | Open |
|---|---|
| SRP, KISS | Any file in `src/pages/client/` and `tests/client/01-login.spec.ts` |
| OCP, LSP | `src/core/BasePage.ts`, `src/pages/client/ClientBasePage.ts` |
| ISP, DIP | `src/types/models.ts` (`Loginable`) and `src/core/LoginFlow.ts` |
| DIP, DRY | `src/fixtures/client.fixtures.ts` |
| DRY | `src/api/BaseApiClient.ts`, `src/components/` |
| DRY in Jenkins | `Jenkinsfile` (`runSuiteGroup`, `runCmd`) |
| All the OOP concepts behind these | `docs/OOP_CONCEPTS.md` |
