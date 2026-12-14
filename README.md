# guipatriota.github.io

Cartão de visitas virtual: uma página estática em Astro, em inglês, francês e português, publicada no GitHub Pages. A especificação está em [docs/SPEC.md](docs/SPEC.md).

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Servidor local em `http://localhost:4321` |
| `npm run check` | Typecheck |
| `npm test` | Testes unitários com cobertura |
| `npm run build` | Gera o site em `dist/` |
| `npm run test:e2e` | Testes de ponta a ponta sobre o `dist/` (rodar o build antes) |
| `node scripts/gerar-qr.mjs` | Regera `public/qr.svg` |

Na primeira vez, os testes de ponta a ponta pedem `npx playwright install --only-shell chromium`.

## Onde mudar o conteúdo

- Nome, contatos, endereço do laboratório e endereço do site: `src/data/profile.ts`.
- Textos por idioma: `src/i18n/en.json`, `fr.json` e `pt.json` (as três com as mesmas chaves).
- Foto: `src/assets/avatar.jpg`, quadrada e sem metadados.

Se o endereço do site mudar, atualizar `siteUrl` em `src/data/profile.ts` e `site` em `astro.config.mjs`, e regerar o QR.

## Publicação

Todo push na `main` publica o site pelo workflow `deploy.yml`. O trabalho acontece na `dev`.
