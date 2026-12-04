// =====================================================================
// Jenkinsfile (SHARDED version)
// Splits the tests into groups ("shards"), runs every shard on its own
// Jenkins executor AT THE SAME TIME, then merges the results into ONE report.
// Read docs/SHARDING.md (idea + timings) and docs/JENKINS_SETUP.md (Jenkins setup).
// =====================================================================

// Windows machines use "bat", Mac/Linux machines use "sh".
def runCmd(String command) {
    if (isUnix()) {
        sh command
    } else {
        bat command
    }
}

// Install the project's libraries (and optionally the test browser).
def installDependencies(boolean withBrowser) {
    if (fileExists('package-lock.json')) {
        runCmd('npm ci')            // strict, repeatable install
    } else {
        runCmd('npm install')
    }
    if (withBrowser) {
        runCmd('npx playwright install chromium')
    }
}

pipeline {

    // No single computer for the whole pipeline.
    // Each shard asks Jenkins for its OWN executor (see the "node { }" block below).
    agent none

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        // Both apps use ONE shared test account (one shared cart).
        // Two BUILDS at the same time would disturb each other, so only one build runs at a time.
        // (Shards of the SAME build are fine: only Suite 3 touches the cart.)
        disableConcurrentBuilds()
    }

    parameters {
        choice(
            name: 'SHARDS',
            choices: ['5', '4', '3', '2', '1'],
            description: 'How many groups to split the tests into. We have 5 test files, so more than 5 gives no extra speed. 1 = no splitting.'
        )
        choice(
            name: 'PROJECT',
            choices: ['all', 'client-app', 'eventhub-app'],
            description: 'Which tests to run. all = Suites 1-5, client-app = Suites 1-4, eventhub-app = Suite 5'
        )
    }

    environment {
        CI                       = 'true'  // CI settings in playwright.config.ts (retries, forbidOnly)
        WORKERS                  = '1'     // browsers per shard. Several shards already run side by side
        PLAYWRIGHT_BROWSERS_PATH = '0'     // keep the downloaded browser inside the project folder
        CLIENT_BASE_URL          = 'https://rahulshettyacademy.com'
        CLIENT_API_URL           = 'https://rahulshettyacademy.com/api/ecom'
        EVENTHUB_BASE_URL        = 'https://eventhub.rahulshettyacademy.com'
        EVENTHUB_API_URL         = 'https://api.eventhub.rahulshettyacademy.com/api'
        EVENTHUB_DISPLAY_NAME    = 'Tony Stark'
    }

    // Optional nightly run on weekdays. Remove the // to switch it on.
    // triggers { cron('H 2 * * 1-5') }

    stages {
        stage('Sharded test run') {
            steps {
                script {
                    def total = params.SHARDS.toInteger()

                    // ---------- 1) Build one "branch" per shard ----------
                    def branches = [:]
                    for (int i = 1; i <= total; i++) {
                        def shard = i   // keep this branch's own number
                        branches["Shard ${shard} of ${total}"] = {
                            node {      // get a free executor with its OWN workspace folder
                                nodejs('NodeJS-22') {
                                    checkout scm
                                    // Remove results left over from an older build
                                    dir('blob-report') { deleteDir() }
                                    dir('test-results') { deleteDir() }
                                    installDependencies(true)

                                    withCredentials([
                                        usernamePassword(credentialsId: 'client-app-credentials',
                                                         usernameVariable: 'CLIENT_EMAIL',
                                                         passwordVariable: 'CLIENT_PASSWORD'),
                                        usernamePassword(credentialsId: 'eventhub-credentials',
                                                         usernameVariable: 'EVENTHUB_EMAIL',
                                                         passwordVariable: 'EVENTHUB_PASSWORD')
                                    ]) {
                                        // If tests fail we still continue, so results are saved and merged.
                                        catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                                            def command = "npx playwright test --shard=${shard}/${total} --reporter=blob"
                                            if (params.PROJECT != 'all') {
                                                command += " --project=${params.PROJECT}"
                                            }
                                            runCmd(command)
                                        }
                                    }
                                    // Keep this shard's result file for the merge step
                                    stash name: "blob-${shard}", includes: 'blob-report/**', allowEmpty: true
                                }
                            }
                        }
                    }

                    // ---------- 2) Run all branches at the same time ----------
                    parallel branches

                    // ---------- 3) Merge all shard results into ONE report ----------
                    stage('Merge reports') {
                        node {
                            nodejs('NodeJS-22') {
                                checkout scm
                                dir('all-blob-reports') { deleteDir() }
                                dir('playwright-report') { deleteDir() }
                                dir('test-results') { deleteDir() }
                                installDependencies(false)   // no browser needed to merge

                                for (int i = 1; i <= total; i++) {
                                    def shard = i
                                    dir('all-blob-reports') {
                                        try {
                                            unstash "blob-${shard}"
                                        } catch (err) {
                                            echo "No results came back from shard ${shard}"
                                        }
                                    }
                                }

                                runCmd('npx playwright merge-reports --config=merge.config.ts ./all-blob-reports/blob-report')

                                // Small quality check. A problem makes the build yellow, not red.
                                catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
                                    runCmd('npm run typecheck')
                                }

                                junit allowEmptyResults: true, testResults: 'test-results/junit.xml'
                                archiveArtifacts artifacts: 'playwright-report/**', allowEmptyArchive: true
                            }
                        }
                    }
                }
            }
        }
    }
}
