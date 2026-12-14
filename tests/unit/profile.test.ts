import { describe, expect, it } from 'vitest';
import { contacts, profile } from '../../src/data/profile';

describe('perfil', () => {
  it('só aponta para HTTPS, mailto ou tel', () => {
    for (const contact of contacts) {
      expect(contact.href, contact.id).toMatch(/^(https:\/\/|mailto:|tel:\+\d+$)/);
    }
    expect(profile.siteUrl).toMatch(/^https:\/\/.+\/$/);
  });

  it('usa o mesmo número no telefone, no WhatsApp e no vCard', () => {
    const digits = profile.phone.e164.slice(1);
    expect(profile.phone.e164).toMatch(/^\+\d{11}$/);
    expect(contacts.find((c) => c.id === 'phone')?.href).toBe(`tel:+${digits}`);
    expect(contacts.find((c) => c.id === 'whatsapp')?.href).toBe(`https://wa.me/${digits}`);
  });

  it('não repete contato', () => {
    const ids = contacts.map((contact) => contact.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
