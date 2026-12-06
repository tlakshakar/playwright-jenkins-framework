# Docker for this Playwright framework: a beginner's guide

> **Honest note:** this setup was written without Docker available in the authoring environment, so it has not been run. Treat the first build as a calibration run and use the troubleshooting table (Part 9) if something differs.

## Part 1: What is Docker? (in simple words)

**The problem.** "It works on my computer!" A test passes on yours and fails on Jenkins, because the two computers have different Node.js versions, different browsers, different missing libraries.

**The idea.** Docker puts your tests **and everything they need** (the operating system pieces, Node.js, libraries, the browser) into one sealed box. The box runs the same way on your laptop, your colleague's laptop and Jenkins.

Think of a **lunchbox**: the food, the spoon and the napkin are all packed together. It does not matter which desk you open it at.

### The five words you need

| Word | Everyday meaning | In our project |
|---|---|---|
| **Image** | A frozen, ready-to-eat meal. A snapshot that never changes | Linux + Node.js + our libraries + Chromium |
| **Dockerfile** | The recipe for making the image | `Dockerfile` in the project root |
| **Container** | The meal being eaten: a running copy of an image. Disposable, you can start many | One test run |
| **Volume** | A shared drawer between your computer and the container | The results folder, the `.env` file |
| **Docker Compose** | A "start these containers together" menu | `docker-compose.yml` |

```
 Dockerfile  --build-->  Image  --run-->  Container 1 (Client tests)
 (recipe)               (frozen meal)     Container 2 (EventHub tests)   <- both at the same time
```

### Why use it for our tests?

| Benefit | What it means for us |
|---|---|
| **Same everywhere** | Same OS, Node.js and Chromium on every computer |
| **Nothing to install on Jenkins agents** | No "install Chromium once" step. The browser is inside the image |
| **Clean every time** | Each run starts fresh. No leftovers from old runs |
| **Easy parallel runs** | Two containers = two independent test machines |
| **Easy onboarding** | New teammate installs Docker, runs one command |

### What Docker does NOT do
- It does not make tests faster by itself.
- You cannot watch a visible browser (`--headed`) inside a container. Use the HTML report and traces, or run locally without Docker when debugging.

---

## Part 2: Install Docker (one time)

### Windows
1. Go to **https://www.docker.com/products/docker-desktop/** and download **Docker Desktop**.
2. Run the installer. Keep **Use WSL 2** ticked. Restart the computer if asked.
3. Start **Docker Desktop** and wait until it says it is running (whale icon in the taskbar).
4. If it complains that virtualization is off, enable "Virtualization" in the computer's BIOS (your IT team can help).

### Mac
Install **Docker Desktop for Mac** from the same page and start it.

### Linux
Install Docker Engine and the Compose plugin for your distribution from **https://docs.docker.com/engine/install/**.

### Check it works
Open a terminal and type:
```
docker --version
docker compose version
docker run hello-world
```
The last command downloads a tiny test image and prints a "Hello from Docker!" message. If you see it, Docker works.

> Use **Linux containers** (the default). Do not switch Docker Desktop to Windows containers.

---

## Part 3: The files we added

```
playwright-oop-framework/
|-- Dockerfile              <- the recipe for the test machine
|-- .dockerignore           <- files that must NOT go into the image (passwords, old reports)
|-- docker-compose.yml      <- starts the containers and shares folders
|-- jenkins/Jenkinsfile.docker  <- optional: Jenkins runs the tests in Docker
|-- docker-output/          <- (created on first run) results and reports from containers
```
`package.json` also got shortcut commands (Part 5).

### The Dockerfile, line by line

| Line | What it does, in simple words |
|---|---|
| `FROM node:22-bookworm-slim` | Start from a small Linux that already has Node.js 22 |
| `WORKDIR /app` | Work inside the folder `/app` in the box |
| `ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright CI=true` | Say where the browser lives, and use CI settings |
| `COPY package.json package-lock.json* ./` | Copy only the list of libraries first |
| `RUN ... npm ci` | Install the libraries |
| `RUN npx playwright install --with-deps chromium` | Install Chromium **and** the Linux libraries it needs. Done once, at build time |
| `COPY . .` | Copy our tests and code |
| `CMD ["npx","playwright","test"]` | What to do when the container starts |

