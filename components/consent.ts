import type { Page } from '@playwright/test';

const CONSENT_OVERLAY_SELECTOR = 'div[class*="overlay_"]';
const ACCEPT_BUTTON_NAME = 'Accept';

export function consentControls(page: Page) {
  const banner = page.locator(CONSENT_OVERLAY_SELECTOR);
  const accept = banner.getByRole('button', { name: ACCEPT_BUTTON_NAME, exact: true });

  return { banner, accept };
}
