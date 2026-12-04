# Two suites in parallel, each on its own node, each visible in Jenkins

## 1. What you get

```
                       Run suites in parallel
          +--------------------------------------------------+
          |                                                  |
   Client App (Suites 1-4)                        EventHub (Suite 5)
   - own node                                     - own node
   - own console log                              - own console log
   - own HTML report                              - own HTML report
   - own test results                             - own test results
          |                                                  |
          +--------------------------------------------------+
```

Both groups start at the same moment. Each shows up as its own box in the Jenkins pipeline view. You click a box to read only that group's log, see which node ran it, and download its report.

> **Which "2 suites" did I pick?** The framework has 5 suite files in 2 apps, so I split by app: **Client App (Suites 1-4)** and **EventHub (Suite 5)**. Section 5 shows how to choose any other two groups.

## 2. How to see the two groups in Jenkins

### Install the viewer plugin (one time)
The classic **Stage View** table does **not** draw parallel branches separately. The **Pipeline Graph View** plugin does.

1. **Manage Jenkins** > **Plugins** > **Available plugins**
2. Search **Pipeline Graph View**, tick it, **Install**, restart if asked.

### Open a build
1. Open the job, click a build number (for example **#5**).
2. Click **Pipeline Overview** (some versions call it **Pipeline Graph**) on the left.
3. You will see **Run suites in parallel** with two boxes side by side.
4. Click **Client App (Suites 1-4)** to read its log. Click **EventHub (Suite 5)** for the other.
5. The first line of each log says `This group runs on node: <node name>`.

| Colour | Meaning |
|---|---|
| Green | All tests of that group passed |
| Red | At least one test in that group failed. The other group still finishes |
| Blue / moving | Running |

### Where are the results?
| I want to see | Go to |
|---|---|
| Live log of one group | Pipeline Overview > click the group |
| Which node ran it | First line of that group's log |
| Pass/fail list of ALL tests | Build page > **Test Result** (client tests and eventhub tests are listed by file name) |
| Full HTML report with screenshots and traces | Build page > **Build Artifacts** > `playwright-report-client-app` or `playwright-report-eventhub` > `index.html` |

## 3. How the Jenkinsfile is built (so you can edit it)

| Part | What it means |
|---|---|
| `agent none` | No single computer for the whole job |
| `stage('Run suites in parallel') { parallel { ... } }` | Everything inside `parallel` starts together |
| `stage('Client App (Suites 1-4)')` and `stage('EventHub (Suite 5)')` | The two boxes you see in Jenkins. The text in quotes is the box name |
| `agent any` (inside each stage) | Each stage asks Jenkins for its own free node |
| `environment { PLAYWRIGHT_HTML_REPORT = ... }` | Gives each group its own report folder so they do not overwrite each other |
| `runSuiteGroup('--project=client-app')` | Does the work of ONE group: get code, install libraries, check Chromium, run the tests, publish results |
| `finally { junit ...; archiveArtifacts ... }` | Publishes results even when tests fail |

## 4. Make the two groups run on two DIFFERENT machines (nodes)

If you only have one Jenkins computer, `agent any` already gives each group its own **executor** (a separate worker slot) and its own workspace folder. They run in parallel on the same machine. Make sure **Number of executors** is at least 2 (Manage Jenkins > Nodes > Built-In Node > Configure).

To use two real, separate nodes:

### 4.1 Create the nodes (agents)
1. **Manage Jenkins** > **Security** > **Agents** > set **TCP port for inbound agents** to **Random** > Save (needed once so agents can connect).
2. **Manage Jenkins** > **Nodes** > **New Node**.
3. Name: `client-node`. Choose **Permanent Agent**. Create.
4. Fill in:
   - **Number of executors:** 2
   - **Remote root directory:** a folder on that machine, for example `C:\jenkins-client-node`
   - **Labels:** `client-node`
   - **Launch method:** Launch agent by connecting it to the controller
5. Save. The node page shows a command like `java -jar agent.jar -url ... -secret ... -name client-node`. Run it on the agent machine (Java must be installed there). Download `agent.jar` from the same page.
6. Repeat for `eventhub-node` (label `eventhub-node`).

### 4.2 Prepare each node once
Each node needs:
- **Git** installed
- **Chromium** installed once, with the same setup as **Step 3.4 in `JENKINS_SETUP.md`**. Also add the `PLAYWRIGHT_BROWSERS_PATH` setting to that node (Nodes > the node > Configure > **Node Properties** > **Environment variables**).
- Internet access (Node.js is downloaded automatically through the NodeJS plugin)

### 4.3 Tell the stages which node to use
In the `Jenkinsfile`, change the line `agent any` in each stage:

```groovy
stage('Client App (Suites 1-4)') {
    agent { label 'client-node' }
    ...
stage('EventHub (Suite 5)') {
    agent { label 'eventhub-node' }
    ...
```
Commit and push. The next build runs each group on its own machine, and the log's first line shows the node name.

## 5. Choose different groups

Each stage passes arguments to Playwright. Change them to pick other tests.

| I want | Put in `runSuiteGroup('...')` |
|---|---|
| All Client app tests | `--project=client-app` |
| All EventHub tests | `--project=eventhub-app` |
| Only Suite 1 (login) | `tests/client/01-login.spec.ts` |
| Suites 1 and 2 | `tests/client/01-login.spec.ts tests/client/02-products.spec.ts` |
| Suites 3 and 4 | `tests/client/03-cart-checkout.spec.ts tests/client/04-orders.spec.ts` |
| Tests with a word in the title | `-g "wrong password"` |

Example: Group 1 = Suites 1 and 2, Group 2 = Suites 3 and 4:
```groovy
runSuiteGroup('tests/client/01-login.spec.ts tests/client/02-products.spec.ts')   // stage 1
runSuiteGroup('tests/client/03-cart-checkout.spec.ts tests/client/04-orders.spec.ts')   // stage 2
```
Rename the stage titles to match (the text after the word `stage(`). The titles are what you see in Jenkins.

**Rule:** only Suite 3 (cart) changes the shared cart. Keep it in only one group, otherwise two groups could disturb each other.

## 6. Need more than two groups?
Copy one whole `stage('...') { ... }` block inside `parallel { }`, give it a new title, a new `PLAYWRIGHT_HTML_REPORT` folder name, and its own Playwright arguments. For a split that adjusts itself automatically, see **`SHARDING.md`** and `jenkins/Jenkinsfile.sharded`.

## 7. Troubleshooting

| What you see | What to do |
|---|---|
| Only one box in the view, no parallel boxes | Install the **Pipeline Graph View** plugin (Section 2). The old Stage View does not show parallel branches |
| One group waits "waiting for next available executor" | Raise executors to 2 or more, or add the second node |
| `There are no nodes with the label 'client-node'` | The node does not exist, is offline, or its label is spelled differently |
| `Chromium is NOT installed on this computer` | Install Chromium once on THAT node (Step 3.4), or run once with **INSTALL_BROWSER** ticked |
| `Could not find credentials entry` | Credentials IDs must be exactly `client-app-credentials` and `eventhub-credentials` |
| Both reports have the same name | Each stage needs its own `PLAYWRIGHT_HTML_REPORT` value |
| Client group fails, EventHub is green | Correct behaviour: groups are independent. Open the failed group's log |
| EventHub group fails | Its locators and API paths need checking against the live app (`EventHubLoginPage.ts`, `EventHubHomePage.ts`, `EventHubApi.ts`) |