**Why this order?** Docker remembers each step. Libraries and the browser rarely change, so they come first and are reused. Tests change daily, so they are copied last. When you edit a test, only the last step repeats and the rebuild takes seconds.

### The .dockerignore file
It lists what must stay out of the image. The most important entry is `.env`. **Passwords must never be baked into an image.** Anyone who gets the image would get the passwords.

### The docker-compose.yml file

| Service | What it runs |
|---|---|
| `client-tests` | Client app tests (Suites 1-4) |
| `eventhub-tests` | EventHub tests (Suite 5) |
| `all-tests` | Everything in one container (starts only when you ask) |

Important lines:

| Line | Meaning |
|---|---|
| `build: .` | Build the image from the Dockerfile in this folder |
| `command: [...--project=client-app]` | What this container runs |
| `ipc: host` and `init: true` | Stops random Chromium crashes caused by too little shared memory |
| `./.env:/app/.env:ro` | Show your `.env` file inside the container, read-only. The framework reads it exactly as it does on your computer |
| `./docker-output/...:/app/...` | Shared drawers. Reports written inside appear in `docker-output/` on your computer |

---

## Part 4: Run your first tests in Docker

### Step 1: Make sure `.env` exists
The file `.env` must be in the project root (it already is if you ran tests before). If it is missing, Docker would create an empty folder with that name. Copy `.env.example` to `.env` and fill it in first.

### Step 2: Build the image (first time takes 3 to 8 minutes)
```
npm run docker:build
```
Docker downloads Linux and Node.js, installs libraries, and installs Chromium. Later builds are much faster.

### Step 3: Run both groups at the same time
```
npm run docker:test
```
Two containers start together and their logs are mixed in one window, each line starting with the container name (`client-tests-1`, `eventhub-tests-1`).

### Step 4: Open the reports
| Group | Report |
|---|---|
| Client app | `docker-output/client/playwright-report-client-app/index.html` |
| EventHub | `docker-output/eventhub/playwright-report-eventhub/index.html` |

Double-click the file, or run:
```
npx playwright show-report docker-output/client/playwright-report-client-app
```

### Step 5: Clean up
```
npm run docker:clean
```

---

## Part 5: Commands you will use

| I want to... | Type |
|---|---|
| Build or rebuild the image | `npm run docker:build` |
| Run both groups in parallel | `npm run docker:test` |
| Run only Client app tests | `npm run docker:test:client` |
| Run only EventHub tests | `npm run docker:test:eventhub` |
| Run everything in one container | `npm run docker:test:all` |
| Stop and remove containers | `npm run docker:clean` |
| Run ONE test by name | `docker compose run --rm all-tests npx playwright test -g "wrong password"` |
| Open a shell inside the machine (to explore) | `docker compose run --rm all-tests bash` |
| List images | `docker images` |
| List running containers | `docker ps` |
| Free disk space from old images | `docker image prune` |

**After you change test or page code**, rebuild with `npm run docker:build` (takes seconds thanks to the cache), then run again. `npm run docker:test` already rebuilds first.

---

## Part 6: How a test run works inside Docker

![Playwright Docker Execution Flow](assets/playwright-docker-flow.png)
Inside the container, the framework behaves exactly as before: `TestConfig` reads `.env`, fixtures log in through the API, page objects drive Chromium. Docker only changes **where** it runs.


## Part 7: Safety rules

1. **Never copy `.env` into an image.** `.dockerignore` blocks it. It is passed in when the container starts.
2. **Never push images with passwords to a public registry.**
3. **Keep the `.env` file out of Git** (already in `.gitignore`).
4. **The cart is shared per account.** Both containers use the same test account. This is safe because only Suite 3 touches the cart and it stays inside one container. Do not run two copies of `client-tests` at the same time.

---

## Part 8: Using Docker in Jenkins (optional)

You have two choices:

