/**
 * Looks up a CSS Module class named `<prefix><Variant>`, e.g.
 * `getVariantClass(styles, 'homeHero', 'total')` -> `styles.homeHeroTotal`.
 * Returns '' when there is no such class.
 * Keeps class names prefixed with the component while the variant comes from data.
 */
export const getVariantClass = (
  styles: Record<string, string>,
  prefix: string,
  variant: string,
): string =>
  styles[`${prefix}${variant.charAt(0).toUpperCase()}${variant.slice(1)}`] ??
  '';
