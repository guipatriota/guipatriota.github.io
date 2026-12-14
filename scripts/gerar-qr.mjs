// Gera public/qr.svg com o endereço canônico do cartão.
// Rodar de novo sempre que `siteUrl` mudar: node scripts/gerar-qr.mjs
import { writeFile } from 'node:fs/promises';
import QRCode from 'qrcode';
import { profile } from '../src/data/profile.ts';

const svg = await QRCode.toString(profile.siteUrl, {
  type: 'svg',
  errorCorrectionLevel: 'M',
  margin: 2,
});
await writeFile(new URL('../public/qr.svg', import.meta.url), svg);
console.log(`public/qr.svg -> ${profile.siteUrl}`);