| | Main `Jenkinsfile` | `jenkins/Jenkinsfile.docker` |
|---|---|---|
| Where tests run | Directly on the Jenkins node | Inside a Docker container on the node |
| Chromium | Installed once by hand on every node (Step 3.4 of `JENKINS_SETUP.md`) | Already inside the image |
| Needs on the node | Git, Node (via plugin), Chromium | Docker only |
| Best for | Simple setups, one machine | Several agents, identical environments |

### What the Docker version needs
1. **Docker** installed on the Jenkins computer, and the user running Jenkins allowed to use it.
   - Linux: add the `jenkins` user to the `docker` group, then restart Jenkins.
   - Windows: Docker Desktop must be running, and the Jenkins service account must be able to reach it. This is the most common stumbling block. If it fights you, run Jenkins builds on a Linux agent instead.
2. The **Docker Pipeline** plugin: **Manage Jenkins** > **Plugins** > **Available plugins** > search "Docker Pipeline" > Install.
3. The same two Credentials as before (`client-app-credentials`, `eventhub-credentials`).

### How to switch
1. Commit and push `Dockerfile` and `jenkins/Jenkinsfile.docker`.
2. Open the job > **Configure** > **Pipeline** > set **Script Path** to `jenkins/Jenkinsfile.docker` > **Save**.
3. Click **Build Now**. The first build is slow because it builds the image. Later builds reuse Docker's cache.

### What it does
Each stage (`Client App`, `EventHub`) uses `agent { dockerfile { ... } }`. Jenkins builds the image from our `Dockerfile`, runs the stage inside it, installs the project libraries into the workspace, and runs the tests. The browser comes from the image. Passwords arrive as hidden variables from Jenkins Credentials. Results and reports are published exactly like before, and the two stages still appear side by side in the pipeline view.

---

## Part 9: Troubleshooting

| What you see | What to do |
|---|---|
| `docker: command not found` | Docker is not installed or not on the PATH. Redo Part 2 and open a new terminal |
| `Cannot connect to the Docker daemon` | Docker Desktop is not running. Start it and wait for "running" |
| Build fails while downloading | Internet or proxy problem. Retry; at work ask IT about the proxy for Docker |
| `Missing setting "CLIENT_EMAIL"` | The `.env` file is empty or was missing when you started (Docker made a folder called `.env`). Delete that folder, recreate the file, run again |
| Chromium crashes or "Target closed" | Keep `ipc: host` in `docker-compose.yml` (already set). Close other heavy programs |
| Results folder is owned by root (Linux) | The container writes as root. Run `sudo chown -R $USER docker-output` |
| Old code runs after you edited a test | Rebuild: `npm run docker:build` |
| Playwright version and browser mismatch | Rebuild without cache: `docker compose build --no-cache`. The image installs the browser for whatever version `npm` installed, so they match after a clean build |
| Build is slow every time | Make sure `.dockerignore` exists (it excludes `node_modules` and reports from the upload) |
| `no space left on device` | `docker image prune -a` and `docker builder prune` |
| Jenkins: `docker: not found` in a stage | Docker is not installed on that node |
| Jenkins: `permission denied ... docker.sock` | The Jenkins user is not allowed to use Docker (Part 8, point 1) |
| Jenkins: `EACCES` writing npm cache | The stage's `args` must keep `-e HOME=/tmp` |
| EventHub tests fail | Locators and API paths still need checking against the live app (`EventHubLoginPage.ts`, `EventHubHomePage.ts`, `EventHubApi.ts`) |

---

## Part 10: Quick summary

1. **Docker** = a sealed box with your tests and everything they need.
2. **Dockerfile** = the recipe. **Image** = the finished box. **Container** = one running box.
3. **Compose** = starts several boxes together. Ours start the two test groups in parallel.
4. Passwords stay outside the image and are shown to the container only when it runs.
5. Build once with `npm run docker:build`, run with `npm run docker:test`, read reports in `docker-output/`.
6. In Jenkins, use `jenkins/Jenkinsfile.docker` to run the same boxes automatically.
