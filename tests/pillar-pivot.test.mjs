import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

function loadTs(relativePath) {
  const compiled = ts.transpileModule(
    readFileSync(new URL(relativePath, import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.ESNext } }
  ).outputText;
  return import(
    'data:text/javascript;base64,' + Buffer.from(compiled).toString('base64')
  );
}

const categories = await loadTs('../src/lib/categories.ts');
const images = await loadTs('../src/lib/illustration-caption.ts');

test('pillar categories, labels, and one-line promises', () => {
  assert.deepEqual(categories.PILLAR_CATEGORIES, [
    'facts',
    'psychology',
    'technology',
    'money',
    'local-news',
  ]);
  assert.equal(categories.LEGACY_CATEGORIES.includes('psychology'), false);
  assert.equal(categories.LEGACY_CATEGORIES.includes('technology'), false);
  assert.equal(categories.CONTENT_CATEGORIES.includes('facts'), true);
  assert.equal(categories.CONTENT_CATEGORIES.includes('money'), true);
  assert.equal(categories.getCategoryLabel('facts'), 'Facts');
  assert.equal(categories.getCategoryLabel('psychology'), 'Mind');
  assert.equal(categories.getCategoryLabel('technology'), 'Tech');
  assert.equal(categories.getCategoryLabel('money'), 'Money');
  assert.equal(categories.getCategoryLabel('local-news'), 'BC');
  assert.equal(
    categories.getCategoryDescription('facts'),
    'One surprising fact you can repeat, with the source named.'
  );
  assert.equal(
    categories.getCategoryDescription('psychology'),
    'Why people do what they do, grounded in published research.'
  );
  assert.equal(
    categories.getCategoryDescription('money'),
    'Plain-language money basics for Canada. General information, not personal advice.'
  );
  assert.equal(
    categories.getCategoryDescription('technology'),
    'Technology that changes a real decision, explained without the hype.'
  );
  assert.equal(
    categories.getCategoryDescription('local-news'),
    'What changed in British Columbia that affects your day.'
  );
  const accents = [
    'facts',
    'psychology',
    'technology',
    'money',
    'local-news',
  ].map((key) => categories.getCategoryStyles(key).text);
  assert.equal(new Set(accents).size, accents.length);
});

test('image type distinguishes a data card from a generated image and a photo', () => {
  assert.deepEqual(
    images.validateImageFields({
      imageType: 'editorial-data-card',
      heroStyle: 'data-card',
    }),
    []
  );
  assert.deepEqual(
    images.validateImageFields({ imageType: 'stock', heroStyle: 'cartoon' }),
    [
      'imageType must be editorial-data-card, generated, or photo',
      'heroStyle must be illustration, photoreal, or data-card',
    ]
  );
  assert.equal(
    images.imageHeroCaption({
      imageSourceType: 'data-card',
      heroStyle: 'data-card',
      attribution: 'Trends Today data card, drawn in code',
    }),
    images.EDITORIAL_DATA_CARD_CAPTION
  );
  assert.equal(
    images.imageHeroCaption({
      imageType: 'generated',
      heroStyle: 'photoreal',
      place: 'Minnekhada Regional Park',
    }),
    'AI-generated image, not a photo of Minnekhada Regional Park.'
  );
  assert.equal(
    images.imageHeroCaption({
      imageSourceType: 'generated',
      heroStyle: 'illustration',
    }),
    images.GENERATED_ILLUSTRATION_CAPTION
  );
  assert.equal(
    images.illustrationImageAlt(
      'A chart of TFSA room',
      'TFSA room',
      'Trends Today data card',
      'editorial-data-card'
    ),
    'Editorial data card of a chart of TFSA room'
  );
  assert.equal(
    images.illustrationImageAlt(
      'A marsh and wooden lodge',
      'Minnekhada',
      'Generated editorial image for Trends Today',
      'generated',
      undefined,
      'photoreal'
    ),
    'AI-generated image of a marsh and wooden lodge'
  );
  assert.equal(
    images.isGeneratedIllustration(
      'Trends Today data card, drawn in code',
      'data-card'
    ),
    false
  );
});

test('rendered head does not name the unrelated @trendstoday account', () => {
  const layout = readFileSync(
    new URL('../src/app/layout.tsx', import.meta.url),
    'utf8'
  );
  const seoHead = readFileSync(
    new URL('../src/components/seo/SEOHead.tsx', import.meta.url),
    'utf8'
  );
  for (const source of [layout, seoHead]) {
    assert.equal(source.includes('@trendstodayca'), true);
    assert.equal(/@trendstoday(?!ca)(?!\.ca)/.test(source), false);
  }
  assert.equal(layout.includes("category: 'Local News'"), false);
});

