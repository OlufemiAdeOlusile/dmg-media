import { test, expect } from '@playwright/test';
import { createNewScientistPage } from '../../pages/new-scientist.page.ts';
import { APPEARANCE, THEME } from '../../constants/appearance.ts';

test('A light preference overrides device dark mode and survives refresh', async ({ page }) => {
  const newScientistPage = createNewScientistPage(page);
  const { html, appearanceSwitch, consent } = newScientistPage;

  await test.step('Open the site in device dark mode without a saved preference', async () => {
    await newScientistPage.goto();
    await expect(html).toHaveAttribute(APPEARANCE.THEME_ATTRIBUTE, THEME.DARK);
    expect((await newScientistPage.readAppearanceState()).storedTheme).toBeNull();
  });

  await test.step('Accept cookies and dismiss the consent banner', async () => {
    await expect(consent.banner).toBeVisible();
    await consent.accept.click();
    await expect(consent.banner).toHaveCount(0);
  });

  await test.step('Choose light mode and save the preference', async () => {
    await expect(appearanceSwitch).toBeChecked();
    await newScientistPage.toggleAppearance();
    await expect(appearanceSwitch).not.toBeChecked();
    await expect(html).toHaveAttribute(APPEARANCE.THEME_ATTRIBUTE, THEME.LIGHT);
    expect((await newScientistPage.readAppearanceState()).storedTheme).toBe(THEME.LIGHT);
  });

  await test.step('Refresh and keep light mode despite the device preference', async () => {
    await newScientistPage.reload();
    await expect(html).toHaveAttribute(APPEARANCE.THEME_ATTRIBUTE, THEME.LIGHT);
    await expect(appearanceSwitch).not.toBeChecked();
    expect(await newScientistPage.readAppearanceState()).toEqual({ storedTheme: THEME.LIGHT, devicePrefersDark: true });
    await expect(consent.banner).toHaveCount(0);
  });
});
