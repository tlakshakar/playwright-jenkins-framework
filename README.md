# Playwright Automation Framework: Step-by-Step Guide for Beginners

**Who is this for?** Manual testers who have never written automation code. Follow the steps in order. Do not skip any.

**What will you be able to do after reading?**
1. Install everything on your computer
2. Run all the automated tests and read the report
3. Write your own new test
4. Add a new page to the framework
5. Start a brand-new Playwright project on your own

> Technical details (OOP concepts, design rules) are in `docs/FRAMEWORK_REFERENCE.md` and `docs/OOP_CONCEPTS.md`. You do not need them to get started.

---

## PART 1: Understand the idea (5 minutes)

**Automation** = a program that opens a browser, clicks, types, and checks results, exactly like you do manually.

| Manual testing | Automation |
|---|---|
| You open Chrome | Playwright opens Chrome |
| You type email and password | Code types it |
| You look at the screen and decide pass/fail | `expect(...)` decides pass/fail |
| Your test case document | A test file (`.spec.ts`) |

**Playwright** is the free tool that controls the browser.
**TypeScript** is the language we write the code in. It is JavaScript with extra safety.
**Page Object Model (POM)** is our way of organising code: **one file per screen**.

Think of it like this:

```
Test file          = your test case steps       ("log in, add to cart, check cart")
Page file          = a "map" of one screen      (where the email box is, where the button is)
```

Test files say **what** to do. Page files know **how** to find things on the screen. If the website changes, we fix only the page file.

---

## PART 2: Install the tools (one time, about 20 minutes)

You need 3 things.

### Step 1: Install Node.js
Node.js runs our code.
1. Go to **https://nodejs.org**
2. Download the **LTS** version (the green button) and install it. Keep clicking Next.
3. Restart your computer (important on Windows).

### Step 2: Install Visual Studio Code (VS Code)
VS Code is the editor where you read and write code.
1. Go to **https://code.visualstudio.com** and install it.
2. Optional but helpful: open VS Code, click the Extensions icon (four squares on the left), search **"Playwright Test for VSCode"** and install it. It lets you run tests with a play button.

### Step 3: Check the installation
Open a terminal:
- **Windows:** press the Windows key, type `cmd`, press Enter.
- **Mac:** press Cmd+Space, type `Terminal`, press Enter.

Type this and press Enter:
```
node -v
```
You should see a version number like `v22.x.x`. If you see "not recognized" or "command not found", redo Step 1 and restart the computer.

---

## PART 3: Put the project on your computer

### Step 4: Choose where to keep the files
Make a simple folder with no spaces in the name. Examples:
- Windows: `C:\automation`
- Mac: `/Users/yourname/automation`

### Step 5: Unzip the framework
Unzip `playwright-jenkins-framework.zip` into that folder. You should now have, for example:
```
C:\automation\playwright-jenkins-framework\package.json
```
If `package.json` is one level deeper (a folder inside a folder), use the inner folder as your project folder.

### Step 6: Open the project in VS Code
1. Open VS Code.
2. Click **File > Open Folder** and choose `playwright-jenkins-framework`.
3. If VS Code asks "Do you trust the authors?", click **Yes**.
4. Open the built-in terminal: **Terminal > New Terminal**.

**From now on, every command is typed in this VS Code terminal.** It is already pointing at the right folder.

---

## PART 4: Install the project's libraries

### Step 7: Install dependencies
```
npm install
```
Wait until it finishes (1 to 3 minutes). A folder called `node_modules` appears. That is normal. **Never edit or upload it.**

### Step 8: Install the test browser
```
npx playwright install chromium
```
This downloads the browser Playwright uses.