test('curiosity-gap headline patterns are gone', () => {
  const config = readFileSync(
    new URL('../config/content-categories.js', import.meta.url),
    'utf8'
  );
  assert.equal(config.includes('curiosityGap'), false);
  assert.equal(/curiosity gap/i.test(config), false);
  assert.equal(config.includes("Can't Explain"), false);
  assert.equal(config.includes("Shouldn't Exist"), false);
  assert.equal(config.includes('Changes Everything'), false);
});

test('feeds accept facts and money items', async () => {
  const rssCompiled = ts.transpileModule(
    readFileSync(new URL('../src/lib/rss.ts', import.meta.url), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.ESNext } }
  ).outputText;
  const { buildRssFeed } = await import(
    'data:text/javascript;base64,' + Buffer.from(rssCompiled).toString('base64')
  );
  const rss = buildRssFeed([
    {
      title: 'One fact',
      description: 'A sourced fact',
      category: 'facts',
      slug: 'one-fact',
      status: 'published',
      publishedAt: '2026-12-16T12:00:00Z',
    },
    {
      title: 'TFSA room',
      description: 'General information',
      category: 'money',
      slug: 'tfsa-room',
      status: 'published',
      publishedAt: '2026-12-16T13:00:00Z',
    },
  ]);
  assert.match(rss, /https:\/\/www\.trendstoday\.ca\/facts\/one-fact/);
  assert.match(rss, /https:\/\/www\.trendstoday\.ca\/money\/tfsa-room/);

  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const { buildNewsSitemap } = require('../src/lib/news-sitemap.js');
  const { ARTICLE_CATEGORIES } = require('../src/lib/article-policy.js');
  assert.equal(ARTICLE_CATEGORIES.includes('facts'), true);
  assert.equal(ARTICLE_CATEGORIES.includes('money'), true);
  const sitemap = buildNewsSitemap(
    [
      {
        category: 'facts',
        slug: 'one-fact',
        title: 'One fact',
        frontmatter: {
          publishedAt: '2026-12-16T12:00:00Z',
          status: 'published',
        },
      },
      {
        category: 'money',
        slug: 'tfsa-room',
        title: 'TFSA room',
        frontmatter: {
          publishedAt: '2026-12-16T13:00:00Z',
          status: 'published',
        },
      },
    ],
    Date.parse('2026-12-17T12:00:00Z')
  );
  assert.match(sitemap, /\/facts\/one-fact/);
  assert.match(sitemap, /\/money\/tfsa-room/);
});

test('an empty category hub is noindex and leaves the sitemap', async () => {
  const page = readFileSync(
    new URL('../src/app/[category]/page.tsx', import.meta.url),
    'utf8'
  );
  const metadata = page.slice(
    page.indexOf('export async function generateMetadata'),
    page.indexOf('export default async function')
  );
  assert.match(
    metadata,
    /articlesForCategoryHub\(key, await getAllArticles\(\)\)/
  );
  assert.match(metadata, /index:\s*posts\.length > 0/);
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const config = require('../next-sitemap.config.js');
  assert.equal(await config.transform(config, '/facts'), null);
  assert.equal(await config.transform(config, '/money'), null);
  const mind = await config.transform(config, '/psychology');
  assert.equal(mind.loc, '/psychology');
  const tech = await config.transform(config, '/technology');
  assert.equal(tech.loc, '/technology');
  const bc = await config.transform(config, '/local-news');
  assert.equal(bc.loc, '/local-news');
});

test('nav and homepage name the five pillars and More BC', () => {
  const header = readFileSync(
    new URL('../src/components/editorial/EditorialHeader.tsx', import.meta.url),
    'utf8'
  );
  const home = readFileSync(
    new URL('../src/components/editorial/CinematicHome.tsx', import.meta.url),
    'utf8'
  );
  const rails = readFileSync(
    new URL('../src/lib/cinematic-feed.ts', import.meta.url),
    'utf8'
  );
  const footer = readFileSync(
    new URL('../src/app/layout.tsx', import.meta.url),
    'utf8'
  );
  for (const label of ['Facts', 'Mind', 'Tech', 'Money', 'BC']) {
    assert.equal(rails.includes(label), true);
  }
  assert.match(header, /navigation/);
  assert.match(header, /More BC/);
  assert.equal(home.includes('No stories in this section yet'), false);
  assert.match(home, /Heads up, BC/);
  assert.match(rails, /Did you know\?/);
  assert.match(rails, /Why we do that/);
  assert.match(rails, /Money basics/);
  assert.match(rails, /Tech that matters/);
  assert.match(rails, /Big in BC/);
  assert.equal(home.includes('Your weekend, sorted'), false);
  assert.equal(home.includes('Before you head'), false);
  assert.match(footer, /More BC/);
  assert.match(footer, /href="\/things-to-do"/);
});
