# =====================================================================
# Dockerfile: the RECIPE that builds the "test machine" (called an image).
# It contains: Linux + Node.js + our project libraries + the Chromium browser.
# Anyone who builds this recipe gets exactly the same test machine.
# Read docs/DOCKER.md for the beginner guide.
# =====================================================================
#
# #1 - Picks the starting base image—a lightweight version of Debian Linux ("Bookworm") that already includes Node.js 22.
# #2 - Sets /app as the working directory inside the container. It opens a folder named /app and tells every following command to run inside it (creating the folder if it does not exist).
# #3 - Saves default settings so the browser lives in a known spot and tests run in strict "automated check" mode.
# #4 - Copies package.json (and package-lock.json if present) into /app, then installs Node dependencies
# #5 - Installs the headless/real browser Playwright needs plus system helper libraries during image build time
# #6 - copies all your actual test files and project code into the container now that the heavy setup is done
# #7 - Once the container boots up, its default job is to run your Playwright test suite.

# 1) Start from a small ready-made Linux that already has Node.js 22.
FROM node:22-bookworm-slim

# 2) All our files will live in the folder /app inside the image.
WORKDIR /app

# 3) Settings that are the same for every run.
#    PLAYWRIGHT_BROWSERS_PATH = where the browser is stored inside the image. It tells Playwright where to save downloaded browser binaries.
#    CI=true = use the CI settings of playwright.config.ts (retries, forbidOnly).
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    CI=true

# 4) Copy ONLY the library lists first, then install the libraries.
#    Docker remembers ("caches") this step. If you change a test file later,
#    Docker does NOT reinstall everything. It only repeats the steps below this line.
COPY package.json package-lock.json* ./
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# 5) Install the Chromium browser AND the Linux libraries it needs. This happens ONE time,
#    while the image is built, never while the tests run.
RUN npx playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/*

# 6) Now copy the rest of the project (tests, pages, config). .dockerignore keeps secrets out.
COPY . .

# 7) What the machine does when it starts, unless we say otherwise.
CMD ["npx", "playwright", "test"]
