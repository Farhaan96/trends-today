export type CategoryKey =
  | 'local-news'
  | 'transit'
  | 'things-to-do'
  | 'food-drink'
  | 'housing'
  | 'sports'
  | 'science'
  | 'culture'
  | 'psychology'
  | 'technology'
  | 'health'
  | 'money'
  | 'space'
  | 'lifestyle'
  | 'facts'
  | 'money';

export const PILLAR_CATEGORIES = [
  'facts',
  'psychology',
  'technology',
  'money',
  'local-news',
] as const satisfies readonly CategoryKey[];

export const LOCAL_NEWS_CATEGORIES: CategoryKey[] = [
  'local-news',
  'transit',
  'things-to-do',
  'food-drink',
  'housing',
  'sports',
];

export const LEGACY_CATEGORIES: CategoryKey[] = [
  'science',
  'culture',
  'health',
  'space',
];

export const CONTENT_CATEGORIES: CategoryKey[] = [
  ...PILLAR_CATEGORIES,
  ...LOCAL_NEWS_CATEGORIES.filter((category) => category !== 'local-news'),
  ...LEGACY_CATEGORIES,
  'money',
];

export function isLocalNewsCategory(input?: string): boolean {
  return LOCAL_NEWS_CATEGORIES.includes(input as CategoryKey);
}

export function isPillarCategory(input?: string): boolean {
  return (PILLAR_CATEGORIES as readonly string[]).includes(input || '');
}

const categoryLabels: Record<CategoryKey, string> = {
  'local-news': 'BC',
  transit: 'Transit',
  'things-to-do': 'Things to Do',
  'food-drink': 'Food & Drink',
  housing: 'Housing',
  sports: 'Sports',
  science: 'Science',
  culture: 'Culture',
  psychology: 'Mind',
  technology: 'Tech',
  health: 'Health',
  money: 'Money',
  space: 'Space',
  lifestyle: 'Lifestyle',
  facts: 'Facts',
  money: 'Money',
};

export function getCategoryLabel(input?: string): string {
  return categoryLabels[getCategoryKey(input)];
}

type Style = {
  badge: string;
  text: string;
  headerBg: string;
};

const styles: Record<CategoryKey, Style> = {
  facts: {
    badge: 'bg-amber-500 text-white',
    text: 'text-amber-700',
    headerBg: 'bg-amber-50',
  },
  money: {
    badge: 'bg-emerald-600 text-white',
    text: 'text-emerald-800',
    headerBg: 'bg-emerald-50',
  },
  'local-news': {
    badge: 'bg-red-600 text-white',
    text: 'text-red-700',
    headerBg: 'bg-red-50',
  },
  transit: {
    badge: 'bg-red-600 text-white',
    text: 'text-red-700',
    headerBg: 'bg-red-50',
  },
  'things-to-do': {
    badge: 'bg-red-600 text-white',
    text: 'text-red-700',
    headerBg: 'bg-red-50',
  },
  'food-drink': {
    badge: 'bg-red-600 text-white',
    text: 'text-red-700',
    headerBg: 'bg-red-50',
  },
  housing: {
    badge: 'bg-red-600 text-white',
    text: 'text-red-700',
    headerBg: 'bg-red-50',
  },
  sports: {
    badge: 'bg-red-600 text-white',
    text: 'text-red-700',
    headerBg: 'bg-red-50',
  },
  science: {
    badge: 'bg-gradient-to-r from-sky-500 to-cyan-600 text-white',
    text: 'text-sky-600',
    headerBg: 'bg-gradient-to-r from-sky-500/10 to-cyan-600/10',
  },
  culture: {
    badge: 'bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white',
    text: 'text-fuchsia-600',
    headerBg: 'bg-gradient-to-r from-pink-500/10 to-fuchsia-600/10',
  },
  psychology: {
    badge: 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white',
    text: 'text-violet-600',
    headerBg: 'bg-gradient-to-r from-indigo-500/10 to-violet-600/10',
  },
  technology: {
    badge: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white',
    text: 'text-indigo-600',
    headerBg: 'bg-gradient-to-r from-blue-600/10 to-indigo-600/10',
  },
  health: {
    badge: 'bg-gradient-to-r from-emerald-500 to-green-600 text-white',
    text: 'text-emerald-600',
    headerBg: 'bg-gradient-to-r from-emerald-500/10 to-green-600/10',
  },
  money: {
    badge: 'bg-gradient-to-r from-amber-500 to-emerald-600 text-white',
    text: 'text-emerald-700',
    headerBg: 'bg-gradient-to-r from-amber-500/10 to-emerald-600/10',
  },
  space: {
    badge: 'bg-gradient-to-r from-indigo-600 to-fuchsia-700 text-white',
    text: 'text-indigo-700',
    headerBg: 'bg-gradient-to-r from-indigo-600/10 to-fuchsia-700/10',
  },
  lifestyle: {
    badge: 'bg-gradient-to-r from-rose-500 to-orange-500 text-white',
    text: 'text-rose-600',
    headerBg: 'bg-gradient-to-r from-rose-500/10 to-orange-500/10',
  },
};

export function getCategoryKey(input?: string): CategoryKey {
  const key = (input || '').toLowerCase();
  const alias = key === 'mystery' ? 'space' : key;
  if ((styles as Record<string, Style>)[alias]) return alias as CategoryKey;
  return 'technology';
}

export function getCategoryStyles(input?: string): Style {
  return styles[getCategoryKey(input)];
}

const pillarPromises: Record<(typeof PILLAR_CATEGORIES)[number], string> = {
  facts: 'One surprising fact you can repeat, with the source named.',
  psychology: 'Why people do what they do, grounded in published research.',
  technology:
    'Technology that changes a real decision, explained without the hype.',
  money:
    'Plain-language money basics for Canada. General information, not personal advice.',
  'local-news': 'What changed in British Columbia that affects your day.',
};

export function getCategoryDescription(input?: string): string {
  const key = getCategoryKey(input);
  if (key in pillarPromises) {
    return pillarPromises[key as keyof typeof pillarPromises];
  }
  switch (key) {
    case 'transit':
      return 'SkyTrain, bus, road, ferry, airport, and travel changes that affect your day.';
    case 'things-to-do':
      return 'Events, festivals, and useful ideas for making plans around the Lower Mainland.';
    case 'food-drink':
      return 'Restaurant openings, closures, neighbourhood food news, and local dining guides.';
    case 'housing':
      return 'Housing, rent, development, and city-building changes across the region.';
    case 'sports':
      return 'Canucks, Whitecaps, Lions, Giants, and the local sports stories worth knowing.';
    case 'science':
      return 'Breakthrough discoveries, research, and the science shaping tomorrow.';
    case 'culture':
      return 'Dive into cultural phenomena, social trends, arts, and modern society.';
    case 'health':
      return 'Wellness, medicine, and evidence-based advice for better living.';
    case 'money':
      return 'Personal finance, taxes, benefits, saving, and practical money decisions.';
    case 'space':
      return 'Astronomy, exploration, and the science of our universe.';
    case 'lifestyle':
      return 'Ideas, habits, and trends for living smarter every day.';
    default:
      return '';
  }
}
