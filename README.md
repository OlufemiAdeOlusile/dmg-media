# DMG Media QA assessment

Two Playwright tests for analytics consent and theme preferences. Uses TypeScript with strict type checking. The brief specifies JavaScript.

## Run

Use Node.js 22 or later.

```sh
npm ci
npx playwright install chrome firefox webkit
npm run typecheck
npm run test:unit
npm test
npm run report
```

Tests run headless. Run both journeys in one browser:

```sh
npm run test:chrome
npm run test:firefox
npm run test:webkit
```

`npm test` runs all three browsers. `npm run test:analytics` and `npm run test:appearance` each run one suite across all browsers. To watch a test in Chrome:

```sh
npm run test:analytics -- --project=mobile-chrome --headed
npm run test:appearance -- --project=desktop-chrome --headed
```

## What the tests cover

- **Politics:** Mobile Chrome with Pixel 7 emulation, `en-GB`, and `Europe/London`. The first page view must contain `news/politics`, `gcs=G101`, and `npa=1`. Accept must remove the banner. The first captured GA4 send call after the click must contain `gcs=G111` and `npa=0` or no `npa`.
- **New Scientist:** Desktop Chrome with a dark device preference and no saved theme. Accept must remove the banner. Clicking the header switch must save light mode. Light mode must survive a refresh while the device stays dark, and the consent banner must stay removed.

Each test starts with fresh cookies and storage. Locale and timezone do not change the runner's IP location.

Both journeys also run in Firefox and WebKit with the same locale and timezone. The consent test uses a narrow desktop viewport in Firefox and iPhone 13 emulation in WebKit. The appearance test uses desktop settings in all three browsers. Emulation does not test real devices.

## Code choices

Page objects are plain functions. Shared values are in `constants/` and Zod schemas in `types/`. Four unit tests cover GA4 URL matching and hit parsing.

To get the first GA4 hit after Accept, the test wraps `fetch` and `sendBeacon` in the page and records the first GA4 call made after the click. It checks that hit's consent values, but does not assert network delivery. The report attaches the selected hit and the outgoing request log separately.

## Working with an AI assistant

Start with [AGENTS.md](AGENTS.md). It links to the coding skill and examples. These are plain Markdown files that any AI tool can read. If your tool does not load them automatically, ask it to read `AGENTS.md` before editing. Running the project does not require an AI tool.

## CI and Playwright configuration

The GitHub Actions workflow starts three jobs on pushes and pull requests: Chrome, Firefox and WebKit. Each job installs its browser, runs type checking, unit tests and both journeys. Reports, traces for every test, and failure screenshots are kept for 14 days. A failed browser job does not cancel the others.

`playwright.config.ts` uses one worker, zero retries, a 60-second test timeout, and a 15-second assertion timeout. It produces console and HTML reports. Open the HTML report with `npm run report`.

Retries are disabled so intermittent failures fail CI and must be investigated.

To inspect a CI run, download and extract its `playwright-results-<browser>` artifact. Run `npx playwright show-report <extracted-folder>/playwright-report` and open a test's trace. You can also open a trace directly with `npx playwright show-trace <path-to-trace.zip>`.

### CI location limitation

Both journeys pass locally from the UK. In the [first CI run](https://github.com/OlufemiAdeOlusile/dmg-media/actions/runs/45936435859), both sites detected US runners and did not show the expected UK consent banner. All six live tests failed at that check. Browser locale and timezone do not change the runner's IP location.

CI needs a UK proxy or a UK-hosted runner to exercise the same live consent flow. Standard `ubuntu-latest` runners do not offer a country selector. Once UK network access is configured, rerun all three browser jobs to confirm a green result.

## How would you reduce reliance on live production sites?

To make the UK consent checks work consistently in CI, I would consider three options:

- Mock only the location responses as UK. The pages and analytics requests would remain live, but the test would use a simulated location.
- Use a UK proxy for the browser traffic to keep the full journey live.
- Use a runner with UK internet access to keep the full journey live without a proxy.

These are proposed improvements; none is configured yet.

Longer term, I would run most checks in an owned test environment with fixed data and controlled consent settings. A local analytics collector would verify requests without depending on GA4. I would keep a small live-site suite to check the real integrations.

## How would you distinguish selector changes, regressions and flakiness?

I would inspect the failed step, screenshot, trace, and captured requests.

- **Selector change:** The expected control still works, but its markup or accessible name changed. Update the locator after confirming that change.
- **Regression:** The test uses the correct control, but the resulting state or request breaks an acceptance criterion. Preserve the evidence and reproduce the failure.
- **Possible flake:** Compare passing and failing traces to find timing or dependency differences. A passing rerun alone does not prove flakiness.

## How would you add other browsers and real devices, and what are the trade-offs?

Chrome, Firefox and WebKit are configured locally and in CI. Chrome retains the settings required by the brief. The capture uses Playwright and a page script, with click ordering recorded in the page. It watches `fetch` and `sendBeacon` calls from the main page. Running all three browsers adds runtime and helps detect browser-specific differences.

For real devices, I would add a small Appium suite on a device farm for Android Chrome and iOS Safari. The tests would need adapting. This adds device coverage, but also cost, runtime, and maintenance. Playwright also has experimental Android support.

## Verification

Type checking and all four unit tests pass locally and in CI. Both live journeys have passed locally in headless Chrome, Firefox and WebKit with zero retries. The first GitHub Actions run failed all six live tests at the consent banner because the sites detected US runners. A passing CI run is still required.

See [AI_USAGE.md](AI_USAGE.md) for the AI assistance declaration.
