import type { Page } from '@playwright/test';
import { consentControls } from '../components/consent.ts';
import { NAVIGATION_OPTIONS, SITE_URLS } from '../constants/sites.ts';

export function createPoliticsPage(page: Page) {
  const consent = consentControls(page);
  const goto = () => page.goto(SITE_URLS.INEWS_POLITICS, NAVIGATION_OPTIONS);

  return { consent, goto };
}
