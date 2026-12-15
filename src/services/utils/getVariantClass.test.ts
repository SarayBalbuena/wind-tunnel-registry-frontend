import { describe, expect, it } from 'vitest';
import { getVariantClass } from './getVariantClass.ts';

const styles = { homeHeroTotal: 'a', homeHeroLevel0: 'b' };

describe('getVariantClass', () => {
  describe('when the variant has a class', () => {
    it('should return the prefixed, capitalized class', () => {
      expect(getVariantClass(styles, 'homeHero', 'total')).toBe('a');
      expect(getVariantClass(styles, 'homeHero', 'level0')).toBe('b');
    });
  });

  describe('when the variant has no class', () => {
    it('should return an empty string', () => {
      expect(getVariantClass(styles, 'homeHero', 'missing')).toBe('');
    });
  });
});
