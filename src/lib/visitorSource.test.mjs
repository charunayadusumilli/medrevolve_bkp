import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTouch, classifyVisitorSource, sanitizePath, attributionFields } from './visitorSource.js';

const touch = (search, referrer = '', pathname = '/') => buildTouch({ search, referrer, pathname, hostname: 'medrevolve.com' }).touch;

test('platforms: threads/x/grok/meta/google/tiktok/email/direct/search', () => {
  assert.equal(touch('?utm_source=threads&utm_medium=social').source_platform, 'threads');
  assert.equal(touch('', 'https://x.com/someone/status/1').source_platform, 'x');
  assert.equal(touch('?utm_source=grok').source_channel, 'ai_referral');
  assert.equal(touch('', 'https://l.facebook.com/l.php?u=x').source_platform, 'meta');
  assert.equal(touch('', 'https://www.instagram.com/p/abc').source_platform, 'meta');
  assert.deepEqual(classifyVisitorSource({ referrer_host: 'google.com' }), { source_channel: 'search', source_platform: 'google' });
  assert.equal(touch('?gclid=SECRET').source_channel, 'paid_search');
  assert.equal(touch('?ttclid=SECRET').source_platform, 'tiktok');
  assert.equal(touch('?fbclid=SECRET').source_channel, 'paid_social');
  assert.equal(touch('?utm_source=email&utm_medium=newsletter').source_channel, 'email');
  assert.equal(touch('').source_platform, 'direct');
  assert.equal(touch('', 'https://duckduckgo.com/?q=weight+loss').source_channel, 'search');
});

test('no personal data / PHI survives capture', () => {
  const t = touch('?utm_source=threads&email=a@b.com&gclid=SECRET123&utm_campaign=hi', 'https://www.google.com/search?q=semaglutide+dose', '/care?token=abc');
  const flat = JSON.stringify(t);
  assert.ok(!flat.includes('SECRET123') && !flat.includes('a@b.com') && !flat.includes('semaglutide') && !flat.includes('token'));
  assert.equal(t.click_id_type, 'gclid');
  assert.equal(t.referrer_host, 'google.com');
  assert.equal(sanitizePath('/assessment/123'), '/[private]');
  assert.equal(sanitizePath('/portal/patient'), '/[private]');
  assert.equal(sanitizePath('/user/a@b.com'), '/user/[id]');
});

test('why/segment from public page and campaign', () => {
  assert.equal(touch('?utm_campaign=glp1_launch', '', '/subscribe').segment_interest, 'consumer_weight_loss');
  assert.equal(touch('', '', '/for-business').persona, 'clinic');
  assert.equal(touch('?persona=provider').persona, 'provider');
  assert.equal(touch('?persona=evil@example.com').persona, 'general');
});

test('first/last flattening keeps both touches', () => {
  const first = touch('', '', '/');
  const last = touch('?utm_source=tiktok&utm_medium=paid_social&utm_campaign=launch', '', '/subscribe');
  const f = attributionFields(first, last);
  assert.equal(f.first_source_platform, 'direct');
  assert.equal(f.last_source_platform, 'tiktok');
  assert.equal(f.last_utm_campaign, 'launch');
  assert.equal(f.landing_page, '/');
});
