export const GENERATED_ILLUSTRATION_CAPTION =
  'Generated illustration by Trends Today, not a photo.';

export const EDITORIAL_DATA_CARD_CAPTION =
  'Editorial data card by Trends Today, computed from the cited figures.';

export const IMAGE_TYPE_VALUES = [
  'editorial-data-card',
  'generated',
  'photo',
] as const;

export const HERO_STYLE_VALUES = [
  'illustration',
  'photoreal',
  'data-card',
] as const;

export type ImageTypeValue = (typeof IMAGE_TYPE_VALUES)[number];
export type HeroStyleValue = (typeof HERO_STYLE_VALUES)[number];
export type ImageKind = ImageTypeValue;

const DATA_CARD_SOURCES = new Set([
  'editorial-data-card',
  'data-card',
  'chart',
  'diagram',
  'infographic',
]);

const GENERATED_SOURCES = new Set(['generated', 'ai-generated', 'generative']);

const PHOTO_SOURCES = new Set([
  'photo',
  'official-photo',
  'licensed-photo',
  'official-map',
  'official-source',
  'official-logo',
  'official-document',
]);

export interface ImageFieldInput {
  imageType?: unknown;
  heroStyle?: unknown;
  imageSourceType?: unknown;
  sourceType?: unknown;
  attribution?: unknown;
  imageAttribution?: unknown;
}

function normalized(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase();
}

export function validateImageFields(fields: ImageFieldInput = {}): string[] {
  const errors: string[] = [];
  const imageType = fields.imageType;
  if (
    imageType !== undefined &&
    imageType !== null &&
    String(imageType).trim() !== '' &&
    !IMAGE_TYPE_VALUES.includes(normalized(imageType) as ImageTypeValue)
  ) {
    errors.push('imageType must be editorial-data-card, generated, or photo');
  }
  const heroStyle = fields.heroStyle;
  if (
    heroStyle !== undefined &&
    heroStyle !== null &&
    String(heroStyle).trim() !== '' &&
    !HERO_STYLE_VALUES.includes(normalized(heroStyle) as HeroStyleValue)
  ) {
    errors.push('heroStyle must be illustration, photoreal, or data-card');
  }
  return errors;
}

export function resolveImageKind(
  fields: ImageFieldInput = {}
): ImageKind | undefined {
  const explicit = normalized(fields.imageType);
  if (
    explicit === 'editorial-data-card' ||
    explicit === 'generated' ||
    explicit === 'photo'
  ) {
    return explicit;
  }

  const source = normalized(fields.imageSourceType || fields.sourceType);
  const style = normalized(fields.heroStyle);
  if (DATA_CARD_SOURCES.has(source) || style === 'data-card') {
    return 'editorial-data-card';
  }
  if (PHOTO_SOURCES.has(source) || source.startsWith('official')) {
    return 'photo';
  }
  if (GENERATED_SOURCES.has(source)) return 'generated';

  const attribution = String(
    fields.attribution || fields.imageAttribution || ''
  );
  if (/\b(?:ai|generated|generative)\b/i.test(attribution)) return 'generated';
  if (attribution.trim()) return 'photo';
  return undefined;
}

export function isGeneratedIllustration(
  attribution: unknown,
  sourceType?: unknown,
  imageType?: unknown,
  heroStyle?: unknown
): boolean {
  return (
    resolveImageKind({
      attribution,
      sourceType,
      imageType,
      heroStyle,
    }) === 'generated'
  );
}

function withPrefix(cleaned: string, prefix: string): string {
  if (cleaned.toLowerCase().startsWith(prefix.toLowerCase())) {
    return prefix + cleaned.slice(prefix.length);
  }
  const rest = cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
  return `${prefix} ${rest}`;
}

export function generatedImageCaption(
  heroStyle: unknown,
  place: unknown
): string {
  if (normalized(heroStyle) === 'photoreal') {
    const name = String(place || '').trim() || 'the scene';
    return `AI-generated image, not a photo of ${name}.`;
  }
  return GENERATED_ILLUSTRATION_CAPTION;
}

export function imageHeroCaption(
  fields: ImageFieldInput & { place?: unknown }
): string | undefined {
  const kind = resolveImageKind(fields);
  if (kind === 'editorial-data-card') return EDITORIAL_DATA_CARD_CAPTION;
  if (kind === 'generated')
    return generatedImageCaption(fields.heroStyle, fields.place);
  return undefined;
}

export function illustrationImageAlt(
  imageAlt: unknown,
  title: unknown,
  attribution: unknown,
  sourceType?: unknown,
  imageType?: unknown,
  heroStyle?: unknown
): string {
  const fallback = String(title || '').trim() || 'Article';
  const cleaned = (String(imageAlt || '').trim() || fallback).replace(
    /[—–]/g,
    ','
  );
  const kind = resolveImageKind({
    attribution,
    sourceType,
    imageType,
    heroStyle,
  });
  if (kind === 'editorial-data-card') {
    return withPrefix(cleaned, 'Editorial data card of');
  }
  if (kind !== 'generated') return cleaned;
  const prefix =
    normalized(heroStyle) === 'photoreal'
      ? 'AI-generated image of'
      : 'Generated illustration of';
  return withPrefix(cleaned, prefix);
}
