import { z } from 'zod';
import { GA4_PAGE_VIEW_EVENT } from '../constants/analytics.ts';

export const ga4HitSchema = z.object({
  gcs: z.string(),
  npa: z.string().optional(),
  en: z.string().optional(),
  'ep.sub_channel_1': z.string().optional(),
}).catchall(z.string());

export const ga4PageViewSchema = ga4HitSchema.extend({
  en: z.literal(GA4_PAGE_VIEW_EVENT),
  'ep.sub_channel_1': z.string(),
});

export type Ga4Parameters = Record<string, string | undefined>;

export type Ga4Send = {
  url: string;
  body: string | null;
};

declare global {
  interface Window {
    __consent: {
      acceptClicked: boolean;
      firstSend: Ga4Send | null;
    };
  }
}
