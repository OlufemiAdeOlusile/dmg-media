# Authoring patterns

These examples are taken from the current specs and page objects. Adapt them to the actual requirements and current files.

## Specs show the journey

Each step has one action, with the assertions that check it. The page-view listener starts in the same step as the navigation that triggers it.

```ts
await test.step('Open Politics and check the page view sent before consent', async () => {
  const [pageView] = await Promise.all([waitForGa4PageView(page), politicsPage.goto()]);

  expect(ga4PageViewSchema.parse(pageView)).toMatchObject({
    'ep.sub_channel_1': POLITICS_SUBCHANNEL,
    ...GA4_CONSENT.BEFORE_ACCEPT,
  });
  await expect(accept).toBeVisible();
});

await test.step('Choose light mode and save the preference', async () => {
  await expect(appearanceSwitch).toBeChecked();
  await newScientistPage.toggleAppearance();
  await expect(appearanceSwitch).not.toBeChecked();
  await expect(html).toHaveAttribute(APPEARANCE.THEME_ATTRIBUTE, THEME.LIGHT);
  expect((await newScientistPage.readAppearanceState()).storedTheme).toBe(THEME.LIGHT);
});
```

Do not put two actions, such as a click and a reload, in one step. Do not select the request by searching for expected consent values.

## A step can have related assertions

Select the first raw hit, attach it, then let Zod validate it. Incorrect or missing fields fail; a later correct hit cannot replace it. Write the assertions inline in the step.

```ts
await test.step('Accept cookies and check the next analytics hit', async () => {
  const selectedHit = await acceptConsentAndCaptureFirstGa4Hit(page, accept);

  await test.info().attach('ga4-selected-hit', { body: JSON.stringify(selectedHit, null, 2), contentType: 'application/json' });

  const hit = ga4HitSchema.parse(selectedHit);

  await expect(banner).toHaveCount(0);
  expect(hit.gcs).toBe(GA4_CONSENT.AFTER_ACCEPT.gcs);
  expect([undefined, GA4_CONSENT.AFTER_ACCEPT.npa]).toContain(hit.npa);
});
```

The light-mode journey has four steps, one per action: open the site, accept cookies, toggle the switch, refresh. Each step checks the state that action should produce.

Do not replace several independent product outcomes with one `completeAppearanceJourney()` call. Do not create a chain of wrappers that all forward the same `click()` call.

## Page objects are factory functions

Keep selectors and mechanics here. Put product expectations in the spec. The spec checks the switch's state before and after the click to show a real toggle.

```ts
export function createNewScientistPage(page: Page) {
  const html = page.locator('html');
  const header = page.getByRole('banner');
  const appearanceSwitch = header.getByRole('switch');
  const consent = consentControls(page);
  const goto = () => page.goto(SITE_URLS.NEW_SCIENTIST, NAVIGATION_OPTIONS);
  const reload = () => page.reload(NAVIGATION_OPTIONS);
  const toggleAppearance = () => appearanceSwitch.click();
  const readAppearanceState = () => page.evaluate(({ STORAGE_KEY, DARK_MEDIA_QUERY }) => ({
    storedTheme: localStorage.getItem(STORAGE_KEY),
    devicePrefersDark: matchMedia(DARK_MEDIA_QUERY).matches,
  }), APPEARANCE);

  return { html, appearanceSwitch, consent, goto, reload, toggleAppearance, readAppearanceState };
}
```

## Schemas and types share a domain file

Keep runtime schemas and shared types together in `types/analytics.ts`. Export an inferred type only when code uses it. Do not create schemas for data that is never parsed at runtime.

```ts
export const ga4HitSchema = z.object({
  gcs: z.string(),
  npa: z.string().optional(),
  en: z.string().optional(),
  'ep.sub_channel_1': z.string().optional(),
}).catchall(z.string());

export type Ga4Parameters = Record<string, string | undefined>;
```

This schema models shape. The spec checks domain expectations such as accepted consent. Do not use schema parsing to filter a sequence before selecting its first required hit.

## Final report checks

- Does each title state one action or coherent outcome?
- Does each step contain no more than one action, without hiding a whole scenario?
- Does a network timeout appear under a step that names the capture or wait?
- Can initial-state, consent-removal, theme-change, and persistence failures be distinguished?
- Are diagnostic attachments available before later assertions can fail?
- Are headed demonstrations, controlled helper checks, live runs, and CI results described as separate evidence?
