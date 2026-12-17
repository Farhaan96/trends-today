import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticleBySlug, getAllArticles } from '@/lib/article-utils';
import ArticleContent from '@/components/article/ArticleContent';
import ArticleHighlights from '@/components/article/ArticleHighlights';
import ArticleNextUp from '@/components/article/ArticleNextUp';
import CivicPageEvents from '@/components/analytics/CivicPageEvents';
import ArticleJsonLd from '@/components/seo/ArticleJsonLd';
import { BreadcrumbSchema } from '@/components/seo/SchemaMarkup';
import { SmartRelatedArticles } from '@/components/article/RelatedArticles';
import MoreFromAuthor from '@/components/content/MoreFromAuthor';
import EditorialImage from '@/components/editorial/EditorialImage';
import PublishDate from '@/components/editorial/PublishDate';
import { formatArticleDateWithWeekday } from '@/lib/editorial';
import { CONTENT_CATEGORIES, getCategoryLabel } from '@/lib/categories';
import { contentUpdatedValue } from '@/lib/freshness';
import {
  canonicalArticleUrl,
  isNoindexFrontmatter,
  needsSourceRefresh as articleNeedsSourceRefresh,
} from '@/lib/article-policy';
import {
  illustrationImageAlt,
  imageHeroCaption,
  isGeneratedIllustration,
  resolveImageKind,
} from '@/lib/illustration-caption';
import {
  extractNextSection,
  isCivicCategory,
  openingText,
  trimRepeatedWhatToKnow,
} from '@/lib/civic-article';
import {
  getNewsroomProfileByName,
  getNewsroomProfileId,
  normalizeAuthorName,
} from '@/lib/newsroom';

// Incremental static regeneration for every article page (the whole
// [category]/[slug] route, not only civic pages). Each regeneration re-runs
// this page, so civic Related cards re-check current vs ended closures.
export const revalidate = 3600;

const categoryConfig = Object.fromEntries(
  CONTENT_CATEGORIES.map((category) => [
    category,
    { name: getCategoryLabel(category) },
  ])
) as Record<string, { name: string }>;

