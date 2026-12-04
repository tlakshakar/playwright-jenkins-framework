# Running this project on Jenkins: Step-by-Step Guide (no Jenkins knowledge needed)

## PART 1: What is Jenkins? (read this first)

Right now you start tests by typing `npm test` on your own computer.
**Jenkins is a free server program that does this for you**: on a button click, on a schedule (for example every night), or whenever someone changes the code. It then keeps the results, reports and history in one web page the whole team can open.

| Jenkins word | Plain meaning |
|---|---|
| **Job / Pipeline** | A saved set of instructions: "get the code, install, run the tests, keep the report" |
| **Jenkinsfile** | The text file holding those instructions. We already created it in the project root |
| **Stage** | One block of the pipeline (Get code, Install libraries, Run tests ...) |
| **Build** | One run of the pipeline. Builds are numbered #1, #2, #3 ... |
| **Agent / Node** | The computer that does the work |
| **Workspace** | The folder on the agent where Jenkins puts the project while building |
| **Plugin** | An add-on that gives Jenkins a new ability |
| **Credentials** | Jenkins' safe where passwords are kept, so they are never written in code |
| **Console Output** | The live log of a build, like your terminal |
| **Artifact** | A file kept after a build (our HTML report, screenshots, traces) |

### The big picture

```
 Your computer                  Git repository               Jenkins
 -------------                  --------------               -------
 write tests  --- git push --->  stores code  --- download ->  1. Get code
                                 + Jenkinsfile                 2. Install libraries
                                                               3. Install browser
                                                               4. Type check
                                                               5. Run tests
                                                               6. Keep results + report
```

Jenkins needs the project to be in **Git** (GitHub, GitLab, Bitbucket, Azure DevOps ...). So the first job is putting the project in Git.

### The 8 steps you will do

1. Put the project in Git
2. Install Jenkins
3. Install the NodeJS plugin and configure Node.js
4. Store the passwords in Jenkins Credentials
5. Create the Pipeline job
6. Run the first build
7. Read the results
8. (Optional) Run automatically

---

## STEP 1: Put the project in Git

### 1.1 Install Git
Download from **https://git-scm.com** and install (all defaults are fine). Check in a terminal:
```
git --version
```

