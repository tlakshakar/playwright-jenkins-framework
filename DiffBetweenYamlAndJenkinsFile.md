## GitHub Actions (YAML File)
Think of a YAML workflow file as a to-do checklist stored inside your GitHub folder (`.github/workflows/`).

`on (When to start)`: The trigger that wakes up the checklist—like "every time someone pushes code or opens a pull request to main."

`jobs (The work packages)`: A task or group of tasks to do, such as running tests.

`runs-on (Which computer does it)`: A fresh virtual machine spun up for you—like `ubuntu-latest`—that starts clean each time.

`steps (The checklist items, one by one)`:

- `uses`: borrows a pre-built helper made by someone else (like checking out your code or setting up Node.js).

- `run`: runs a normal terminal command yourself (like npm ci or npx playwright test).

`Reports/Artifacts`: At the end, you save the test report so you can download and view it even if a test failed.

## Jenkins (`Jenkinsfile`)
Think of a `Jenkinsfile` as a recipe script in your repository that tells a Jenkins server how to cook your build and tests.

- **Where it runs**: Jenkins fetches your code onto a Jenkins machine/node (which can be your own PC, a Windows/Linux server, or a cloud agent) and runs the steps there.

- **How it's written**: It uses Groovy pipeline blocks (`pipeline`, `stages`, `steps`) and lets you write small helper functions (`def runCmd(...)`) to keep repeated tasks tidy.

- **Setup & Secrets**: Before running, Jenkins can inject saved usernames, passwords, or URLs safely so secrets aren't written in plain text in your code.

- **Safety & Cleanup**: You can set rules like timeouts, stop two builds from colliding, and always save test results/reports at the end—even when tests fail.

# The Easiest Way to Remember the Difference
- **YAML (GitHub Actions)** is like a neat checklist built right into GitHub that spins up a fresh machine and follows `uses` and `run` steps.

- `Jenkinsfile` (**Jenkins**) is like a custom script run by your Jenkins setup, great when you control your own build machines or want custom helper functions inside the pipeline.