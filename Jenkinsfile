// =====================================================================
// Jenkinsfile: the "recipe" Jenkins follows to build and test this project.
// It lives in the project root and is stored in Git with the code.
// Read docs/JENKINS_SETUP.md for the full beginner guide.
// =====================================================================

// A tiny helper: Windows machines use "bat", Mac/Linux machines use "sh".
// This lets the SAME Jenkinsfile work on any Jenkins computer.
def runCmd(String command) {
    if (isUnix()) {
        sh command
    } else {
        bat command
    }
}

pipeline {

    // "agent any" = run on any available Jenkins computer.
    agent any

    options {
        timestamps()                                  // time in front of every console line
        timeout(time: 30, unit: 'MINUTES')            // stop a stuck build after 30 minutes
        buildDiscarder(logRotator(numToKeepStr: '20')) // keep only the last 20 builds
        // IMPORTANT: both apps use ONE shared test account (one shared cart).
        // Two builds at the same time would disturb each other, so we run one at a time.
        disableConcurrentBuilds()
    }

    // Choices shown on the "Build with Parameters" page.
    parameters {
        choice(
            name: 'PROJECT',
            choices: ['all', 'client-app', 'eventhub-app'],
            description: 'Which tests to run. all = Suites 1-5, client-app = Suites 1-4, eventhub-app = Suite 5'
        )
    }

    // Uses the Node.js installation named "NodeJS-22" (set up in Manage Jenkins > Tools).
    tools {
        nodejs 'NodeJS-22'
    }

    // Settings that are NOT secret. Passwords are added later from Jenkins Credentials.
    environment {
        CI                      = 'true'   // makes playwright.config.ts use CI settings (retries, workers)
        PLAYWRIGHT_BROWSERS_PATH = '0'     // keep the downloaded browser inside the project folder
        CLIENT_BASE_URL         = 'https://rahulshettyacademy.com'
        CLIENT_API_URL          = 'https://rahulshettyacademy.com/api/ecom'
        EVENTHUB_BASE_URL       = 'https://eventhub.rahulshettyacademy.com'
        EVENTHUB_API_URL        = 'https://api.eventhub.rahulshettyacademy.com/api'
        EVENTHUB_DISPLAY_NAME   = 'Tony Stark'
    }

    // Optional: run automatically every weekday around 2 AM. Remove the // to switch it on.
    // triggers { cron('H 2 * * 1-5') }

    stages {

        stage('Get code') {
            steps {
                checkout scm   // download the project from Git
            }
        }

        stage('Install libraries') {
            steps {
                script {
                    // "npm ci" is the strict, repeatable install. It needs package-lock.json.
                    if (fileExists('package-lock.json')) {
                        runCmd('npm ci')
                    } else {
                        runCmd('npm install')
                    }
                }
            }
        }

        stage('Install browser') {
            steps {
                runCmd('npx playwright install chromium')
            }
        }

        stage('Type check') {
            steps {
                // If this fails the build turns YELLOW (unstable) but tests still run.
                catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
                    runCmd('npm run typecheck')
                }
            }
        }

        stage('Run tests') {
            steps {
                // Jenkins hands the passwords to the tests as hidden variables.
                // They never appear in the code or in the console log (shown as ****).
                withCredentials([
                    usernamePassword(credentialsId: 'client-app-credentials',
                                     usernameVariable: 'CLIENT_EMAIL',
                                     passwordVariable: 'CLIENT_PASSWORD'),
                    usernamePassword(credentialsId: 'eventhub-credentials',
                                     usernameVariable: 'EVENTHUB_EMAIL',
                                     passwordVariable: 'EVENTHUB_PASSWORD')
                ]) {
                    script {
                        def command = 'npx playwright test'
                        if (params.PROJECT != 'all') {
                            command += " --project=${params.PROJECT}"
                        }
                        runCmd(command)
                    }
                }
            }
        }
    }

    // "post" runs at the end, whether tests passed or failed.
    post {
        always {
            // 1) Show results inside Jenkins (the "Test Result" page and trend graph)
            junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
            // 2) Keep the HTML report, screenshots and traces so you can download them
            archiveArtifacts artifacts: 'playwright-report/**, test-results/**', allowEmptyArchive: true
        }
    }
}
