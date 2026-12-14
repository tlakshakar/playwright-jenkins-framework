// =====================================================================
// Jenkinsfile: TWO suite groups running IN PARALLEL, each in its own stage on its own node.
//
//   Client App (Suites 1-4)   |   EventHub (Suite 5)
//   ---- own node, own log ---+--- own node, own log ----
//
// In Jenkins open the build > "Pipeline Overview" (Pipeline Graph View plugin).
// You will see the two stages side by side. Click one to read ITS log.
// Read docs/PARALLEL_SUITES.md for the full guide.
//
// The older "shards" pipeline is kept in jenkins/Jenkinsfile.sharded.
// =====================================================================

// Windows machines use "bat", Mac/Linux machines use "sh".
// Creates a helper function that runs a shell command passed into it
def runCmd(String command) {
    if (isUnix()) {
        sh command
    } else {
        bat command
    }
}

// Install the project's libraries. Chromium is NOT downloaded here: it is installed once by hand
// on every Jenkins node (docs/JENKINS_SETUP.md, Step 3.4). Tick INSTALL_BROWSER only in special cases.
// Creates a helper function to install project packages, optionally downloading Chromium too.
def installDependencies(boolean withBrowser) {
    if (fileExists('package-lock.json')) {
        runCmd('npm ci')
    } else {
        runCmd('npm install')
    }
    if (withBrowser) {
        runCmd('npx playwright install chromium')
    }
}

// Everything ONE group does on ITS node. Both stages below call this same function,
// only the Playwright arguments and the report folder differ.
// A reusable function that runs one group of Playwright tests on its own node
def runSuiteGroup(String playwrightArgs) {
    def reportFolder = env.PLAYWRIGHT_HTML_REPORT   // set per stage (see "environment" below)

    echo "This group runs on node: ${env.NODE_NAME}"   // Prints which Jenkins machine/node is running this group.

    nodejs('NodeJS-22') {                       // Uses the NodeJS-22 tool setup
        checkout scm                            // Downloads/updates the Git repository code in the workspace
        // Remove results left over from an older build on this node
        dir('test-results') { deleteDir() }
        dir(reportFolder) { deleteDir() }

        installDependencies(params.INSTALL_BROWSER) // Installs npm packages, and only installs Chromium if you ticked INSTALL_BROWSER.
        runCmd('node scripts/check-browser.js')   // stops with a clear message if Chromium is missing

        try {
            // Jenkins hands the passwords to the tests as hidden variables (shown as **** in logs)
            withCredentials([
                usernamePassword(credentialsId: 'client-app-credentials',
                                 usernameVariable: 'CLIENT_EMAIL',
                                 passwordVariable: 'CLIENT_PASSWORD'),
                usernamePassword(credentialsId: 'eventhub-credentials',
                                 usernameVariable: 'EVENTHUB_EMAIL',
                                 passwordVariable: 'EVENTHUB_PASSWORD')
            ]) {
                runCmd("npx playwright test ${playwrightArgs}")
            }
        } finally {
            // Runs even when tests fail, so results are always published.
            junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
            archiveArtifacts artifacts: "${reportFolder}/**", allowEmptyArchive: true
        }
    }
}

pipeline {

    // No single computer for the whole pipeline. Each stage below picks its own node.
    // Does not lock the entire pipeline onto one machine upfront; each stage chooses its own node
    agent none

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        // Both apps use ONE shared test account. Two BUILDS at the same time could disturb each other.
        disableConcurrentBuilds()
    }

    parameters {
        booleanParam(
            name: 'INSTALL_BROWSER',
            defaultValue: false,
            description: 'Leave UNTICKED. Chromium is already installed on every Jenkins node. Tick only after the Playwright version in package.json changed.'
        )
    }

    environment {
        CI                    = 'true'   // CI settings in playwright.config.ts (retries, forbidOnly). Tells Playwright it is running in CI mode.
        WORKERS               = '2'      // browsers at the same time inside ONE group
        CLIENT_BASE_URL       = 'https://rahulshettyacademy.com'
        CLIENT_API_URL        = 'https://rahulshettyacademy.com/api/ecom'
        EVENTHUB_BASE_URL     = 'https://eventhub.rahulshettyacademy.com'
        EVENTHUB_API_URL      = 'https://api.eventhub.rahulshettyacademy.com/api'
        EVENTHUB_DISPLAY_NAME = 'Tony Stark'
    }

    // Optional nightly run on weekdays. Remove the // to switch it on.
    // triggers { cron('H 2 * * 1-5') }

    stages {
        stage('Run suites in parallel') {
            parallel {

                // ---------------- Group 1 ----------------
                stage('Client App (Suites 1-4)') {
                    // "agent any" = any free node.
                    // To force a specific node, replace it with:  agent { label 'client-node' }
                    agent any
                    environment {
                        PLAYWRIGHT_HTML_REPORT = 'playwright-report-client-app'
                    }
                    steps {
                        script {
                            runSuiteGroup('--project=client-app')
                        }
                    }
                }

                // ---------------- Group 2 ----------------
                stage('EventHub (Suite 5)') {
                    // To force a specific node, replace it with:  agent { label 'eventhub-node' }
                    agent any
                    environment {
                        PLAYWRIGHT_HTML_REPORT = 'playwright-report-eventhub'
                    }
                    steps {
                        script {
                            runSuiteGroup('--project=eventhub-app')
                        }
                    }
                }
            }
        }
    }
}
