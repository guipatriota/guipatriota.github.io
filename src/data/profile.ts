/**
 * Fonte única dos dados que não dependem de idioma: nome, contatos e perfis.
 * A página, o vCard e o QR code leem daqui.
 *
 * @module
 */
import type { PostalAddress } from '../lib/vcard';

/** Endereço profissional (laboratório). Nenhum endereço residencial entra aqui. */
const workAddress: PostalAddress = {
  extended: 'Laboratoire Domus, Faculté des sciences',
  street: "2500, boul. de l'Université",
  city: 'Sherbrooke',
  region: 'Québec',
  postalCode: 'J1K 2R1',
  country: 'Canada',
};

export const profile = {
  name: {
    display: 'Guilherme D. Patriota',
    given: 'Guilherme',
    additional: 'Ditzel',
    family: 'Patriota',
  },
  organization: 'Université de Sherbrooke',
  email: 'guilherme.ditzel.patriota@usherbrooke.ca',
  /** Celular, que também atende no WhatsApp. */
  phone: { e164: '+14389269872', display: '+1 438-926-9872' },
  workAddress,
  /** Endereço canônico do cartão, com barra final. */
  siteUrl: 'https://guipatriota.github.io/',
  vcardPath: '/guilherme-patriota.vcf',
} as const;

export type ContactId =
  | 'email'
  | 'phone'
  | 'whatsapp'
  | 'linkedin'
  | 'github'
  | 'scholar'
  | 'orcid';

/** Um meio de contato exibido no cartão. */
export interface Contact {
  id: ContactId;
  /** Texto mostrado sob o rótulo (endereço, número, usuário ou identificador). */
  value: string;
  href: string;
}

/** Contatos na ordem em que aparecem na página. */
export const contacts: readonly Contact[] = [
  { id: 'email', value: profile.email, href: `mailto:${profile.email}` },
  { id: 'phone', value: profile.phone.display, href: `tel:${profile.phone.e164}` },
  {
    id: 'whatsapp',
    value: profile.phone.display,
    href: `https://wa.me/${profile.phone.e164.slice(1)}`,
  },
  {
    id: 'linkedin',
    value: 'in/guilhermepatriota',
    href: 'https://www.linkedin.com/in/guilhermepatriota',
  },
  { id: 'github', value: 'guipatriota', href: 'https://github.com/guipatriota' },
  {
    id: 'scholar',
    value: 'Guilherme Ditzel Patriota',
    href: 'https://scholar.google.com/citations?user=CV-UiU4AAAAJ',
  },
  {
    id: 'orcid',
    value: '0009-0009-0840-6316',
    href: 'https://orcid.org/0009-0009-0840-6316',
  },
];
