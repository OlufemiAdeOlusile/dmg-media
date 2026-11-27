import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isGa4Url, parseGa4Hits } from '../../utils/ga4.ts';

test('matches GA4 collect URLs on Google Analytics hosts', () => {
  for (const host of ['www.google-analytics.com', 'region1.google-analytics.com', 'region1.analytics.google.com']) {
    assert.equal(isGa4Url(`https://${host}/g/collect?v=2`), true);
  }
});

test('ignores other hosts, paths and http', () => {
  for (const url of [
    'https://google-analytics.com.example.com/g/collect',
    'https://notgoogle-analytics.com/g/collect',
    'https://www.google.com/g/collect',
    'https://www.google-analytics.com/collect',
    'http://www.google-analytics.com/g/collect',
  ]) {
    assert.equal(isGa4Url(url), false);
  }
});

test('parses a hit sent in the query string', () => {
  assert.deepEqual(parseGa4Hits(
    'https://region1.google-analytics.com/g/collect?en=page_view&ep.sub_channel_1=news%2Fpolitics&gcs=G101',
    null,
  ), [{ en: 'page_view', 'ep.sub_channel_1': 'news/politics', gcs: 'G101' }]);
});

test('splits a batched body into hits in order', () => {
  assert.deepEqual(parseGa4Hits(
    'https://region1.analytics.google.com/g/collect?v=2&gcs=G101',
    'en=user_engagement&npa=1\r\nen=page_view&gcs=G111&npa=0\r\n',
  ), [
    { v: '2', gcs: 'G101', en: 'user_engagement', npa: '1' },
    { v: '2', gcs: 'G111', en: 'page_view', npa: '0' },
  ]);
});
