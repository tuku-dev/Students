# Repository Guidelines

## Project Structure

This workspace has no application source, tests, assets, or build configuration yet. The following conventions are suggested defaults for the first contributions. Follow the chosen framework’s layout if it provides one.

- Keep application code in `src/`, grouped by feature.
- Place automated tests in `tests/`, mirroring the source directories.
- Store static files such as images and fonts in `assets/`. Keep test fixtures in `tests/fixtures/`.

## Development and Build Commands

No build, test, or local development commands are configured. When introducing the first runnable module, add a root `README.md` with the required runtime version, dependency installation steps, and exact commands to start, test, and build the project. Verify those steps from a clean checkout.

## Coding Style and Naming

Use the standard formatter for the selected language and commit its configuration. Until a formatter is configured, follow the language’s indentation conventions and keep whitespace consistent within each file. Choose descriptive module names that reflect their purpose, such as `enrollment` or `attendance`.

## Testing

No test framework or coverage threshold is configured. Add tests for expected behavior and relevant failure cases. For bug fixes, include a regression test that fails before the fix. Use the test runner’s discovery pattern and name each case after the behavior it verifies.

## Commits and Pull Requests

No Git history is available to establish a commit convention. Use short, imperative summaries such as `Validate enrollment dates`. Keep each commit focused on one change.

In pull requests, describe the change and its purpose, link related issues, and list verification steps and results. Include screenshots for visible interface changes. Flag any checks you could not run and explain why.
