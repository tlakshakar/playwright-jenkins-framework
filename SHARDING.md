# Sharding: running all tests in about 5 minutes

## 1. The idea in plain words

You have a big pile of test files. One person (one computer) working through the pile alone takes a long time.
**Sharding = splitting the pile into equal groups and giving each group to a different helper, all working at the same time.**

```
WITHOUT sharding                       WITH 5 shards
----------------                       -------------
one computer                           Shard 1  -> Suite 1 (login)
 Suite 1 -> 2 -> 3 -> 4 -> 5           Shard 2  -> Suite 2 (products)     all at the
                                       Shard 3  -> Suite 3 (cart)         SAME time
 total = sum of everything             Shard 4  -> Suite 4 (orders)
                                       Shard 5  -> Suite 5 (EventHub)
                                       total = slowest shard + setup time
```

Each shard is a **separate, independent run**. Nothing is shared between shards except the website and the test account.

## 2. Try it on your own computer first (2 minutes)

Playwright has sharding built in. The format is `--shard=<number>/<total>`.

```
npx playwright test --shard=1/3
npx playwright test --shard=2/3
npx playwright test --shard=3/3
```
These three commands together run every test exactly once. Run one of them and look at the list: only about a third of the tests ran.

Because our config keeps tests of one file together (`fullyParallel: false`), **the smallest piece Playwright can hand out is one test file**. We have 5 test files, so:

| Shards | What happens |
|---|---|
| 1 | No splitting |
| 2 to 5 | Files are shared out between shards. 5 shards = about one file each |
| 6 or more | Some shards are empty. No extra speed. Do not use |

## 3. How it runs on Jenkins

The new `Jenkinsfile` does this in order:

```
  Prepare once: get code, install libraries, install the Chromium browser ONE time
        |
        v
  Shard 1 of 5 --\
  Shard 2 of 5 ---\
  Shard 3 of 5 ----+--> each: get code, install libraries, run its share
  Shard 4 of 5 ---/          (the browser is NOT downloaded again; all at the same time)
  Shard 5 of 5 --/
                  \
                   +--> Merge reports: collect every shard's result file,
                        build ONE HTML report + ONE JUnit result, publish in Jenkins
```

Words you will see:

| Word | Meaning |
|---|---|
| **Blob report** | A small result file each shard saves (`blob-report/*.zip`). It is raw material, not for reading |
| **merge-reports** | A Playwright command that combines all blob files into one normal report |
| **stash / unstash** | Jenkins' way of handing files from one executor to another |
| **Executor** | One "worker slot" in Jenkins. A shard needs one executor |
| **`merge.config.ts`** | Tells `merge-reports` to produce the HTML report and the JUnit file |

### Where does the browser live? (installed once)

