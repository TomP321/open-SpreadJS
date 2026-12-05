import { expect, it } from 'vitest';
import { sameConsumerTheme } from '../lib/same-consumer-theme.ts';

it('compares recreated nested tokens, component overrides and algorithm arrays structurally', () => {
  const algorithm = () => ({});
  const config = () => ({
    token: { fontSize: 16 },
    components: { Button: { controlHeight: 40 } },
    algorithm: [algorithm],
    cssVar: { key: 'theme' },
    hashed: false,
  });
  expect(sameConsumerTheme(config(), config())).toBe(true);
  expect(
    sameConsumerTheme(config(), { ...config(), token: { fontSize: 18 } }),
  ).toBe(false);
  expect(
    sameConsumerTheme(config(), {
      ...config(),
      components: { Button: { controlHeight: 42 } },
    }),
  ).toBe(false);
  expect(
    sameConsumerTheme(config(), { ...config(), algorithm: [() => ({})] }),
  ).toBe(false);
  expect(
    sameConsumerTheme(config(), { ...config(), cssVar: { key: 'next' } }),
  ).toBe(false);
});

it('distinguishes an absent theme from an explicit configuration', () => {
  expect(sameConsumerTheme(undefined, undefined)).toBe(true);
  expect(sameConsumerTheme({}, undefined)).toBe(false);
  expect(sameConsumerTheme(undefined, {})).toBe(false);
});
