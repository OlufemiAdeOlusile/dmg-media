import type { Page } from '@playwright/test';
import { consentControls } from '../components/consent.ts';
import { APPEARANCE } from '../constants/appearance.ts';
import { NAVIGATION_OPTIONS, SITE_URLS } from '../constants/sites.ts';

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
