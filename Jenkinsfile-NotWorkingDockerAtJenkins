// =====================================================================
// Jenkinsfile.docker (OPTIONAL): same two parallel suite groups as the main Jenkinsfile,
// but each group runs INSIDE a Docker container built from our Dockerfile.
//
// Benefit: Chromium and the Linux libraries come from the Docker image. Nothing to install on
// the Jenkins computer except Docker itself (no "install Chromium once" step).
//
// Needs on the Jenkins computer: Docker installed and working for the Jenkins user,
// and the "Docker Pipeline" plugin (Manage Jenkins > Plugins). See docs/DOCKER.md, Part 8.
// To use it: open the job > Configure > set Script Path to  jenkins/Jenkinsfile.docker
// =====================================================================

pipeline {

    agent none

    options {
        timestamps()
        timeout(time: 40, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '20'))
        disableConcurrentBuilds()   // both apps share one test account. Prevents 2 builds of this same Jenkins job from running simultaneously
    }

    environment {
        CI                    = 'true'
        WORKERS               = '2'
        CLIENT_BASE_URL       = 'https://rahulshettyacademy.com'
        CLIENT_API_URL        = 'https://rahulshettyacademy.com/api/ecom'
        EVENTHUB_BASE_URL     = 'https://eventhub.rahulshettyacademy.com'
        EVENTHUB_API_URL      = 'https://api.eventhub.rahulshettyacademy.com/api'
        EVENTHUB_DISPLAY_NAME = 'Tony Stark'
    }

    stages {
        stage('Run suites in parallel (Docker)') {
            parallel {

                stage('Client App (Suites 1-4)') {
                    // Jenkins builds the image from our Dockerfile, then runs the steps inside it.
                    // Docker remembers unchanged steps, so repeat builds are fast.
                    agent {
                        dockerfile {
                            filename 'Dockerfile'
                            args '--ipc=host -e HOME=/tmp'   // memory for Chromium, writable home folder
                        }
                    }
                    environment {
                        PLAYWRIGHT_HTML_REPORT = 'playwright-report-client-app'
                        JUNIT_REPORT_PATH      = 'test-results/junit.xml'
                    }
                    steps {
                        // The workspace (our project) is shown inside the container; install its libraries.
                        // The browser is already in the image, so nothing is downloaded here.
                        sh 'if [ -f package-lock.json ]; then npm ci; else npm install; fi'
                        withCredentials([
                            usernamePassword(credentialsId: 'client-app-credentials',
                                             usernameVariable: 'CLIENT_EMAIL',
                                             passwordVariable: 'CLIENT_PASSWORD'),
                            usernamePassword(credentialsId: 'eventhub-credentials',
                                             usernameVariable: 'EVENTHUB_EMAIL',
                                             passwordVariable: 'EVENTHUB_PASSWORD')
                        ]) {
                            sh 'npx playwright test --project=client-app'
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'test-results/junit-client-app.xml'
                            archiveArtifacts artifacts: 'playwright-report-client-app/**', allowEmptyArchive: true
                        }
                    }
                }

                stage('EventHub (Suite 5)') {
                    agent {
                        dockerfile {
                            filename 'Dockerfile'
                            args '--ipc=host -e HOME=/tmp'
                        }
                    }
                    environment {
                        PLAYWRIGHT_HTML_REPORT = 'playwright-report-eventhub'
                    }
                    steps {
                        sh 'if [ -f package-lock.json ]; then npm ci; else npm install; fi'
                        withCredentials([
                            usernamePassword(credentialsId: 'client-app-credentials',
                                             usernameVariable: 'CLIENT_EMAIL',
                                             passwordVariable: 'CLIENT_PASSWORD'),
                            usernamePassword(credentialsId: 'eventhub-credentials',
                                             usernameVariable: 'EVENTHUB_EMAIL',
                                             passwordVariable: 'EVENTHUB_PASSWORD')
                        ]) {
                            sh 'npx playwright test --project=eventhub-app'
                        }
                    }
                    post {
                        always {
                            junit allowEmptyResults: true, testResults: 'test-results/junit-eventhub.xml'
                            archiveArtifacts artifacts: 'playwright-report-eventhub/**', allowEmptyArchive: true
                        }
                    }
                }
            }
        }
    }
}