export async function generateStaticParams() {
  const articles = await getAllArticles();
  const params: { category: string; slug: string }[] = [];

  for (const category of Object.keys(categoryConfig)) {
    const categoryArticles = articles.filter(
      (a) =>
        a.category?.toLowerCase() === category ||
        a.frontmatter?.category?.toLowerCase() === category
    );
    for (const article of categoryArticles) {
      params.push({ category, slug: article.slug });
    }
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category, slug } = await params;
  const article = await getArticleBySlug(category, slug);
  if (!article) {
    return {
      title: 'Article Not Found | Trends Today',
      description: 'The article you are looking for does not exist.',
    };
  }

  const title = article.title || article.frontmatter?.title;
  const description = article.description || article.frontmatter?.description;
  const image = article.image || article.frontmatter?.image;
  const imageAlt = illustrationImageAlt(
    article.frontmatter?.imageAlt,
    title,
    article.frontmatter?.imageAttribution,
    article.frontmatter?.imageSourceType
  );
  const url = canonicalArticleUrl(category, slug);
  const noindex = isNoindexFrontmatter(article.frontmatter);

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url,
      publishedTime: article.publishedAt || article.frontmatter?.publishedAt,
      modifiedTime:
        contentUpdatedValue({
          updatedAt: article.frontmatter?.updatedAt,
          modifiedAt: article.frontmatter?.modifiedAt,
          publishedAt: article.frontmatter?.publishedAt,
          datePublished: article.frontmatter?.datePublished,
        }) ||
        article.publishedAt ||
        article.frontmatter?.publishedAt,
      authors: [
        normalizeAuthorName(
          typeof (article.author || article.frontmatter?.author) === 'string'
            ? article.author || article.frontmatter?.author
            : article.author?.name || article.frontmatter?.author?.name
        ),
      ],
      section: category,
      images: [
        {
          url: image || '/images/placeholder.jpg',
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image || '/images/placeholder.jpg'],
    },
    robots: {
      index: !noindex,
      follow: true,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: categoryKey, slug } = await params;
  const article = await getArticleBySlug(categoryKey, slug);
  if (!article) notFound();

  const category = categoryConfig[categoryKey as keyof typeof categoryConfig];

  const allArticles = await getAllArticles();

  // Prepare data for structured data
  const title = article.title || article.frontmatter?.title;
  const description = article.description || article.frontmatter?.description;
  const image = article.image || article.frontmatter?.image;
  const imagePlace =
    article.frontmatter?.heroPlace ||
    article.frontmatter?.locality ||
    article.frontmatter?.city;
  const generatedIllustration = isGeneratedIllustration(
    article.frontmatter?.imageAttribution,
    article.frontmatter?.imageSourceType,
    article.frontmatter?.imageType,
    article.frontmatter?.heroStyle
  );
  const heroCaption = imageHeroCaption({
    attribution: article.frontmatter?.imageAttribution,
    sourceType: article.frontmatter?.imageSourceType,
    imageType: article.frontmatter?.imageType,
    heroStyle: article.frontmatter?.heroStyle,
    place: imagePlace,
  });
  const editorialDataCard =
    resolveImageKind({
      attribution: article.frontmatter?.imageAttribution,
      sourceType: article.frontmatter?.imageSourceType,
      imageType: article.frontmatter?.imageType,
      heroStyle: article.frontmatter?.heroStyle,
    }) === 'editorial-data-card';
  const imageAlt = illustrationImageAlt(
    article.frontmatter?.imageAlt,
    title,
    article.frontmatter?.imageAttribution,
    article.frontmatter?.imageSourceType,
    article.frontmatter?.imageType,
    article.frontmatter?.heroStyle
  );
  const imageAttribution = article.frontmatter?.imageAttribution as
    | string
    | undefined;
  const imageSourceUrl = article.frontmatter?.imageSourceUrl as
    | string
    | undefined;
  const imageLicense = article.frontmatter?.imageLicense as string | undefined;
  const imageLicenseUrl = article.frontmatter?.imageLicenseUrl as
    | string
    | undefined;
  const publishedAt = article.frontmatter?.publishedAt || article.publishedAt;
  const modifiedAt =
    contentUpdatedValue({
      updatedAt: article.frontmatter?.updatedAt,
      modifiedAt: article.frontmatter?.modifiedAt,
      publishedAt: article.frontmatter?.publishedAt,
      datePublished: article.frontmatter?.datePublished,
    }) || publishedAt;
  const rawAuthor = article.author || article.frontmatter?.author;
  const rawAuthorName =
    typeof rawAuthor === 'string'
      ? rawAuthor
      : rawAuthor?.name || 'Trends Today Newsroom';
  const authorName = normalizeAuthorName(rawAuthorName);
  const authorProfile = getNewsroomProfileByName(rawAuthorName);
  const author = authorProfile
    ? {
        name: authorProfile.name,
        bio: authorProfile.shortBio,
        url: `https://www.trendstoday.ca/author/${authorProfile.id}`,
        type: authorProfile.entityType,
      }
    : rawAuthor || { name: authorName };
  const url = canonicalArticleUrl(categoryKey, slug);

  // Breadcrumb data
  const breadcrumbs = [
    { name: 'Home', url: 'https://www.trendstoday.ca' },
    {
      name: category.name,
      url: `https://www.trendstoday.ca/${categoryKey}`,
    },
    { name: title, url },
  ];

  const authorId = getNewsroomProfileId(authorName);
  const readingTime = article.frontmatter?.readingTime;
  const formattedReadingTime = readingTime
    ? typeof readingTime === 'string' && readingTime.includes('min read')
      ? readingTime
      : `${readingTime} min read`
    : null;
  const locality = article.frontmatter?.locality as string | undefined;
  const editor = article.frontmatter?.editor as string | undefined;
  const highlights = article.frontmatter?.highlights as string[] | undefined;
  const headsUp =
    typeof article.frontmatter?.headsUp === 'string'
      ? article.frontmatter.headsUp.trim()
      : '';
  const headsUpNote =
    typeof article.frontmatter?.headsUpNote === 'string'
      ? article.frontmatter.headsUpNote.trim()
      : '';
  const reportingMethod = article.frontmatter?.reportingMethod as
    | string
    | undefined;
  const needsSourceRefresh = articleNeedsSourceRefresh(article.frontmatter);

  // Civic pages (Local News, Transit): lift the "What closes next" style
  // section under the dek, and leave out "What to know" lines that a block
  // above already says. Article prose is moved or skipped whole, never edited.
  const rawBody: string = article.content || article.mdxContent || '';
  const civic = isCivicCategory(categoryKey);
  const { section: nextSection, rest: bodyWithoutNext } = civic
    ? extractNextSection(rawBody)
    : { section: null, rest: rawBody };
  const articleBody = civic
    ? trimRepeatedWhatToKnow(bodyWithoutNext, [
        title,
        description,
        ...(needsSourceRefresh ? [] : highlights || []),
        nextSection || '',
        openingText(bodyWithoutNext),
      ]).mdx
    : rawBody;

  return (
    <article className="article-page">
      {/* Structured Data */}
      <ArticleJsonLd
        headline={title}
        description={description}
        image={image}
        author={author}
        publishedAt={publishedAt}
        modifiedAt={modifiedAt}
        category={category.name}
        url={url}
        wordCount={article.frontmatter?.wordCount}
        readingTime={article.frontmatter?.readingTime}
        keywords={article.frontmatter?.keywords}
      />
      <BreadcrumbSchema items={breadcrumbs} />
      {/* Header */}
      <header className="article-header">
        <div className="site-shell article-header__inner">
          {/* Title */}
          <h1 className="article-title">
            {article.title || article.frontmatter?.title}
          </h1>

          {description && <p className="article-deck">{description}</p>}

          {headsUp ? (
            <p className="article-heads-up">
              <strong>{headsUp}</strong>
              {headsUpNote ? <> {headsUpNote}</> : null}
            </p>
          ) : null}

          <ArticleNextUp section={nextSection} />

          {/* Prominent publish date near title */}
          <PublishDate
            publishedAt={publishedAt}
            modifiedAt={modifiedAt}
            className="article-publish-date"
          />

          {/* Meta below title, above image (left-aligned; category first) */}
          <div className="article-meta-wrap">
            <div className="article-meta">
              <Link href={`/${categoryKey}`} className="article-category">
                {category.name}
              </Link>
              {locality && <span>{locality}</span>}
              <span className="font-medium">
                {authorId ? (
                  <Link
                    href={`/author/${authorId}`}
                    className="article-author-link"
                  >
                    {authorName}
                  </Link>
                ) : (
                  authorName
                )}
              </span>
              {editor && (
                <span>
                  Edited by{' '}
                  <Link
                    href={`/author/${editor.toLowerCase().replace(/\s+/g, '-')}`}
                    className="article-author-link"
                  >
                    {editor}
                  </Link>
                </span>
              )}
              {formattedReadingTime && <span>{formattedReadingTime}</span>}
              {publishedAt ? (
                <time
                  className="article-meta__published"
                  dateTime={publishedAt}
                >
                  Published {formatArticleDateWithWeekday(publishedAt)}
                </time>
              ) : null}
            </div>
          </div>

          {/* Large square hero image */}
          <div
            className={
              generatedIllustration
                ? 'article-hero article-hero--labeled'
                : 'article-hero'
            }
          >
            <EditorialImage
              src={article.image || article.frontmatter?.image || undefined}
              alt={imageAlt}
              priority
              sizes="(max-width: 768px) 100vw, 1024px"
            />
          </div>
          {heroCaption ? (
            <p className="article-hero-caption">{heroCaption}</p>
          ) : null}
          {!generatedIllustration && imageAttribution && !editorialDataCard ? (
            <p className="article-hero-caption">
              Photo:{' '}
              {imageSourceUrl ? (
                <a href={imageSourceUrl}>{imageAttribution}</a>
              ) : (
                imageAttribution
              )}
              {imageLicense ? (
                <>
                  {' · '}
                  {imageLicenseUrl ? (
                    <a href={imageLicenseUrl}>{imageLicense}</a>
                  ) : (
                    imageLicense
                  )}
                </>
              ) : null}
            </p>
          ) : null}
        </div>
      </header>

      {/* Article Content */}
      <div className="site-shell article-content-shell">
        {description ? <p className="article-dek-body">{description}</p> : null}
        {needsSourceRefresh && (
          <aside className="article-archive-notice">
            <p className="article-method__eyebrow">Archive transparency</p>
            <p>
              This article received a July 2026 readability and source-display
              pass, but its underlying claims have not yet received a fresh
              source review. It is temporarily excluded from search indexing.
              Check the linked sources for current information.
            </p>
          </aside>
        )}
        <ArticleHighlights
          highlights={needsSourceRefresh ? undefined : highlights}
        />
        <ArticleContent content={articleBody} />
        {reportingMethod && (
          <aside className="article-method" aria-labelledby="reporting-method">
            <p className="article-method__eyebrow">Transparency</p>
            <h2 id="reporting-method">How we reported this</h2>
            <p>{reportingMethod}</p>
          </aside>
        )}
      </div>

      {/* More from Author */}
      <div className="site-shell article-supporting">
        {(article.author || article.frontmatter?.author) &&
          (() => {
            const currentAuthor = article.author || article.frontmatter?.author;
            const authorName =
              typeof currentAuthor === 'string'
                ? currentAuthor
                : currentAuthor?.name || currentAuthor;

            // Filter articles by the same author, excluding current article
            const authorArticles = allArticles
              .filter((a) => {
                const articleAuthor =
                  a.author?.name ||
                  a.frontmatter?.author?.name ||
                  a.frontmatter?.author;
                return articleAuthor === authorName && a.slug !== slug;
              })
              .slice(0, 3)
              .map((a) => ({
                title: a.title || a.frontmatter?.title,
                description: a.description || a.frontmatter?.description,
                href: `/${a.category}/${a.slug}`,
                publishedAt: a.publishedAt || a.frontmatter?.publishedAt,
                image: a.image || a.frontmatter?.image,
                imageAlt: illustrationImageAlt(
                  a.frontmatter?.imageAlt,
                  a.title || a.frontmatter?.title,
                  a.frontmatter?.imageAttribution,
                  a.frontmatter?.imageSourceType
                ),
                category: a.category,
                readingTime: a.frontmatter?.readingTime || '2',
              }));

            return (
              <MoreFromAuthor
                author={currentAuthor}
                articles={authorArticles}
              />
            );
          })()}
      </div>

      {/* Related Articles */}
      <SmartRelatedArticles
        currentArticle={{
          slug,
          title: article.title,
          category: categoryKey,
          frontmatter: article.frontmatter,
        }}
        allArticles={allArticles}
        maxArticles={3}
        civic={civic}
        className="article-related"
      />
      {civic ? <CivicPageEvents /> : null}
    </article>
  );
}
