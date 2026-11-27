import type { Locator, Page } from '@playwright/test';
import type { Ga4Parameters } from '../types/analytics.ts';
import { GA4_COLLECT_PATH, GA4_HOSTS, GA4_PAGE_VIEW_EVENT } from '../constants/analytics.ts';
import { TIMEOUTS } from '../constants/timeouts.ts';

export function isGa4Url(value: string): boolean {
  const { protocol, hostname, pathname } = new URL(value);
  const isGa4Host = GA4_HOSTS.some(domain => hostname === domain || hostname.endsWith(`.${domain}`));

  return protocol === 'https:' && isGa4Host && pathname === GA4_COLLECT_PATH;
}

export function parseGa4Hits(url: string, postData: string | null): Ga4Parameters[] {
  const query = Object.fromEntries(new URL(url).searchParams);
  const events = postData ? postData.split(/\r?\n/).filter(Boolean) : [''];

  return events.map(event => ({ ...query, ...Object.fromEntries(new URLSearchParams(event)) }));
}

const isPageView = (hit: Ga4Parameters) => hit.en === GA4_PAGE_VIEW_EVENT;

export async function waitForGa4PageView(page: Page) {
  const request = await page.waitForRequest(
    request => isGa4Url(request.url()) && parseGa4Hits(request.url(), request.postData()).some(isPageView),
    { timeout: TIMEOUTS.ANALYTICS },
  );

  return parseGa4Hits(request.url(), request.postData()).find(isPageView);
}

export function trackGa4Sends(page: Page) {
  return page.addInitScript(({ hosts, path }) => {
    window.__consent = { acceptClicked: false, firstSend: null };

    const record = (input: RequestInfo | URL, body: unknown) => {
      const url = new URL(input instanceof Request ? input.url : input, location.href);
      const isGa4 = url.protocol === 'https:' && url.pathname === path && hosts.some(domain => url.hostname === domain || url.hostname.endsWith(`.${domain}`));

      if (isGa4 && window.__consent.acceptClicked && !window.__consent.firstSend) {
        window.__consent.firstSend = { url: url.href, body: typeof body === 'string' ? body : null };
      }
    };

    const fetch = window.fetch.bind(window);
    const sendBeacon = navigator.sendBeacon.bind(navigator);

    window.fetch = (input, options) => {
      record(input, options?.body);

      return fetch(input, options);
    };

    navigator.sendBeacon = (url, data) => {
      record(url, data);

      return sendBeacon(url, data);
    };
  }, { hosts: GA4_HOSTS, path: GA4_COLLECT_PATH });
}

export async function acceptConsentAndCaptureFirstGa4Hit(page: Page, accept: Locator) {
  await accept.evaluate(button => {
    window.addEventListener('click', event => {
      if (event.composedPath().includes(button)) {
        window.__consent.acceptClicked = true;
      }
    }, { capture: true });
  });
  await accept.click();

  const firstSend = await page.waitForFunction(() => window.__consent.firstSend!, null, { timeout: TIMEOUTS.ANALYTICS });
  const { url, body } = await firstSend.jsonValue();

  return parseGa4Hits(url, body)[0];
}