### Step 9: Check the settings file `.env`
The file named `.env` (in the project's main folder) holds the website addresses and login details. It is ready to use.

- On Mac the file is hidden. In VS Code you can still see it in the left file list.
- If `.env` is missing, copy `.env.example`, rename the copy to `.env`, and type the real email and password.
- **Never share `.env` and never commit it to Git.** It contains passwords.

---

## PART 5: Run your first tests

### Step 10: Run one suite and watch the browser
```
npm run test:suite1 -- --headed
```
A Chrome window opens and you can watch the login tests run. The terminal shows a tick for each passed test.

### Step 11: Run everything
```
npm test
```
This runs all 5 suites (20 tests). Several run at the same time, so it is faster.

### Step 12: Open the report
```
npm run report
```
A web page opens. Click any test to see its steps. For failed tests you also get a **screenshot** and a **trace** (a recording you can step through).

### All run commands

| I want to... | Type this |
|---|---|
| Run everything | `npm test` |
| Run only Client app tests | `npm run test:client` |
| Run only EventHub tests | `npm run test:eventhub` |
| Run one suite | `npm run test:suite1` (change 1 to 2, 3, 4 or 5) |
| Watch the browser | add `-- --headed` at the end |
| Run one test by its name | `npx playwright test -g "wrong password"` |
| Debug visually (best for learning) | `npm run test:ui` |
| Run tests one at a time | `npm run test:single-worker` |
| Open the last report | `npm run report` |

---

## PART 6: Know your folders (the map)

```
playwright-jenkins-framework/
|
|-- tests/                      <-- YOUR TEST CASES live here
|     |-- client/
|     |     |-- 01-login.spec.ts
|     |     |-- 02-products.spec.ts
|     |     |-- 03-cart-checkout.spec.ts
|     |     |-- 04-orders.spec.ts
|     |-- eventhub/
|           |-- 05-eventhub.spec.ts
|
|-- src/
|     |-- pages/                <-- ONE FILE PER SCREEN (where buttons and boxes are defined)
|     |     |-- client/         (LoginPage, DashboardPage, CartPage, ...)
|     |     |-- eventhub/
|     |-- components/           <-- Parts shared by many screens (top menu, pop-up message)
|     |-- api/                  <-- Fast "behind the scenes" helpers (create an order without clicking)
|     |-- fixtures/             <-- Hands ready-made page objects to your tests
|     |-- data/                 <-- Creates test data (wrong passwords, etc.)
|     |-- config/               <-- Reads .env (URLs, passwords)
|     |-- core/ and types/      <-- Foundation code. Rarely touched.
|
|-- .env                        <-- Website addresses + passwords (keep private)
|-- playwright.config.ts        <-- Global settings (timeouts, browsers, parallel runs)
|-- package.json                <-- List of libraries and the shortcut commands
|-- docs/                       <-- Extra reading
```

**Golden rule:**
- Writing a **test case**? Work in `tests/`.
- A **button or textbox changed** on the website? Fix the matching file in `src/pages/`.
- You will rarely need to touch anything else.

---

## PART 7: Read a test (it is easier than you think)

Open `tests/client/01-login.spec.ts`. Here is one test, explained line by line:

```ts
test('wrong password shows an error message', async ({ loginPage }) => {
```
- `test(...)` = one test case. The text in quotes is its **title**. Write it as a sentence.
- `{ loginPage }` = "I need the Login page object". Playwright gives it to you ready to use. You do not build it yourself.

```ts
  const wrongCredentials = TestDataFactory.withWrongPassword(config.clientCredentials);
```
- Prepare test data: the real email, but with a wrong password.

```ts
  await attemptLogin(loginPage, wrongCredentials);
```
- Open the login page and try to log in. (**Test step**)

```ts
  await loginPage.expectErrorToast(/incorrect email or password/i);
  await loginPage.expectStillOnLoginPage();
```
- Check the results. (**Expected result**; if this is not true, the test fails)

**What is `await`?** Browsers take time. `await` means "wait for this to finish before the next line". Put `await` in front of every line that talks to the browser.

**Mapping to a manual test case:**

| Manual test case | In the test file |
|---|---|
| Test case title | `test('title', ...)` |
| Precondition (user logged in) | the fixture you list, such as `dashboardPage` |
| Test steps | the lines with `loginPage.xxx()` / `dashboardPage.xxx()` |
| Expected result | the lines starting with `expect...` |

---

## PART 8: Write your OWN test (follow along)

**Goal:** a new test: "searching for 'zara' shows only Zara products".

### Step A: Open the right file
Open `tests/client/02-products.spec.ts`. It already contains a `beforeEach` that opens the dashboard before every test.

### Step B: Add your test
Scroll to the bottom of the file. Just **above the very last line** `});`, paste:

```ts
  test('searching for zara shows only zara products', async ({ dashboardPage }) => {
    await dashboardPage.searchFor('zara');

    await dashboardPage.expectAllProductsMatch('zara');
  });
```

### Step C: Run just your test
```
npx playwright test -g "searching for zara" --headed
```
Watch the browser. Green tick = passed.

### Step D: Make it fail on purpose (this teaches you a lot)
Change `'zara'` in the last line to `'adidas'` and run again. The test fails because Zara products do not match "adidas". Open `npm run report` and look at the failure screenshot. Then change it back.

### Your test checklist
1. Title is a clear sentence
2. Steps first, then `expect...` checks
3. Every browser line starts with `await`
4. No passwords or URLs typed inside the test
5. The test does **not** depend on another test running first (each test must stand alone)

---

## PART 9: Add a new screen (Page Object)

**When?** The website has a screen the framework does not know yet.

**Example:** a "Wishlist" screen on the Client app. Follow these 3 steps.

### Step A: Create the page file
Create `src/pages/client/WishlistPage.ts`. Copy `CartPage.ts` as the starting point and change it to:

```ts
import { expect, Locator, Page } from '@playwright/test';
import { ClientBasePage } from './ClientBasePage';

export class WishlistPage extends ClientBasePage {
  protected readonly path = '/client/#/dashboard/wishlist';   // the screen's address
  protected readonly pageName = 'Wishlist Page';              // a friendly name for reports

  private readonly itemRows: Locator;                         // "where are the items?"

  constructor(page: Page) {
    super(page);
    this.itemRows = page.locator('li.wishlist-item');         // the selector for each item
  }

  // Every page must say how to know the screen has loaded
  public async waitUntilLoaded(): Promise<void> {
    await expect(this.itemRows.first()).toBeVisible();
  }

  public async expectItemCount(count: number): Promise<void> {
    await expect(this.itemRows).toHaveCount(count);
  }
}
```
(`li.wishlist-item` is only an example. See Part 10 to find real selectors.)

### Step B: Register it so tests can use it
Open `src/fixtures/client.fixtures.ts` and make **3 small edits**:

1. Add an import at the top with the other imports:
```ts
import { WishlistPage } from '../pages/client/WishlistPage';
```
2. In the `type ClientFixtures = { ... }` list, add:
```ts
  wishlistPage: WishlistPage;
```
3. Inside `base.extend<ClientFixtures>({ ... })`, copy the `cartPage` block and change the names:
```ts
  wishlistPage: async ({ loggedInPage }, use) => {
    await use(new WishlistPage(loggedInPage));
  },
```

### Step C: Use it in a test
```ts
test('wishlist page opens', async ({ wishlistPage }) => {
  await wishlistPage.open();
});
```

---

## PART 10: How to find the selector for a button or textbox

A **selector** (locator) tells Playwright which element on the page to use.

### Easiest way: Codegen (it writes code while you click)
```
npx playwright codegen https://rahulshettyacademy.com/client/
```
Two windows open. Click around in the browser and Playwright writes the code for each action. Copy the locator parts into your page file. **Do not copy the whole thing into a test.** Locators belong in page files.

### Second way: Pick Locator
In `codegen`, click the **Pick locator** button, then click any element. Playwright shows the best locator.

### Which locator is best? (in this order)
| Type | Example | Use for |
|---|---|---|
| By role | `page.getByRole('button', { name: 'Login' })` | Buttons, links, headings |
| By label or placeholder | `page.getByPlaceholder('search')` | Input boxes |
| By text | `page.getByText('Thank you')` | Messages |
| By id | `page.locator('#login')` | When an id exists |
| By CSS class | `page.locator('.card-body')` | Last resort |

Avoid very long, fragile selectors such as `div > div > div:nth-child(3) > span`.

---

## PART 11: Common actions cheat sheet

Write these **inside page files** (inside methods):

| I want to... | Code |
|---|---|
| Open a URL | `await this.page.goto('/some/path');` |
| Type text | `await locator.fill('hello');` |
| Click | `await locator.click();` |
| Press Enter | `await locator.press('Enter');` |
| Choose from a dropdown | `await locator.selectOption('India');` |
| Tick a checkbox | `await locator.check();` |
| Read text | `const text = await locator.innerText();` |
| Check it is visible | `await expect(locator).toBeVisible();` |
| Check the text | `await expect(locator).toContainText('Hello');` |
| Check the count | `await expect(locator).toHaveCount(3);` |
| Check the page address | `await expect(this.page).toHaveURL(/dashboard/);` |

**Never use a fixed wait** like `waitForTimeout(5000)`. Playwright already waits. Use `expect(...)` instead.

---

## PART 12: Rules to keep the framework healthy

1. **Each test stands alone.** It must pass whether run first, last, or alone.
2. **No selectors in `tests/`.** They live in `src/pages/` only.
3. **No passwords or URLs inside tests.** They live in `.env`.
4. **Create your own data, clean it up after** (see how `newOrderId` in `04-orders.spec.ts` works).
5. **One screen = one page file.**
6. **Name tests as sentences.** Example: "removed product disappears from the cart".
7. **Small tests.** One test checks one thing.
8. **Run the tests before you share your changes.**

### Parallel runs, simply explained
Playwright can run several tests at the same time to save time. Our setup: **different files run together, tests inside one file run one after another.** This is needed because the shopping cart belongs to the user account, so cart tests must not overlap.

---

## PART 13: When something goes wrong

| Problem | Fix |
|---|---|
| `node` / `npm` not recognized | Install Node.js again and restart the computer |
| Windows says "running scripts is disabled" | Open **PowerShell as Administrator**, run `Set-ExecutionPolicy RemoteSigned`, answer Y. Or just use the `cmd` terminal |
| `Missing setting "CLIENT_EMAIL"` | `.env` is missing or empty. See Step 9 |
| `Executable doesn't exist` | Run `npx playwright install chromium` |
| `Cannot find module` | Run `npm install` |
| Test fails with "locator not found" / timeout | The website changed. Use codegen (Part 10) and fix the selector in the matching page file |
| Test passes alone but fails with others | Tests are sharing data. Make each test create and clean its own data |
| EventHub tests fail | Its selectors and API paths were written without access to the live app. Check `EventHubLoginPage.ts`, `EventHubHomePage.ts`, `EventHubApi.ts` |
| Cart tests fail strangely | Someone else may be using the same account at the same time. Run `npm run test:single-worker` or ask for a second account |

**How to investigate a failure:**
1. `npm run report`, then open the failed test and view the **screenshot**
2. Open the **trace** and click through each step
3. Run `npm run test:ui` to replay it step by step

---

## PART 14: Start a brand-new Playwright project by yourself

Once you are comfortable, try this on your own. It takes 5 minutes.

1. Create an empty folder, e.g. `C:\automation\my-first-playwright`.
2. Open it in VS Code, then open a terminal.
3. Run:
```
npm init playwright@latest
```
4. Answer the questions: choose **TypeScript**, tests folder **tests**, say **No** to GitHub Actions, **Yes** to installing browsers.
5. You now have an example test in `tests/example.spec.ts`. Run it:
```
npx playwright test --headed
```
6. Write your first test:
```ts
import { test, expect } from '@playwright/test';

test('login page shows the login button', async ({ page }) => {
  await page.goto('https://rahulshettyacademy.com/client/#/auth/login');
  await expect(page.locator('#login')).toBeVisible();
});
```
7. When this feels easy, return to this framework and notice how it splits the same code into **tests**, **page files** and **fixtures**, so a big team can maintain it.

---

## Quick glossary

| Word | Meaning |
|---|---|
| **Locator / selector** | How we point at an element on the screen |
| **Assertion / `expect`** | The "expected result" check |
| **Spec file** (`.spec.ts`) | A file holding tests |
| **Suite** | A group of related tests (here: one file) |
| **Page Object** | A class that knows one screen |
| **Fixture** | A ready-made object Playwright gives a test, built fresh for each test |
| **Headed** | Run with a visible browser |
| **Trace** | A recording of a test run you can step through |
| **API** | The website's behind-the-scenes service. We use it to set up data fast |
| **`.env`** | Private settings file (URLs, passwords) |
| **npm** | The tool that installs libraries and runs shortcut commands |

---

## Your first-week plan

- **Day 1:** Parts 2 to 5. Install and run all tests.
- **Day 2:** Parts 6 and 7. Read the test files and match them to manual test cases.
- **Day 3:** Part 8. Write 2 tests of your own in an existing suite.
- **Day 4:** Parts 9 and 10. Add a new page file using codegen.
- **Day 5:** Part 14. Build a small Playwright project from scratch.
