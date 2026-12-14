import { describe, expect, it } from 'vitest';
import { defaultLocale, dictionary, isLocale, localePath, locales } from '../../src/lib/i18n';

/** Lista os caminhos de todas as folhas de um dicionário, por exemplo "meta.title". */
function leafPaths(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    leafPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function leafValues(value: unknown): unknown[] {
  if (typeof value !== 'object' || value === null) return [value];
  return Object.values(value).flatMap(leafValues);
}

describe('dicionários', () => {
  it('têm exatamente as mesmas chaves nos três idiomas', () => {
    const reference = leafPaths(dictionary(defaultLocale)).sort();
    for (const locale of locales) {
      expect(leafPaths(dictionary(locale)).sort(), locale).toEqual(reference);
    }
  });

  it('não têm texto vazio', () => {
    for (const locale of locales) {
      for (const text of leafValues(dictionary(locale))) {
        expect(typeof text, locale).toBe('string');
        expect((text as string).trim(), locale).not.toBe('');
      }
    }
  });

  it('não usam travessão', () => {
    for (const locale of locales) {
      expect(JSON.stringify(dictionary(locale)), locale).not.toMatch(/[\u2013\u2014]/);
    }
  });
});

describe('rotas por idioma', () => {
  it('servem o idioma padrão na raiz e os outros em subpasta', () => {
    expect(localePath('en')).toBe('/');
    expect(localePath('fr')).toBe('/fr/');
    expect(localePath('pt')).toBe('/pt/');
  });

  it('reconhecem só os idiomas suportados', () => {
    expect(isLocale('fr')).toBe(true);
    expect(isLocale('es')).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
