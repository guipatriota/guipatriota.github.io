import { describe, expect, it } from 'vitest';
import { buildVCard, type VCardInput } from '../../src/lib/vcard';

const base: VCardInput = {
  givenName: 'Ana',
  additionalName: 'Maria',
  familyName: 'Côté',
  displayName: 'Ana M. Côté',
  organization: 'Université de Sherbrooke',
  title: 'PhD student in Computer Science',
  email: 'ana@example.org',
  url: 'https://example.org/',
};

const lines = (card: string) => card.split('\r\n');

describe('buildVCard', () => {
  it('abre e fecha um vCard 3.0', () => {
    const card = lines(buildVCard(base));
    expect(card[0]).toBe('BEGIN:VCARD');
    expect(card[1]).toBe('VERSION:3.0');
    expect(card.at(-2)).toBe('END:VCARD');
    expect(card.at(-1)).toBe('');
  });

  it('traz os campos de identidade e contato', () => {
    const card = lines(buildVCard(base));
    expect(card).toContain('N:Côté;Ana;Maria;;');
    expect(card).toContain('FN:Ana M. Côté');
    expect(card).toContain('ORG:Université de Sherbrooke');
    expect(card).toContain('TITLE:PhD student in Computer Science');
    expect(card).toContain('EMAIL;TYPE=INTERNET:ana@example.org');
    expect(card).toContain('URL:https://example.org/');
  });

  it('usa somente quebras CRLF', () => {
    const card = buildVCard(base);
    expect(card.replaceAll('\r\n', '')).not.toMatch(/[\r\n]/);
  });

  it('escapa barra invertida, vírgula, ponto e vírgula e quebra de linha', () => {
    const card = lines(
      buildVCard({ ...base, organization: 'Lab; A, B\\C', title: 'Linha 1\nLinha 2' }),
    );
    expect(card).toContain('ORG:Lab\\; A\\, B\\\\C');
    expect(card).toContain('TITLE:Linha 1\\nLinha 2');
  });

  it('omite nome do meio, e-mail, telefone e endereço quando ausentes', () => {
    const { additionalName: _a, email: _e, ...semOpcionais } = base;
    const card = buildVCard(semOpcionais);
    expect(lines(card)).toContain('N:Côté;Ana;;;');
    expect(card).not.toMatch(/EMAIL|TEL|ADR/);
  });

  it('grava o celular em formato internacional', () => {
    const card = lines(buildVCard({ ...base, phone: '+15145550100' }));
    expect(card).toContain('TEL;TYPE=CELL:+15145550100');
  });

  it('grava o endereço de trabalho, escapando cada componente', () => {
    const card = lines(
      buildVCard({
        ...base,
        workAddress: {
          extended: 'Labo X, Faculté Y',
          street: '1, rue Z',
          city: 'Sherbrooke',
          region: 'Québec',
          postalCode: 'J1K 2R1',
          country: 'Canada',
        },
      }),
    );
    expect(card).toContain(
      'ADR;TYPE=WORK:;Labo X\\, Faculté Y;1\\, rue Z;Sherbrooke;Québec;J1K 2R1;Canada',
    );
  });
});
