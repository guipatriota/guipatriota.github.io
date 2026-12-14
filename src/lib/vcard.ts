/**
 * Geração do vCard 3.0 (RFC 2426) servido em `/guilherme-patriota.vcf`.
 *
 * A versão 3.0 foi escolhida por ser a que iOS, Android e Outlook importam
 * sem ajustes.
 *
 * @module
 */

/** Endereço postal, nos componentes do campo ADR. */
export interface PostalAddress {
  /** Complemento: laboratório, departamento, sala. */
  extended?: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

/** Dados de uma pessoa a gravar no vCard. */
export interface VCardInput {
  givenName: string;
  additionalName?: string;
  familyName: string;
  /** Nome como aparece na agenda (campo FN). */
  displayName: string;
  organization: string;
  title: string;
  email?: string;
  /** Celular em formato internacional E.164, por exemplo `+15145550100`. */
  phone?: string;
  workAddress?: PostalAddress;
  url: string;
}

/** Escapa um valor de texto conforme a seção 2.4.2 da RFC 2426. */
function escapeText(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,')
    .replaceAll(/\r?\n/g, '\\n');
}

/**
 * Monta o texto de um vCard 3.0, com linhas terminadas em CRLF.
 *
 * Campos opcionais ausentes são omitidos (e-mail, telefone, endereço) ou
 * deixados vazios (nome do meio), nunca preenchidos com texto fictício.
 *
 * @param input Dados da pessoa.
 * @returns O conteúdo do arquivo `.vcf`, em UTF-8.
 *
 * @example
 * ```ts
 * buildVCard({
 *   givenName: 'Ana',
 *   familyName: 'Côté',
 *   displayName: 'Ana Côté',
 *   organization: 'Université de Sherbrooke',
 *   title: 'PhD student',
 *   url: 'https://example.org/',
 * });
 * // 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:Côté;Ana;;;\r\nFN:Ana Côté\r\n...'
 * ```
 */
export function buildVCard(input: VCardInput): string {
  const name = [input.familyName, input.givenName, input.additionalName ?? '', '', '']
    .map(escapeText)
    .join(';');

  // Ordem fixa do ADR: caixa postal, complemento, rua, cidade, região, CEP, país.
  const address = input.workAddress;
  const addressLine = address && [
    '',
    address.extended ?? '',
    address.street,
    address.city,
    address.region,
    address.postalCode,
    address.country,
  ]
    .map(escapeText)
    .join(';');

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${name}`,
    `FN:${escapeText(input.displayName)}`,
    `ORG:${escapeText(input.organization)}`,
    `TITLE:${escapeText(input.title)}`,
    ...(input.email ? [`EMAIL;TYPE=INTERNET:${escapeText(input.email)}`] : []),
    ...(input.phone ? [`TEL;TYPE=CELL:${input.phone}`] : []),
    ...(addressLine ? [`ADR;TYPE=WORK:${addressLine}`] : []),
    `URL:${input.url}`,
    'END:VCARD',
  ];

  return lines.join('\r\n') + '\r\n';
}