The stage **Prepare once** runs `npx playwright install chromium` a single time per build. Playwright stores the browser in **one shared folder per computer** (inside the Jenkins user's profile, for example `...\AppData\Local\ms-playwright` on Windows). Every shard on that computer finds it there and simply uses it. Shards only run `npm ci` for the libraries, which is fast because npm keeps its own download cache.

Two consequences:
1. **All shards run on the same computer as "Prepare once".** The Jenkinsfile remembers that computer (`BROWSER_NODE`) and pins the shards to it. This guarantees the browser is there.
2. **From the second build on, "Prepare once" does almost nothing** because Playwright sees the browser is already downloaded and skips it.

Want to choose the folder yourself? In the `Jenkinsfile`, remove the `//` on the `PLAYWRIGHT_BROWSERS_PATH` line and set your own path.

Using several agent machines? Then each machine needs the browser once. Either run the Prepare steps once on each agent, or use a Docker agent built from the official Playwright image, which already contains the browsers.

### What you must prepare on Jenkins (important)

**Shards only run side by side if Jenkins has enough free executors.** With 5 shards you need at least 5.

1. **Manage Jenkins** > **Nodes** > click **Built-In Node** > **Configure**
2. Set **Number of executors** to `5` (or more) > **Save**

If you have fewer executors, the extra shards simply wait in a queue and you lose the speed gain.

Also remember:
- Each executor runs a browser. 5 browsers at once need a computer with enough memory and CPU. A laptop with 8 GB RAM is the minimum; 16 GB is comfortable.
- For real speed, add **separate agent machines** (Manage Jenkins > Nodes > New Node). Shards will spread over them automatically.

### Running it
**Build with Parameters** now shows:
- **SHARDS**: 5 (default), 4, 3, 2 or 1
- **PROJECT**: all, client-app or eventhub-app

Open the build and watch the **Pipeline Overview**: five shard branches appear side by side, followed by **Merge reports**.

## 4. Will it really take 5 minutes? (honest answer)

Nobody can promise an exact time without measuring, because it depends on website speed, your machine, and the internet. Here is how to think about it:

```
Total time  =  prepare once  +  setup per shard  +  slowest shard's tests  +  merge step
```

| Part | Typical size | Notes |
|---|---|---|
| Prepare once (get code, `npm ci`, browser) | about 1 to 3 min on the first run, a few seconds more on later runs | The browser is downloaded only here, only when it is missing |
| Setup per shard (get code, `npm ci`) | about 20 to 60 sec | No browser download. Libraries come from npm's cache |
| Slowest shard's tests | about 30 sec to 2 min | The cart/checkout suite is likely the slowest (it places a real order) |
| Merge step | about 30 to 60 sec | Gets code, installs libraries, merges |

So **5 minutes is realistic on a warm Jenkins with 5 free executors**, and the first build may take longer.

**Measure it, do not guess:**
1. Run build #1 and note the time of each stage in **Pipeline Overview**.
2. Run build #2. Compare: setup should shrink.
3. Find the slowest shard. Its time is your floor.

### How to make it faster (in order of effect)
1. **Enough executors** (Step 3 above). This matters most.
2. **Keep the browser cache:** do not delete the Playwright browser folder between builds, and do not clean workspaces (our Jenkinsfile does not).
3. **Keep tests small and independent.** Use API calls for setup, not clicking.
4. **Avoid fixed waits.** Never use `waitForTimeout`.
5. **Balance the shards:** if one suite is much slower than the others, split it into two files.
6. **Later, for finer splitting:** allow tests inside one file to run in parallel (`fullyParallel: true` in `playwright.config.ts`). **Careful:** the cart suite shares one cart per account, so it must stay in order. Add `test.describe.configure({ mode: 'default' })` at the top of `03-cart-checkout.spec.ts` before trying this.

## 5. Why this is safe for our framework (isolation check)

Sharding only works well when tests do not depend on each other. Ours do not:

| Risk | Why we are safe |
|---|---|
| Two shards use the same login | Login is done through the API per test. Many sessions for one account are fine |
| The shared cart | **Only Suite 3 touches the cart**, and one file always stays inside one shard. It also empties the cart before each test |
| Orders | Suite 4 creates its own order through the API and deletes it afterwards |
| Two builds at once | Blocked by `disableConcurrentBuilds()` in the `Jenkinsfile`. Shards of the same build are allowed |

**Rule for new tests:** if a new suite also changes the shared cart, put it in the **same file** as Suite 3 (or use a second test account), otherwise two shards could disturb each other.

## 6. Reading the results

After the build:
- **Test Result** page: all tests from all shards in one list, with a trend graph
- **Build Artifacts** > `playwright-report`: download and open `index.html` for the single merged report (with screenshots and traces of failures)
- **Pipeline Overview**: which shard failed. Open that shard's log for details

## 7. Run the merge yourself locally (to understand it)

```
npx playwright test --shard=1/2 --reporter=blob
npx playwright test --shard=2/2 --reporter=blob
npx playwright merge-reports --config=merge.config.ts ./blob-report
npx playwright show-report
```
Note: a second run clears the first run's blob folder on some versions. To keep both, copy the files of `blob-report` somewhere else after each run, then merge from that folder. Jenkins does this for you using separate workspaces.

## 8. Troubleshooting

| What you see | What to do |
|---|---|
| Shards run one after another, not together | Not enough executors. Raise **Number of executors** (Section 3) or add agents |
| `Executable doesn't exist` in a shard | The browser is missing on the computer the shard ran on, or someone deleted the Playwright browser folder. Re-run the build: "Prepare once" installs it again |
| `No tests found` in one shard | You have more shards than test files. Lower **SHARDS** to 5 or fewer |
| `No such DSL method 'nodejs'` | NodeJS plugin missing. See JENKINS_SETUP.md, Step 3 |
| `Tool type "nodejs" does not have an install of "NodeJS-22"` | Name the tool exactly `NodeJS-22` in Manage Jenkins > Tools |
| `No results came back from shard N` in the Merge log | That shard crashed before saving results (for example the install failed). Open that shard's log |
| Merge report is empty | Every shard failed before running tests. Open a shard's log and check the install and credentials |
| Computer becomes slow or tests time out | Too many browsers for the machine. Lower **SHARDS** to 3, or add agent machines |
| A test fails only when run in shards | It probably depends on shared data. Make it create and clean its own data |
| Cart tests fail strangely | Another build or person is using the same account at the same time |
