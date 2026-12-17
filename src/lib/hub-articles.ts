import { needsSourceRefresh } from './article-policy';

const ARCHIVE_FILTERED_HUBS = new Set(['psychology', 'technology']);

type HubArticle = {
  category?: string;
  frontmatter?: {
    category?: string;
    archiveReviewStatus?: string;
  };
};

function articleCategory(article: HubArticle): string {
  return (article.category || article.frontmatter?.category || '')
    .toString()
    .toLowerCase();
}

export function articlesForCategoryHub<T extends HubArticle>(
  category: string,
  articles: T[]
): T[] {
  const key = category.toLowerCase();
  const matched = articles.filter(
    (article) => articleCategory(article) === key
  );
  if (!ARCHIVE_FILTERED_HUBS.has(key)) return matched;
  return matched.filter((article) => !needsSourceRefresh(article.frontmatter));
}
