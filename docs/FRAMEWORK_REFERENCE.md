# Framework reference (for technical readers)

A beginner-friendly framework. You do **not** need to know Playwright to maintain it.

Applications under test
- **Client app** – https://rahulshettyacademy.com/client/#/auth/login (UI + its REST API)
- **EventHub** – https://eventhub.rahulshettyacademy.com/login (UI + REST API)

## 1. Setup (one time)

Requires Node.js 18 or newer.

```bash
npm install
npx playwright install chromium
```

Credentials live in `.env` (already filled in for you; it is git-ignored). New team members copy `.env.example` to `.env` and fill it in.

## 2. Run tests

| Command | What it does |
|---|---|
| `npm test` | All 5 suites |
| `npm run test:client` | Suites 1-4 (Client app) |
| `npm run test:eventhub` | Suite 5 (EventHub) |
| `npm run test:suite1` ... `test:suite5` | One suite |
| `npm run test:headed` | Watch the browser |
| `npm run test:ui` | Playwright UI mode (great for debugging) |
| `npm run test:single-worker` | No parallelism |
| `npm run report` | Open the HTML report |
| `npm run typecheck` | Check the TypeScript code |

## 3. The 5 suites (20 tests)

| # | File | Tests |
|---|---|---|
| 1 | `tests/client/01-login.spec.ts` | 5 |
| 2 | `tests/client/02-products.spec.ts` | 3 |
| 3 | `tests/client/03-cart-checkout.spec.ts` | 4 |
| 4 | `tests/client/04-orders.spec.ts` | 3 |
| 5 | `tests/eventhub/05-eventhub.spec.ts` | 5 |

## 4. Folder map

```
src/
  config/TestConfig.ts        URLs + credentials from .env (Singleton)
  types/models.ts             Interfaces and enums
  core/BasePage.ts            Abstract parent of every page
  core/LoginFlow.ts           Polymorphism demo (works with any login page)
  components/                 Reusable screen parts (header bar, toast message)
  pages/client/               One class per Client app screen
  pages/eventhub/             One class per EventHub screen
  api/                        Talk to the backends without a browser (test setup/cleanup)
  data/TestDataFactory.ts     Creates test data
  fixtures/                   "Ready-made" objects handed to tests
tests/                        Only test steps. No selectors here.
docs/OOP_CONCEPTS.md          Every OOP concept, where it lives, and why
```

## 5. Playwright in 2 minutes

- **Page** = one browser tab. **Locator** = a way to find something on the page (`page.locator('#login')`).
- Playwright **waits automatically** for things to be ready. Do not add `sleep` or fixed waits.
- `expect(...)` **retries** until it passes or times out. Prefer it over manual checks.
- A **fixture** is something a test asks for by name (`async ({ loginPage }) => ...`). Playwright builds it fresh for each test.

## 6. Rules the team follows

1. **Tests contain steps and checks only.** No selectors in `tests/`.
2. **Selectors live in page classes only,** as `private` fields. If the website changes, you fix ONE file.
3. **One page = one class** in `src/pages/...` extending `BasePage` (or `ClientBasePage`).
4. **Never share state between tests.** Each test gets its own browser, its own login, and creates and removes its own data (see `newOrderId` and `orderCleaner` fixtures).
5. **Use API calls for setup, UI for what you are testing.** Logging in through the API is faster than typing credentials every time.
6. **Name tests as sentences:** "wrong password shows an error message".
7. **No hard-coded passwords or URLs.** Use `TestConfig`.

## 7. How to add a new test (example)

1. New screen? Create `src/pages/client/WishlistPage.ts` extending `ClientBasePage` (copy `CartPage.ts` as a starting point).
2. Register it in `src/fixtures/client.fixtures.ts` (copy the `cartPage` lines).
3. Write the test in `tests/client/...` using `{ wishlistPage }`.

## 8. Parallel runs and isolation

- Files run **in parallel** (different workers). Tests inside one file run **in order**.
- Every test gets a fresh browser context, so cookies and storage never leak.
- The Client app has **one shared cart per account**. Only Suite 3 touches the cart, and it empties the cart before each test. If you add another cart-related suite, either put it in the same file or use a second test account.
- Orders are created via API per test and deleted afterwards, so suites never fight over data.

## 9. Known limitations (please read)

- This project was written **without being able to run it against the live sites** (no internet in the authoring environment). Treat the first run as a calibration run.
- **Client app locators** follow the well-known structure of this practice site. If one fails, fix it in the matching page class.
- **EventHub locators and API paths are the least certain** (`EventHubLoginPage.ts`, `EventHubHomePage.ts`, `EventHubApi.ts`). Check them against the live screen and the API docs, and fix them in those files only.
- Both apps are shared practice sites. Data and pop-up texts can change.

## 10. Debugging a failure

1. `npm run report` and open the failed test: it has screenshots, steps, and a trace.
2. `npx playwright test --ui` to replay and inspect locators.
3. `npx playwright codegen https://rahulshettyacademy.com/client/` to discover locators.
