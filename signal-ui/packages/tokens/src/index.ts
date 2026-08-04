import tokensJson from './tokens.json';

/**
 * Typed accessor for design tokens, for consumers (e.g. chart components,
 * dynamic theming logic) that need token values in JS/TS rather than CSS.
 * The CSS custom properties in `tokens.css` remain the source of truth for
 * anything renderable directly in a stylesheet.
 */
export const tokens = tokensJson as typeof tokensJson;

export type ColorScale = keyof typeof tokensJson.color.brand.teal;
export type SpacingScale = keyof typeof tokensJson.spacing;
export type FontSizeScale = keyof typeof tokensJson.typography.fontSize;

export function cssVar(name: string, fallback?: string): string {
  return fallback ? `var(--forge-${name}, ${fallback})` : `var(--forge-${name})`;
}
