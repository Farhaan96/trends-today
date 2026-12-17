import EditorialHeader from '@/components/editorial/EditorialHeader';
import { getAllPosts } from '@/lib/content';
import { articlesForCategoryHub } from '@/lib/hub-articles';
import { PILLAR_NAV, visiblePillarNav } from '@/lib/cinematic-feed';
import { getSiteFreshness } from '@/lib/site-freshness';

export default async function SiteHeader() {
  const [freshness, posts] = await Promise.all([
    getSiteFreshness(),
    getAllPosts(),
  ]);
  const occupied = PILLAR_NAV.filter(
    (item) => articlesForCategoryHub(item.category, posts).length > 0
  ).map((item) => item.category);
  return (
    <EditorialHeader
      freshness={freshness}
      navigation={visiblePillarNav(occupied)}
    />
  );
}
