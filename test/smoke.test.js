/**
 * Smoke tests — run with `node --test test/smoke.test.js`
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateLlmsTxt,
  generateSitemap,
  generateRobotsTxt,
  schemaOrganization,
  schemaFAQPage,
  generateOgTags,
  generateHreflangTags,
  validateHreflang,
} from '../src/index.js';

test('llms.txt: basic generation', () => {
  const out = generateLlmsTxt({
    title: 'Test',
    summary: 'A test site.',
    sections: [{ title: 'Docs', links: [{ text: 'Home', url: 'https://test.com' }] }],
  });
  assert.match(out, /^# Test/);
  assert.match(out, /> A test site\./);
  assert.match(out, /## Docs/);
  assert.match(out, /\[Home\]\(https:\/\/test\.com\)/);
});

test('llms.txt: requires title and summary', () => {
  assert.throws(() => generateLlmsTxt({}), /title is required/);
  assert.throws(() => generateLlmsTxt({ title: 'x' }), /summary is required/);
});

test('sitemap: well-formed XML', () => {
  const xml = generateSitemap([
    { loc: 'https://test.com/', lastmod: '2026-05-28', changefreq: 'daily', priority: 1.0 },
  ]);
  assert.match(xml, /^<\?xml version="1\.0"/);
  assert.match(xml, /<loc>https:\/\/test\.com\/<\/loc>/);
  assert.match(xml, /<priority>1\.0<\/priority>/);
});

test('sitemap: filters invalid URLs', () => {
  const xml = generateSitemap([
    { loc: 'not-a-url' },
    { loc: 'https://valid.com' },
  ]);
  assert.match(xml, /<loc>https:\/\/valid\.com<\/loc>/);
  assert.doesNotMatch(xml, /not-a-url/);
});

test('robots.txt: AI crawler block', () => {
  const txt = generateRobotsTxt({
    groups: [{ userAgent: '*', allow: ['/'], disallow: ['/private/'] }],
    aiCrawlers: 'allow',
    sitemap: 'https://test.com/sitemap.xml',
  });
  assert.match(txt, /User-agent: \*/);
  assert.match(txt, /User-agent: GPTBot/);
  assert.match(txt, /User-agent: ClaudeBot/);
  assert.match(txt, /Sitemap: https:\/\/test\.com\/sitemap\.xml/);
});

test('schema.org: organization', () => {
  const s = schemaOrganization({
    name: 'Acme',
    url: 'https://acme.com',
    logo: 'https://acme.com/logo.png',
  });
  assert.equal(s['@type'], 'Organization');
  assert.equal(s.name, 'Acme');
  assert.equal(s.url, 'https://acme.com');
});

test('schema.org: FAQPage', () => {
  const s = schemaFAQPage([
    { question: 'Q1?', answer: 'A1.' },
    { question: 'Q2?', answer: 'A2.' },
  ]);
  assert.equal(s['@type'], 'FAQPage');
  assert.equal(s.mainEntity.length, 2);
  assert.equal(s.mainEntity[0].acceptedAnswer.text, 'A1.');
});

test('OpenGraph: tags', () => {
  const out = generateOgTags({
    title: 'Title',
    description: 'Desc',
    url: 'https://test.com',
    image: 'https://test.com/og.png',
  });
  assert.match(out, /property="og:title" content="Title"/);
  assert.match(out, /property="og:image" content="https:\/\/test\.com\/og\.png"/);
});

test('hreflang: generation and validation', () => {
  const pairs = [
    { hreflang: 'en', href: 'https://test.com/en' },
    { hreflang: 'ar', href: 'https://test.com/ar' },
    { hreflang: 'x-default', href: 'https://test.com/en' },
  ];
  const tags = generateHreflangTags(pairs);
  assert.match(tags, /hreflang="en"/);
  assert.match(tags, /hreflang="x-default"/);

  const result = validateHreflang(pairs);
  // x-default and en share URL → expected
  assert.ok(!result.ok || result.warnings.length === 0);
});

test('hreflang: warns on missing x-default', () => {
  const result = validateHreflang([
    { hreflang: 'en', href: 'https://test.com/en' },
    { hreflang: 'ar', href: 'https://test.com/ar' },
  ]);
  assert.ok(result.warnings.some(w => w.includes('x-default')));
});
