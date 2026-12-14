/**
 * Idiomas do site e acesso aos textos traduzidos.
 *
 * O inglês é servido na raiz (`/`); os outros idiomas, em subpasta (`/fr/`,
 * `/pt/`). Não há redirecionamento automático pelo idioma do navegador.
 *
 * @module
 */
import en from '../i18n/en.json';
import fr from '../i18n/fr.json';
import pt from '../i18n/pt.json';

/** Textos da interface. O inglês define o formato que os outros seguem. */
export type Dictionary = typeof en;

export const locales = ['en', 'fr', 'pt'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

const dictionaries: Record<Locale, Dictionary> = { en, fr, pt };

/**
 * Diz se um valor é um dos idiomas suportados.
 *
 * @example
 * ```ts
 * isLocale('fr'); // true
 * isLocale('es'); // false
 * ```
 */
export function isLocale(value: unknown): value is Locale {
  return locales.includes(value as Locale);
}

/**
 * Devolve os textos de um idioma.
 *
 * @example
 * ```ts
 * dictionary('pt').saveContact; // 'Salvar contato'
 * ```
 */
export function dictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/**
 * Caminho da página inicial de um idioma.
 *
 * @example
 * ```ts
 * localePath('en'); // '/'
 * localePath('fr'); // '/fr/'
 * ```
 */
export function localePath(locale: Locale): string {
  return locale === defaultLocale ? '/' : `/${locale}/`;
}
