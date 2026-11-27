---
name: playwright-test-authoring
description: "Write and refactor Playwright TypeScript journeys using this repository's coding rules: one action per test step, function-based page objects, colocated Zod schemas and types, named constants, focused unit coverage, and verified reports. Use for new E2E tests, test cleanup, supporting test utilities, and related test CI work."
---

# Playwright Test Authoring

Create tests that read as product journeys and fail at the broken contract. Apply this skill within the requested repository and task. Follow applicable AGENTS.md instructions and the user's current requirements. Do not change product code, publish, commit, push, or contact others without authorization.

## Use with any AI tool

This skill is plain Markdown. It does not require a specific AI provider, SDK, or command. Use native skill discovery where supported. Otherwise, read this file directly and open linked references as needed. Use the available file, terminal, and browser tools to complete the work. If a required capability is unavailable, report the limit; do not claim that the work ran.

## Start from evidence

1. Read the actual requirements and current files before editing. Map each acceptance criterion to the action, controlling state, assertion, and evidence that will prove it.
2. Trace the existing page objects, fixtures, schemas, constants, utilities, and their callers. Reuse suitable code. Check real input shapes before responding to a review finding.
3. Verify browser, device, locale, timezone, storage isolation, and consent requirements. Do not substitute Chromium for explicitly required Chrome or infer geographic IP location from locale.
4. Inspect installed framework source when relying on timing, error formats, event ordering, or internal fields. Read current official documentation when needed. Documentation examples do not prove a resource or image tag exists.
5. Make the smallest change that satisfies the requested behaviour. A skill-writing request alone does not authorize refactoring existing tests.

## One action per test step

- A step contains no more than one product action or endpoint call: a navigation, click, reload, or API request. Assertions that check the state before or after that action belong in the same step.
- A listener armed for that action counts as part of it. Keep `waitForRequest` or a capture helper together with the navigation or click that triggers it.
- Name each step for its action and the result it checks. If the step waits for a network hit, say so in the title.
- Start a new step when a second action is needed. Do not impose a fixed number of steps.
- Pass data between steps through returned values: `const result = await test.step(...)`. Do not use shared mutable variables to carry results between steps.
- Write assertions inline in the step. Extract a verifier only when more than one spec needs it. Do not hide a whole journey behind `runScenario()` or add wrapper functions just to shorten a step.
- Arm listeners before the triggering action. Never split an action from its listener in a way that can miss the first event or leak an unawaited promise.

Read [step and code examples](references/patterns.md) when authoring or restructuring a spec.

## TypeScript and code structure

- Use TypeScript and explicit `.ts` extensions for local imports. Use `import type` or inline `type` imports. Keep strict checking and verify that the current runner and TypeScript configuration support these imports.
- Use page-object factory functions that accept `Page` and return named locators, actions, and state readers. No classes, inheritance, or generic base page.
- Keep selectors and browser mechanics in page objects or shared components. Prefer observed accessible roles and names. Isolate any necessary CSS selector and document its dependency.
- Keep acceptance assertions in the spec. Page objects and helpers return data and perform actions; they must not decide whether the product requirement passed.
- Put meaningful shared URLs, expected domain values, storage keys, attributes, timeouts, and reused options in `constants/`. Give intermediate values useful names. Do not create a separate constant for every obvious one-off literal or step title.
- Put shared domain types in `types/`. Export a schema's `z.infer` type from the same file when code uses it. Avoid duplicate manual types for schema-backed data. Let local variables and factory return values infer their types when this is clearer.
- Use normal TypeScript types for internal structures that do not need runtime validation. `void` is valid for operations that return nothing. Do not create a custom void fixture or type alias when an existing Playwright fixture or a plain function is sufficient.
- Use fixtures for shared setup, isolation, cleanup, and diagnostics. Prefer extending built-in fixtures when that meets the need. Avoid framework-like wrappers, registries, and unnecessary abstraction.
- Do not add code comments. Express intent through names, small functions, and the README where design tradeoffs need explanation.

## Zod and assertions

- Validate untrusted data at the boundary where the test consumes it, such as a captured request or API response. Use schemas for actual runtime contracts, not every local variable or UI state reader.
- Select the required event or response first. Then parse its shape. Then assert the required business values. Never filter captured data by expected values or schema validity to find a passing result.
- Preserve event order, missing optional values, and incorrect first results. Do not default, coerce, or discard values in ways that hide a failure.
- Keep schema shape checks separate from exact acceptance expectations. Make errors from invalid data visible instead of catching them and continuing.
- Assert DOM removal when removal is required; hidden is not equivalent. When a real toggle interaction is required, assert its initial state, perform an actual click, and assert the new state. Do not let an idempotent setter stand in for that interaction.
- Use Playwright's normal actionability checks and contract assertions. Do not add sleeps, retries, polling, forced clicks, conditional visibility actions, catch-and-continue logic, or fallback selectors without explicit approval for that pattern and change. Playwright's wait APIs, such as `waitForRequest`, `waitForFunction` and auto-waiting assertions, are allowed; hand-written loops and sleeps are not. `try/finally` may release resources without swallowing the failure.

## Capturing the first hit after an action

Learnt while building the consent capture:

- Order events in the page, not by comparing timestamps. Page timers and Playwright network timings come from different clocks, and WebKit rounds page timers to whole milliseconds. A timestamp check selected a pre-click request in 3 of 30 WebKit runs.
- Mark the action with a capture-phase `window` click listener added just before the click. It runs before target and bubbling handlers. Earlier capture listeners on `window` can run first. Record the first matching send after the mark.
- Record every transport the site uses for the hit. Wrapping only `fetch` let a later passing `fetch` hide an earlier failing `sendBeacon`.
- Read the hit from what the page sent. Matching it back to a network request by URL alone picked an earlier request with the same URL and a different body. Network delivery is then a documented limit, not an assertion.
- Use the same URL rule in Node and in the page script: protocol, exact domain or real subdomain, and path. The page script is serialized into the browser and cannot import `isGa4Url`, so keep both copies identical and change them together.
- Attach the selected hit before schema parsing so the evidence survives a schema failure.
- A capture timeout has several possible causes: an unsupported transport, timing, or the instrumentation. Investigate them; do not report one as the cause without evidence.

## Keep it simple

How the code was refactored, and what to keep doing:

- Write the least code that proves the requirement. Prefer a direct assertion over a guard. Let failures fail; do not add checks that only re-explain them.
- Remove code nothing uses: types, fields, constants, wrappers, and tests that only exercise a library.
- Name functions for what they do. `toggleAppearance` flips the switch; `acceptConsentAndCaptureFirstGa4Hit` clicks Accept and captures. A name that hides an action, or suggests a setter that is really a toggle, misleads the reader.
- Expose locators for state assertions and named page actions for product interactions. A one-line action such as `toggleAppearance()` is useful when its name explains the intent. Avoid duplicate action wrappers and chains of forwarding functions.
- Simplifying must not reopen a false-pass gap. Before removing instrumentation, check what it protected against with a controlled page.
- After each refactor, update docs and skill examples that describe the old code, and rerun verification. Results from an earlier version do not cover the new one.

## Proportionate unit tests

- Add unit checks when custom logic could make the E2E verdict wrong: parsing, ordering, host matching, transformation, or a meaningful domain validation rule.
- Exercise representative real shapes and meaningful negative paths. Prove that invalid first data is not skipped in favour of later valid data when ordering matters.
- Do not test Zod or Playwright merely to show that their standard APIs work. Avoid tests that restate implementation, mirror constants, count helpers, or assert source text.
- Do not set a quota. Four useful checks were enough for this assessment's parser; that is not a universal maximum or target.
- For new timing or interaction logic, verify the relevant failure path as well as the happy path. A passing production run alone does not prove a false-pass gap is closed. Use a narrow controlled check when allowed by the task, and distinguish it from live-site evidence. Retain a regression test when justified by ongoing risk and scope; otherwise report the controlled check and its limits.
- Keep unit checks separate from product E2E journeys and their report. Reuse the repository's runner and dependencies instead of adding a test framework unnecessarily.

## Run and inspect

1. Run type checking, the relevant unit checks, and the narrowest affected E2E journey. Broaden only when changes or unresolved evidence justify it.
2. Run UI verification explicitly headless by default. Verify the resolved configuration for the exact project and command. Use headed mode when the user requests it or visual debugging requires it, and state the exception.
3. For an authorized slow demonstration, use Playwright `slowMo` in a temporary configuration. Preserve the normal test configuration and do not insert sleeps into tests. Ensure temporary configuration uses the repository's module settings.
4. Inspect the generated HTML report. Confirm step titles, order, status, failure attribution, and attachments match the product story. Do not count unit checks as live journey passes.
5. Inspect a failed step and its evidence before editing. Do not use retries, weaker assertions, or a passing rerun to explain away an unexplained failure.
6. Report what changed, commands and results, headed/headless mode, actual evidence, and remaining limits. Never claim all behaviour is proven from one successful run.

## CI and delivery when in scope

- Use the required triggers, strict checking, focused unit checks, both applicable journeys, and failure report/trace/screenshot retention. Keep workers, timeouts, and retry policy explicit and proportionate; this repository uses one worker and zero retries.
- Run each browser as a matrix job on the standard runner and install it with `npx playwright install --with-deps <browser>`. Chrome is installed this way because the Chrome projects use `channel: 'chrome'`.
- Preserve the chosen Node version and lockfile installation. npm download caching does not cache Chrome. Keep the per-job browser installation; do not introduce a custom image or browser cache without a demonstrated need and authorization.
- Keep the README's commands, browser requirements, report instructions, live-site tradeoffs, failure diagnosis, and evidence limits accurate. Include the required AI disclosure. A local pass is not a verified GitHub Actions run.

## Review when requested

- Use an explicitly requested review skill if available. Follow its actual invocation instructions and validate findings against fresh source and call sites.
- When the user requests a four-agent panel, cover Principal QA, Principal Developer, Product, and Ops. Use the requested available models. Confirm substitutions when a requested model is unavailable; do not invent an agent or silently rename a model. Run in batches if concurrency is limited.
- If independent agents are unavailable, state that limit. A single assistant may review each role in turn, but must not present that as independent review or panel agreement.
- Ask for independent findings on correctness, readability, step clarity, coverage, and operations. Do not demand an A+ verdict or conceal disagreements. Separate optional polish from actionable defects and unverified delivery evidence.
- Look for: the same rule written two ways, names that hide actions, guards that add code without adding proof, stale docs after a refactor, and claims backed by runs of an older version.
- After accepted fixes, rerun relevant verification and the required review on the final files. Respect a user's instruction to report before editing. Do not automatically launch a panel for every small change.
