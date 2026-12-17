import type { Metadata } from 'next';
import StructuredData from '@/components/seo/StructuredData';
import { getAllBaseSchemas } from '@/lib/schema';
import { getAllPosts } from '@/lib/content';
import CinematicHome from '@/components/editorial/CinematicHome';
import TodayBrief from '@/components/editorial/TodayBrief';
import { isLocalNewsCategory, isPillarCategory } from '@/lib/categories';
import { needsSourceRefresh } from '@/lib/article-policy';
import { getTodayBriefData } from '@/lib/today-brief-data';

export const revalidate = 900;

export const metadata: Metadata = {
  alternates: {
    canonical: '/',
  },
};

export default async function HomePage() {
  const asOf = new Date().toISOString();
  const posts = await getAllPosts();
  const visiblePosts = posts.filter((post) => {
    const category = String(
      post.category || post.frontmatter.category || ''
    ).toLowerCase();
    if (
      (category === 'psychology' || category === 'technology') &&
      needsSourceRefresh(post.frontmatter)
    ) {
      return false;
    }
    return isPillarCategory(category) || isLocalNewsCategory(category);
  });
  const toStory = (post: (typeof visiblePosts)[number]) => ({
    href: post.href,
    category: post.category || post.frontmatter.category,
    title: post.frontmatter.title,
    description: post.frontmatter.description,
    image: post.frontmatter.image,
    imageAlt: post.frontmatter.imageAlt,
    imageAttribution: post.frontmatter.imageAttribution,
    imageSourceType: post.frontmatter.imageSourceType,
    storyType: post.frontmatter.storyType,
    publishedAt: post.frontmatter.publishedAt || post.frontmatter.datePublished,
    eventEndDate: post.frontmatter.eventEndDate,
    locality: post.frontmatter.locality,
    city: post.frontmatter.city,
  });
  const pillarStories = visiblePosts
    .filter((post) =>
      isPillarCategory(
        String(post.category || post.frontmatter.category || '').toLowerCase()
      )
    )
    .map(toStory);
  const stories = visiblePosts
    .filter((post) =>
      isLocalNewsCategory(
        String(post.category || post.frontmatter.category || '').toLowerCase()
      )
    )
    .map(toStory);
  const heroHref = pillarStories[0]?.href;
  const brief = await getTodayBriefData(asOf, {
    excludeHrefs: heroHref ? [heroHref] : [],
  });

  return (
    <div className="site-page">
      <StructuredData data={getAllBaseSchemas()} />
      <CinematicHome
        stories={stories}
        pillarStories={pillarStories}
        asOf={asOf}
        latestHrefs={brief.items.map((item) => item.href)}
      >
        <TodayBrief brief={brief} />
      </CinematicHome>
    </div>
  );
}
