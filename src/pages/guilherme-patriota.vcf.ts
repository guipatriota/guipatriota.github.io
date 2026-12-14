import type { APIRoute } from 'astro';
import { profile } from '../data/profile';
import { defaultLocale, dictionary } from '../lib/i18n';
import { buildVCard } from '../lib/vcard';

/** Gera o `.vcf` no build, a partir dos mesmos dados da página. */
export const GET: APIRoute = () =>
  new Response(
    buildVCard({
      givenName: profile.name.given,
      additionalName: profile.name.additional,
      familyName: profile.name.family,
      displayName: profile.name.display,
      organization: profile.organization,
      title: dictionary(defaultLocale).role,
      email: profile.email,
      phone: profile.phone.e164,
      workAddress: profile.workAddress,
      url: profile.siteUrl,
    }),
    { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } },
  );
