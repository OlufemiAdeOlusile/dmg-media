export const GA4_HOSTS = ['google-analytics.com', 'analytics.google.com'] as const;
export const GA4_COLLECT_PATH = '/g/collect';
export const GA4_PAGE_VIEW_EVENT = 'page_view';
export const POLITICS_SUBCHANNEL = 'news/politics';

export const GA4_CONSENT = {
  BEFORE_ACCEPT: { gcs: 'G101', npa: '1' },
  AFTER_ACCEPT: { gcs: 'G111', npa: '0' },
} as const;
