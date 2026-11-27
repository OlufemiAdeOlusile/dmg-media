import { test as base } from '@playwright/test';
import type { Ga4Parameters } from '../types/analytics.ts';
import { isGa4Url, parseGa4Hits, trackGa4Sends } from '../utils/ga4.ts';

export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const ga4Requests: { url: string; hits: Ga4Parameters[] }[] = [];

    page.on('request', request => {
      if (isGa4Url(request.url())) {
        ga4Requests.push({ url: request.url(), hits: parseGa4Hits(request.url(), request.postData()) });
      }
    });

    await trackGa4Sends(page);
    await use(page);
    await testInfo.attach('ga4-requests', {
      body: JSON.stringify(ga4Requests, null, 2),
      contentType: 'application/json',
    });
  },
});