### 1.2 Create an empty repository
On GitHub (or your company's Git site): **New repository**, name it `playwright-oop-framework`, **do not** tick "Add README". Copy the repository address, for example `https://github.com/yourname/playwright-oop-framework.git`.

### 1.3 Push the project
In the VS Code terminal (inside the project folder):
```
npm install
git init
git add .
git status
```
**Check the `git status` list carefully:**
- `.env` must **NOT** be in the list (it holds passwords; `.gitignore` already blocks it).
- `node_modules` must **NOT** be in the list.
- `package-lock.json` **should** be in the list. Keep it. It makes installs repeatable on Jenkins.
- `Jenkinsfile` **should** be in the list.

Then:
```
git commit -m "Playwright framework with Jenkinsfile"
git branch -M main
git remote add origin https://github.com/yourname/playwright-oop-framework.git
git push -u origin main
```
(Use your own repository address. Git may ask you to sign in.)

> **No Git server yet? Practice option:** Jenkins can also read a repository stored on the same computer. Later, in Step 5, you can type the folder path (for example `C:\automation\playwright-oop-framework`) as the repository URL. This is only for learning. A team needs a real Git server.

---

## STEP 2: Install Jenkins

You need a computer that stays on while tests run. For learning, use your own laptop.

### On Windows
1. Go to **https://www.jenkins.io/download/** and download the **Windows** installer from the **LTS** section.
2. Run it. Keep the defaults:
   - Run service as **LocalSystem** is fine for learning.
   - Port **8080**.
   - If the installer asks about Java, let it use or install **Java 17 or 21** (the installer page tells you what it needs).
3. Finish. Jenkins now runs as a Windows service.

### On Mac or Linux
Follow the install page for your system at **https://www.jenkins.io/download/**. The rest of this guide is the same.

### First start
1. Open **http://localhost:8080** in your browser.
2. Jenkins asks for an **Administrator password**. On Windows it is in this file (open it with Notepad):
   `C:\ProgramData\Jenkins\.jenkins\secrets\initialAdminPassword`
   (the screen also shows the path on your system).
3. Click **Install suggested plugins** and wait.
4. Create your admin user (username, password, name, email).
5. Accept the Jenkins URL and click **Start using Jenkins**.

You are now on the Jenkins **Dashboard**.

---

## STEP 3: Make Node.js available (NodeJS plugin)

Our tests need Node.js. The simplest, most reliable way is to let Jenkins manage it. (Installing Node.js on the PC is not enough: the Jenkins Windows service often cannot see it.)

### 3.1 Install the plugin
1. **Manage Jenkins** > **Plugins** > **Available plugins**
2. Search **NodeJS**, tick **NodeJS**, click **Install**.
3. Tick **Restart Jenkins when installation is complete** if shown, and wait for Jenkins to come back.

### 3.2 Add a Node.js version
1. **Manage Jenkins** > **Tools**
2. Scroll to **NodeJS installations** > **Add NodeJS**
3. Fill in:
   - **Name:** `NodeJS-22` (must be exactly this, the Jenkinsfile uses this name)
   - Tick **Install automatically**
   - **Version:** choose a **NodeJS 22.x** version (any version 20 or newer works for Playwright)
4. **Save**.

The Jenkins computer needs internet access to download Node.js, npm libraries and the Chromium browser.

### 3.3 Check the other plugins
**Manage Jenkins** > **Plugins** > **Installed plugins**. Make sure these exist (they come with "suggested plugins"): **Git**, **Pipeline**, **Credentials Binding**, **Timestamper**, **JUnit**. If one is missing, install it from **Available plugins**.

### 3.4 Install Chromium on the Jenkins computer ONE time

Yes, Chromium can live permanently on the Jenkins computer. You install it once by hand. Builds never download it again. The pipeline only **checks** that it is there.

**Why a fixed folder?** Playwright keeps browsers in one folder. If you do not choose it, the folder depends on which Windows user runs Jenkins, which is confusing. A fixed folder removes the guesswork.

**Windows (steps):**
1. Create the folder `C:\playwright-browsers`.
2. Tell Jenkins about it: **Manage Jenkins** > **System** > scroll to **Global properties** > tick **Environment variables** > **Add**:
   - **Name:** `PLAYWRIGHT_BROWSERS_PATH`
   - **Value:** `C:\playwright-browsers`
   - **Save**.
3. Open a **cmd** window inside your project folder (the copy on the Jenkins computer) and run:
   ```
   set PLAYWRIGHT_BROWSERS_PATH=C:\playwright-browsers
   npm install
   npx playwright install chromium
   node scripts/check-browser.js
   ```
   The last line must print `Chromium found: ...`.
4. Make sure the Jenkins service user can **read** `C:\playwright-browsers` (the default LocalSystem account can).

**Mac or Linux:** the same idea, with `export PLAYWRIGHT_BROWSERS_PATH=/opt/playwright-browsers` (create the folder and give the Jenkins user access). On Linux also run `sudo npx playwright install-deps chromium` once, which installs the system libraries the browser needs.

**When do I repeat this?** Each Playwright version needs its own matching browser build. If you change the `@playwright/test` version in `package.json`, the check stage will stop with a clear message. Fix it by either repeating step 3, or running the build once with the **INSTALL_BROWSER** box ticked.

**Several Jenkins computers (agents)?** Repeat steps 1 to 3 on each one, and add the same `PLAYWRIGHT_BROWSERS_PATH` setting to that agent (**Manage Jenkins** > **Nodes** > the agent > **Configure** > **Node Properties** > **Environment variables**). Another option is a Docker agent made from the official Playwright image, which already contains the browsers.

---

## STEP 4: Store the passwords in Jenkins Credentials

Remember: `.env` is not in Git, so Jenkins has no passwords yet. We store them in Jenkins instead.

Create **two** credentials.

### Credential 1: Client app
1. **Manage Jenkins** > **Credentials**
2. Click **System** > **Global credentials (unrestricted)** > **Add Credentials**
3. Fill in:
   - **Kind:** Username with password
   - **Scope:** Global
   - **Username:** the Client app email (`anshikaw@yahoo.com`)
   - **Password:** the Client app password
   - **ID:** `client-app-credentials` (exactly this)
   - **Description:** Client app login
4. **Create**.

### Credential 2: EventHub
Same screen, **Add Credentials** again:
   - **Kind:** Username with password
   - **Username:** `tony.stark@qa.com`
   - **Password:** the EventHub password
   - **ID:** `eventhub-credentials` (exactly this)
   - **Description:** EventHub login
   
**Create**.

> The two **IDs** are the link between Jenkins and the `Jenkinsfile`. A typo here is the number one cause of "credentials not found" errors.

---

## STEP 5: Create the Pipeline job

1. On the Dashboard click **New Item**.
2. **Name:** `playwright-automation`. Choose **Pipeline**. Click **OK**.
3. You are on the **Configure** page. Scroll down to the **Pipeline** section:
   - **Definition:** choose **Pipeline script from SCM**
   - **SCM:** choose **Git**
   - **Repository URL:** your repository address from Step 1
   - **Credentials:** if the repository is private, click **Add** > **Jenkins** > Kind **Username with password** and enter your Git username and a **personal access token** as the password (GitHub and most Git sites no longer accept normal passwords here). Then select it.
   - **Branch Specifier:** `*/main`
   - **Script Path:** `Jenkinsfile`
4. Click **Save**.

What you just told Jenkins: "Download this repository, find the file called `Jenkinsfile`, and follow it."

---

## STEP 6: Run the first build

1. On the job page click **Build Now**.
   (The first run uses default settings. After it, the button becomes **Build with Parameters**, where you can pick `all`, `client-app` or `eventhub-app`. This is normal Jenkins behaviour.)
2. A new line **#1** appears under **Builds** (bottom left). Click it, then click **Console Output**.
3. Watch the log. You will see the stages in order: Get code, Install libraries, Install browser, Type check, Run tests. The first run is slower because Node.js and the browser are downloaded.

### Build colours

| Colour | Meaning |
|---|---|
| Blue / green | All tests passed |
| Yellow | Build finished but something is "unstable" (for example the Type check stage had an error, or some tests failed) |
| Red | The build failed |
| Grey | Not run / aborted |

---

## STEP 7: Read the results

On the build page (**#1**):

- **Test Result**: every test with pass/fail, plus a trend graph on the job page after several builds.
- **Pipeline Overview / Stages**: which stage failed and where.
- **Console Output**: the full log. Search it for `failed` or `Error`.
- **Build Artifacts**: the saved files. Download `playwright-report` and open `index.html`, or open the traces (`trace.zip`) with:
  ```
  npx playwright show-trace trace.zip
  ```
  Failed tests also have screenshots here.

> **Why not show the HTML report inside Jenkins?** Jenkins blocks scripts in reports for safety, so Playwright's HTML report looks broken inside the page. Downloading it from the artifacts works every time. (Experts can relax Jenkins' security setting, but that is not recommended.)

---

## STEP 8 (optional): Run automatically

Open the job > **Configure** > **Build Triggers**:

| I want... | Tick this | Value |
|---|---|---|
| Every weekday night | **Build periodically** | `H 2 * * 1-5` |
| Check Git every 5 minutes and run if the code changed | **Poll SCM** | `H/5 * * * *` |

(You can also switch on the `triggers { cron(...) }` line in the `Jenkinsfile`.)

---

## What the Jenkinsfile does (summary)

The Jenkinsfile runs the tests in **shards** (groups) at the same time. The idea, timings and executor setup are in **`docs/SHARDING.md`**. Read that after your first successful build.

| Part | What it means |
|---|---|
| `agent none` | No single computer for the whole job. Each shard asks for its own executor |
| `options { ... }` | Timestamps, 30-minute limit, keep 20 builds, **one build at a time** (the shared cart/account would clash otherwise) |
| `parameters` | `SHARDS` (how many groups, default 5) and `PROJECT` (all / client-app / eventhub-app) |
| `environment { ... }` | Non-secret settings. `CI=true` switches on retries; `WORKERS=1` is one browser per shard |
| `Check setup once` | Runs ONE time. Gets the code, installs libraries and **checks** that Chromium is already on the computer (it never downloads it). Remembers which computer it used |
| `Shard 1 of 5 ... Shard 5 of 5` | Run on that same computer. Each one: get code, install libraries only (Chromium is already there), load the two credentials, run its share with `--shard=N/5` and save a small result file |
| `Merge reports` | Collects all result files into ONE HTML report and ONE JUnit file, runs the type check, publishes in Jenkins |

**Before your first build, set the Jenkins "Number of executors" to 5** (Manage Jenkins > Nodes > Built-In Node > Configure). Otherwise the shards wait in a queue.

### How the passwords reach the tests
```
Jenkins Credentials  -->  hidden variables CLIENT_EMAIL, CLIENT_PASSWORD, ...
                          -->  TestConfig.ts reads them (the same way it reads .env locally)
```
No code change was needed: `TestConfig.ts` reads environment variables, and locally they come from `.env`.

---

## Troubleshooting

| What you see | What to do |
|---|---|
| `Could not find credentials entry with ID 'client-app-credentials'` | Step 4: the ID is mistyped or the credential was not created in **Global** scope |
| `No such tool: nodejs` / `NodeJS-22` not found | Step 3: install the NodeJS plugin and name the tool exactly `NodeJS-22` |
| `Missing setting "CLIENT_EMAIL"` | Credentials were not loaded: check the Credentials IDs and that the build used the `Run tests` stage |
| `npm ci` can only install with an existing package-lock.json | Run `npm install` locally, commit and push `package-lock.json` |
| Git error "Authentication failed" | Use a personal access token as the password in the job's Git credentials |
| `Chromium is NOT installed on this computer` or `Executable doesn't exist` | Do Step 3.4 (install Chromium once), check the `PLAYWRIGHT_BROWSERS_PATH` setting, or run once with **INSTALL_BROWSER** ticked |
| Linux only: "missing dependencies / libgbm / libnss" | The Linux machine lacks browser libraries. Ask an admin to run `npx playwright install-deps chromium` as administrator, or use a Playwright Docker image as the agent |
| Shards run one after another / "waiting for next available executor" | Raise **Number of executors** on the built-in node to 5 (or add agents). Also check another build is not running (we allow only one at a time on purpose) |
| Tests pass locally but fail on Jenkins | Open the artifacts: screenshot and trace show what the browser saw. Also remember the cart suite needs the shared account to be free |
| EventHub tests fail | Its locators and API paths need checking against the live app (`EventHubLoginPage.ts`, `EventHubHomePage.ts`, `EventHubApi.ts`) |
| Type check stage is yellow | Run `npm run typecheck` locally, read the message, and fix the TypeScript error |

### First thing to try when something fails
1. Open **Console Output**, scroll to the **first** red error (not the last line).
2. Compare with the table above.
3. Re-run the same stage commands on your own computer in VS Code: `npm install`, `npx playwright install chromium`, `npm test`. If it works there, the problem is Jenkins settings, not the tests.

---

## Good habits

1. Never type passwords into the `Jenkinsfile`, the code, or the job description. Credentials only.
2. Keep one change per Git commit and run tests locally before pushing.
3. Do not run two builds of this job together (the `Jenkinsfile` prevents it).
4. Look at the Test Result trend weekly. A test that sometimes fails is a test that needs fixing.
5. Back up Jenkins: the `JENKINS_HOME` folder (on Windows `C:\ProgramData\Jenkins\.jenkins`) holds all jobs and credentials.

## Where to go next

- **Separate agent machine** for tests so Jenkins itself stays light (Manage Jenkins > Nodes).
- **Email or Slack notification** on failure (add a `failure { ... }` block in `post`).
- **Run on every code change** using a Git webhook, once your Jenkins is reachable by your Git server.
- **Docker agent** with the official Playwright image, so browsers and libraries are identical everywhere.
