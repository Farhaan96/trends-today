'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRightIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import { formatArticleDate } from '@/lib/editorial';
import { getCategoryLabel } from '@/lib/categories';
import { SubtlePaginationLinks } from '@/components/ui/PaginationLinks';
import StoryThumb from '@/components/editorial/StoryThumb';
import { paginateItems } from '@/lib/pagination';
import {
  type LocalStory,
  ALL_CITIES,
  civicHeadsUp,
  homepageImage,
  pillarLead,
  pillarRails,
  planHomepage,
  shortImageCredit,
  splitCityFilters,
  storyCity,
} from '@/lib/cinematic-feed';

export default function CinematicHome({
  stories,
  pillarStories,
  asOf,
  latestHrefs,
  children,
}: {
  stories: LocalStory[];
  pillarStories: LocalStory[];
  asOf: string;
  latestHrefs: string[];
  children?: ReactNode;
}) {
  const [now, setNow] = useState(asOf);
  const [city, setCity] = useState(ALL_CITIES);
  const [citiesExpanded, setCitiesExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(9);
  const hero = useRef<HTMLDivElement>(null);
  const credit = useRef<HTMLParagraphElement>(null);
  const creditProbe = useRef<HTMLSpanElement>(null);
  const [creditFull, setCreditFull] = useState(false);
  const lead = pillarLead(pillarStories);
  const plan = planHomepage({
    stories: lead
      ? stories.filter((story) => story.href !== lead.href)
      : stories,
    latestHrefs,
    now,
    city,
    query,
    count,
    reserveLead: false,
  });
  const headsUp = civicHeadsUp(stories, now);
  const rails = pillarRails(
    lead
      ? pillarStories.filter((story) => story.href !== lead.href)
      : pillarStories
  );
  const {
    resultCount,
    allMatchingShownAbove,
    featuredLead,
    secondaryStories,
    gridStories,
    hasMore,
  } = plan;
  const leadImage = lead ? homepageImage(lead) : undefined;
  // An official map or photo leads the page square: the pointer tilt and the
  // scroll parallax stay off so nothing skews the artwork or its legend.
  const leadStraight = leadImage?.straight === true;
  const leadCreditShort = lead
    ? shortImageCredit(lead.imageAttribution, lead.imageSourceType)
    : '';
  const { visible: visibleCities, extra: extraCities } = splitCityFilters(
    stories,
    city
  );
  const featuredLeadImage = featuredLead
    ? homepageImage(featuredLead)
    : undefined;
  const pagination = paginateItems(stories, 1, 12, '').pagination;

  // The hero credit starts as the short one line form. Where the full credit
  // fits in two lines at 12px it swaps in; the box reserves two lines either
  // way, so the swap never moves anything.
  useEffect(() => {
    const box = credit.current;
    const probe = creditProbe.current;
    if (!box || !probe) return;
    const check = () => {
      const lineHeight = parseFloat(getComputedStyle(probe).lineHeight) || 16;
      setCreditFull(
        window.matchMedia('(min-width: 641px)').matches &&
          probe.getBoundingClientRect().height <= lineHeight * 2 + 1
      );
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(box);
    return () => observer.disconnect();
  }, [lead?.imageAttribution]);

  useEffect(() => {
    setNow(new Date().toISOString());
    const timer = setInterval(() => setNow(new Date().toISOString()), 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const element = hero.current;
    if (
      !element ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    let frame = 0;
    const scroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() =>
        element.style.setProperty(
          '--scroll-depth',
          `${Math.min(window.scrollY * 0.055, 30)}px`
        )
      );
    };
    window.addEventListener('scroll', scroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scroll);
    };
  }, []);

  const date = (value?: string) => formatArticleDate(value);

  return (
    <div className="cinematic-home">
      {lead && (
        <section className="cover" aria-labelledby="cover-heading" ref={hero}>
          <div className="cover__inner">
            <div className="cover__copy">
              <p className="eyebrow">{getCategoryLabel(lead.category)}</p>
              <h1 id="cover-heading">
                Good things. <br />
                Close to <br />
                home.
              </h1>
              <Link href={lead.href} className="cover__read">
                <span className="arrow-disc">
                  <ArrowRightIcon />
                </span>
                Read the story
                <ArrowRightIcon />
              </Link>
              <p className="cover__signature">
                People
                <br />
                Places
                <br />
                Culture
                <br />
                Community
              </p>
            </div>
            <div
              className={`cover__stage ${
                leadStraight ? 'cover__stage--straight' : ''
              }`.trim()}
              onPointerMove={(event) => {
                if (
                  leadStraight ||
                  event.pointerType !== 'mouse' ||
                  window.matchMedia('(prefers-reduced-motion: reduce)').matches
                )
                  return;
                const box = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty(
                  '--tilt-x',
                  `${-(event.clientY - box.top - box.height / 2) / 120}deg`
                );
                event.currentTarget.style.setProperty(
                  '--tilt-y',
                  `${(event.clientX - box.left - box.width / 2) / 150}deg`
                );
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty('--tilt-x', '0deg');
                event.currentTarget.style.setProperty('--tilt-y', '0deg');
              }}
            >
              <Link
                href={lead.href}
                className={[
                  'cover__frame',
                  leadImage?.src && leadImage.fit === 'contain'
                    ? 'cover__frame--contain'
                    : '',
                  leadStraight ? 'cover__frame--straight' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={lead.title}
              >
                <span
                  className={[
                    'cover__media',
                    leadImage?.src ? '' : 'cover__media--fallback',
                    leadImage?.src && leadImage.fit === 'contain'
                      ? 'cover__media--contain'
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  {leadImage?.src ? (
                    // The headline sits in the caption inside this link, so
                    // the cover art is decorative.
                    <Image
                      src={leadImage.src}
                      alt=""
                      fill
                      priority
                      sizes="(max-width: 760px) 100vw, 67vw"
                      className="cover__image"
                    />
                  ) : (
                    <span
                      className="story-thumb__fallback cover__fallback"
                      aria-hidden="true"
                    >
                      <span className="story-thumb__mark">trends today</span>
                      <span className="story-thumb__rule" />
                      <span className="story-thumb__label">
                        {getCategoryLabel(lead.category)}
                      </span>
                    </span>
                  )}
                  {leadImage?.src && leadImage.illustration && (
                    <span className="story-thumb__illustration">
                      Illustration
                    </span>
                  )}
                </span>
                <div className="cover__caption">
                  <div className="cover__stamp">
                    <span>Latest story</span>
                    <time dateTime={lead.publishedAt}>
                      {date(lead.publishedAt)}
                    </time>
                  </div>
                  <div>
                    <span className="eyebrow">{storyCity(lead)}</span>
                    <h2>{lead.title}</h2>
                  </div>
                  <ArrowRightIcon />
                </div>
              </Link>
              {lead.imageAttribution && (
                <p
                  ref={credit}
                  className={`cover__credit${creditFull ? ' cover__credit--full' : ''}`}
                  title={lead.imageAttribution}
                >
                  {/* The short credit is one readable line. The full credit
                      shows only where it fits in two lines; it is always on
                      the title attribute and on the article page. */}
                  <span className="cover__credit-short">{leadCreditShort}</span>
                  <span className="cover__credit-full">
                    {lead.imageAttribution}
                  </span>
                  <span
                    ref={creditProbe}
                    className="cover__credit-probe"
                    aria-hidden="true"
                  >
                    {lead.imageAttribution}
                  </span>
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {children}

      {headsUp && (
        <aside className="heads-up" aria-label="Heads up, BC">
          <div className="heads-up__inner">
            <p className="heads-up__label">Heads up, BC</p>
            <Link href={headsUp.href}>{headsUp.title}</Link>
            <time dateTime={headsUp.publishedAt}>
              {date(headsUp.publishedAt)}
            </time>
          </div>
        </aside>
      )}

      <div className="pillar-rails">
        {rails.map((rail) => (
          <section
            key={rail.category}
            className="pillar-rail"
            aria-labelledby={`pillar-${rail.category}`}
          >
            <div className="pillar-rail__heading">
              <h2 id={`pillar-${rail.category}`}>{rail.title}</h2>
              <Link href={rail.href}>
                See all
                <ArrowRightIcon />
              </Link>
            </div>
            {rail.stories.length === 0 ? (
              <p className="pillar-rail__empty">
                No stories in this section yet.
              </p>
            ) : (
              <div className="pillar-rail__list">
                {rail.stories.map((story) => {
                  const image = homepageImage(story);
                  return (
                    <article key={story.href}>
                      <Link href={story.href}>
                        <StoryThumb
                          image={image.src}
                          category={story.category}
                          illustration={image.illustration}
                          fit={image.fit}
                          straight={image.straight}
                          className="pillar-rail__thumb"
                          sizes="(max-width: 800px) calc(100vw - 44px), 30vw"
                        />
                        <span className="eyebrow">
                          {getCategoryLabel(story.category)}
                        </span>
                        <h3>{story.title}</h3>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        ))}
      </div>

      <section
        id="discover"
        className="neighbourhood"
        aria-labelledby="neighbourhood-heading"
      >
        <div className="neighbourhood__heading">
          <div>
            <p className="eyebrow">Lower Mainland</p>
            <h2 id="neighbourhood-heading">Around your neighbourhood.</h2>
          </div>
          <p>
            Different places.
            <br />A brighter region.
          </p>
        </div>
        <div className="discovery-tools">
          <div
            className="city-filters"
            role="group"
            aria-label="Filter by city"
          >
            <div className="city-filters__row">
              <button
                type="button"
                aria-pressed={city === ALL_CITIES}
                onClick={() => {
                  setCity(ALL_CITIES);
                  setCount(9);
                }}
              >
                {ALL_CITIES}
              </button>
              {visibleCities.map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={city === item}
                  onClick={() => {
                    setCity(item);
                    setCount(9);
                  }}
                >
                  {item}
                </button>
              ))}
              {extraCities.length > 0 && (
                <button
                  type="button"
                  className="city-filters__toggle"
                  aria-expanded={citiesExpanded}
                  aria-controls="extra-city-filters"
                  onClick={() => setCitiesExpanded((value) => !value)}
                >
                  {citiesExpanded ? 'Fewer cities' : 'More cities'}
                  <span className="city-filters__caret" aria-hidden="true" />
                </button>
              )}
            </div>
            <div
              id="extra-city-filters"
              className="city-filters__extra"
              hidden={!citiesExpanded}
            >
              {extraCities.map((item) => (
                <button
                  type="button"
                  key={item}
                  aria-pressed={city === item}
                  onClick={() => {
                    setCity(item);
                    setCount(9);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <label className="story-search">
            <MagnifyingGlassIcon />
            <span className="sr-only">Search local stories</span>
            <input
              type="search"
              value={query}
              placeholder="Find a local story"
              onChange={(event) => {
                setQuery(event.target.value);
                setCount(9);
              }}
            />
          </label>
        </div>
        <p className="result-count" role="status">
          {resultCount} {resultCount === 1 ? 'story' : 'stories'}
          {city !== ALL_CITIES ? ` in ${city}` : ' from across the region'}
          {allMatchingShownAbove && '. All matching stories are shown above.'}
        </p>
        {featuredLead && (
          <div className="neighbourhood-feature">
            <article className="neighbourhood-lead">
              <Link
                href={featuredLead.href}
                className="neighbourhood-lead__link"
              >
                <StoryThumb
                  image={featuredLeadImage?.src}
                  category={featuredLead.category}
                  illustration={featuredLeadImage?.illustration}
                  fit={featuredLeadImage?.fit}
                  straight={featuredLeadImage?.straight}
                  className="neighbourhood-lead__thumb"
                  sizes="(max-width: 800px) calc(100vw - 44px), 58vw"
                />
                <span className="eyebrow">
                  {storyCity(featuredLead)}
                  <span>{getCategoryLabel(featuredLead.category)}</span>
                </span>
                <h3>{featuredLead.title}</h3>
                <span className="neighbourhood-lead__description">
                  {featuredLead.description}
                </span>
                <span className="neighbourhood-lead__meta">
                  <time dateTime={featuredLead.publishedAt}>
                    {date(featuredLead.publishedAt)}
                  </time>
                  <ArrowRightIcon />
                </span>
              </Link>
            </article>
            {secondaryStories.length > 0 && (
              <div className="neighbourhood-secondary">
                {secondaryStories.map((story) => {
                  const image = homepageImage(story);
                  return (
                    <article key={story.href}>
                      <Link href={story.href}>
                        <StoryThumb
                          image={image.src}
                          category={story.category}
                          illustration={image.illustration}
                          fit={image.fit}
                          straight={image.straight}
                          className="neighbourhood-secondary__thumb"
                          sizes="(max-width: 480px) 44vw, (max-width: 800px) 30vw, 18vw"
                        />
                        <div className="neighbourhood-secondary__body">
                          <span className="eyebrow">{storyCity(story)}</span>
                          <h3>{story.title}</h3>
                          <time dateTime={story.publishedAt}>
                            {date(story.publishedAt)}
                          </time>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
        {gridStories.length > 0 && (
          <div className="neighbourhood-grid">
            {gridStories.map((story) => {
              const image = homepageImage(story);
              return (
                <article key={story.href}>
                  <Link href={story.href} className="neighbourhood-card">
                    <StoryThumb
                      image={image.src}
                      category={story.category}
                      illustration={image.illustration}
                      fit={image.fit}
                      straight={image.straight}
                      className="neighbourhood-card__thumb"
                      sizes="(max-width: 480px) calc(100vw - 44px), (max-width: 800px) 45vw, 30vw"
                    />
                    <span className="eyebrow">
                      {storyCity(story)}
                      <span>{getCategoryLabel(story.category)}</span>
                    </span>
                    <h3>{story.title}</h3>
                    <span className="neighbourhood-card__description">
                      {story.description}
                    </span>
                    <span className="neighbourhood-card__meta">
                      <time dateTime={story.publishedAt}>
                        {date(story.publishedAt)}
                      </time>
                      {story.eventEndDate &&
                        Date.parse(story.eventEndDate) < Date.parse(now) && (
                          <span className="ended-label">Past event</span>
                        )}
                      <ArrowRightIcon />
                    </span>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
        {resultCount === 0 && (
          <div className="discovery-empty">
            <h3>No stories found.</h3>
            <p>Try another city or a shorter search.</p>
            <button
              type="button"
              onClick={() => {
                setCity(ALL_CITIES);
                setQuery('');
              }}
            >
              Show all stories
            </button>
          </div>
        )}
        {hasMore && (
          <button
            type="button"
            className="more-stories"
            onClick={() => setCount((value) => value + 9)}
          >
            More local stories
            <ArrowRightIcon />
          </button>
        )}
        <SubtlePaginationLinks
          pagination={pagination}
          baseUrl=""
          className="crawler-pagination"
        />
      </section>
    </div>
  );
}
