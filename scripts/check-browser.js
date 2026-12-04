// Checks that the Chromium browser is already installed on THIS computer.
// Jenkins runs it once per build. It prints a clear message instead of a confusing test error.
const fs = require('fs');
const { chromium } = require('@playwright/test');

const executable = chromium.executablePath();

if (!executable || !fs.existsSync(executable)) {
  console.error('------------------------------------------------------------');
  console.error('Chromium is NOT installed on this computer (or the version does not match).');
  console.error('Expected it here: ' + executable);
  console.error('Fix: install it once (see docs/JENKINS_SETUP.md, Step 3.4),');
  console.error('or run this build once with the INSTALL_BROWSER box ticked.');
  console.error('------------------------------------------------------------');
  process.exit(1);
}

console.log('Chromium found: ' + executable);
