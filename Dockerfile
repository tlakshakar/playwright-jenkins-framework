# =====================================================================
# Dockerfile: the RECIPE that builds the "test machine" (called an image).
# It contains: Linux + Node.js + our project libraries + the Chromium browser.
# Anyone who builds this recipe gets exactly the same test machine.
# Read docs/DOCKER.md for the beginner guide.
# =====================================================================

# 1) Start from a small ready-made Linux that already has Node.js 22.
FROM node:22-bookworm-slim

# 2) All our files will live in the folder /app inside the image.
# The main working folder inside the container, like opening your project folder.
WORKDIR /app

# 3) Settings that are the same for every run.
#    PLAYWRIGHT_BROWSERS_PATH = where the browser is stored inside the image.
#    CI=true = use the CI settings of playwright.config.ts (retries, forbidOnly)., Tell your test runner it is running in an automated CI mode (for example, turning on retries or strict CI rules in your Playwright config).
# Tell Playwright where to save downloaded browsers inside the container.
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    CI=true

# 4) Copy ONLY the library lists first, then install the libraries. Copy only the dependency list files first.
#    Docker remembers ("caches") this step. If you change a test file later,
#    Docker does NOT reinstall everything. It only repeats the steps below this line.
# We are copying package.json and package-lock.json from our local project into the /app directory inside the image.
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# 5) Install the Chromium browser AND the Linux libraries it needs. This happens ONE time,
#    while the image is built, never while the tests run.
# Install all project libraries. Docker saves ("caches") this step so if you only edit a test later, it skips reinstalling libraries and builds much faster.
# 
# Downloads the Chromium browser and installs all the Linux system tools/libraries Chromium needs to work. If the install worked (&&), it deletes saved Linux package lists that are no longer needed (rm -rf ...), saving space in your final Docker image.
RUN npx playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/*

# 6) Now copy the rest of the project (tests, pages, config). .dockerignore keeps secrets out.
# Copy the rest of your project (tests, page objects, config, test-data, playwright configuration, other framework files) into /app
COPY . .

# 7) What the machine does when it starts, unless we say otherwise.
CMD ["npx", "playwright", "test"]
