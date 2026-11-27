import { expect } from '@playwright/test';
import { test } from '../../fixtures/analytics.fixture.ts';
import { createPoliticsPage } from '../../pages/politics.page.ts';
import { GA4_CONSENT, POLITICS_SUBCHANNEL } from '../../constants/analytics.ts';
import { acceptConsentAndCaptureFirstGa4Hit, waitForGa4PageView } from '../../utils/ga4.ts';
import { ga4HitSchema, ga4PageViewSchema } from '../../types/analytics.ts';

test('Politics page view and the next hit reflect consent', async ({ page }) => {
  const politicsPage = createPoliticsPage(page);
  const { banner, accept } = politicsPage.consent;

  await test.step('Open Politics and check the page view sent before consent', async () => {
    const [pageView] = await Promise.all([waitForGa4PageView(page), politicsPage.goto()]);

    expect(ga4PageViewSchema.parse(pageView)).toMatchObject({
      'ep.sub_channel_1': POLITICS_SUBCHANNEL,
      ...GA4_CONSENT.BEFORE_ACCEPT,
    });
    await expect(accept).toBeVisible();
  });

  await test.step('Accept cookies and check the next analytics hit', async () => {
    const selectedHit = await acceptConsentAndCaptureFirstGa4Hit(page, accept);

    await test.info().attach('ga4-selected-hit', {
      body: JSON.stringify(selectedHit, null, 2),
      contentType: 'application/json',
    });

    const hit = ga4HitSchema.parse(selectedHit);

    await expect(banner).toHaveCount(0);
    expect(hit.gcs).toBe(GA4_CONSENT.AFTER_ACCEPT.gcs);
    expect([undefined, GA4_CONSENT.AFTER_ACCEPT.npa]).toContain(hit.npa);
  });
});
