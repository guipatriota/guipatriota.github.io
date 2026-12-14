# Spec: cartão de visitas virtual (Astro + GitHub Pages)

Versão 0.3, 2026-12-14. Estado: fases 0 e 1 concluídas e publicadas.

## 1. Objetivo

Uma página pública, estática e rápida que funcione como cartão de visitas: quem sou, como me contatar e uma amostra curta de projetos. Abre bem no celular a partir de um QR code e permite salvar o contato em um toque.

Fora do escopo da v1: blog, formulário de contato, analytics, lista de publicações, gerador de CV, login, backend, animações 3D, passe do Apple Wallet.

## 2. Decisões

| # | Decisão | Escolha | Motivo |
|---|---|---|---|
| D1 | Repositório | `guipatriota.github.io`, público | Site de usuário serve na raiz, sem `base`. No plano gratuito o Pages exige repo público |
| D2 | Clone local | `~/git-projects/github/guipatriota.github.io` | Fora de pastas sincronizadas, por causa do `node_modules` |
| D3 | Idiomas | EN em `/`, FR em `/fr/`, PT em `/pt/` | Três públicos distintos e texto curto |
| D4 | Estilo | CSS do próprio Astro, fonte do sistema, tema escuro com alternativa clara | Uma página não justifica Tailwind nem biblioteca de animação |
| D5 | Contatos publicados | E-mail institucional, telefone e WhatsApp, LinkedIn, GitHub, Google Scholar, ORCID, endereço do laboratório | Nenhum endereço residencial |
| D6 | Publicações | Só os links do Scholar e do ORCID | Essas páginas já são a fonte e se atualizam sozinhas |
| D7 | QR code | Codifica a URL do cartão, não o vCard | QR pequeno, e o conteúdo muda sem refazer a imagem |
| D8 | Cartão no celular | Imagem PNG com retrato e QR, guardada nas Fotos | Passe do Wallet exige conta paga de desenvolvedor Apple |
| D9 | Domínio | `guipatriota.github.io` na v1, domínio próprio na fase 4 | Tira o DNS do caminho crítico |

## 3. Entradas

- Foto do autor, recortada em quadrado e regravada sem metadados. Os originais ficam fora do repositório.
- Contatos e perfis listados em D5.
- Uma frase de apresentação por idioma, aprovada pelo autor.
- Fase 2: parágrafo « sobre » e lista de 4 a 6 projetos (nome, uma linha, tags, link).

## 4. Saídas

| URL | Conteúdo |
|---|---|
| `/`, `/fr/`, `/pt/` | Cartão no idioma |
| `/guilherme-patriota.vcf` | vCard 3.0 gerado dos mesmos dados da página |
| `/qr.svg` | QR code da URL canônica |
| `/404.html` | Página não encontrada |

Estrutura da página, de cima para baixo: foto, nome, função, laboratório e universidade, endereço do laboratório, frase, botão « salvar contato », lista de contatos, seletor de idioma. A fase 2 acrescenta « sobre », projetos, o QR dentro de um `<details>`, sitemap e imagem de Open Graph.

## 5. Regras de conteúdo

- Função exibida: « PhD student in Computer Science », com as equivalentes em francês e português. Só passa a « PhD candidate » depois do exame de síntese.
- O laboratório se escreve « Domus ».
- A frase de pesquisa deriva do plano de formação oficial. O site não exibe título de tese.
- Só fotos do próprio autor. Nenhuma imagem de terceiros nem de banco de imagens.
- Uma única fonte de dados: `src/data/profile.ts` alimenta a página, o vCard e o QR.

## 6. Arquitetura

```
src/
  data/profile.ts            nome, contatos, endereço do laboratório, URL do site
  i18n/{en,fr,pt}.json       textos da interface
  lib/vcard.ts               gera o vCard (função pura, testada)
  lib/i18n.ts                idiomas, dicionários e rotas
  components/                Card, LanguageSwitcher
  layouts/Base.astro         head, hreflang, Open Graph, tema
  pages/[...locale].astro    uma página por idioma
  pages/guilherme-patriota.vcf.ts, pages/404.astro
public/                      favicon.svg, qr.svg
scripts/gerar-qr.mjs         regera o qr.svg a partir de profile.ts
tests/unit, tests/e2e
.github/workflows/           ci.yml (PR e dev), deploy.yml (push na main)
```

Saída 100 % estática. Nenhum JavaScript no cliente.

## 7. Dependências (todas de build ou de teste)

| Pacote | Para quê |
|---|---|
| `astro` | Gerador |
| `typescript`, `@astrojs/check` | Typecheck |
| `vitest`, `@vitest/coverage-v8` | Testes unitários e cobertura |
| `@playwright/test` | Teste de ponta a ponta sobre o `dist/` |
| `qrcode` | Gerar o `qr.svg` por script |

Contatos em texto, sem pacote de ícones. Sem fontes externas, sem CDN, sem rastreadores.

## 8. Critérios de aceite

1. `astro check`, `vitest` e `astro build` passam sem erro nem aviso, localmente e no CI.
2. Cobertura de `src/lib` e `src/data` acima de 85 %.
3. Unitário do vCard: campos FN, N, ORG, TITLE, EMAIL, TEL, ADR e URL, quebras CRLF, escape de vírgula e ponto e vírgula, acentos em UTF-8, nenhum endereço residencial.
4. Unitário de i18n: os três dicionários têm exatamente as mesmas chaves, sem texto vazio.
5. Ponta a ponta, por idioma: nome e função visíveis, cada link de contato com o `href` esperado, seletor de idioma funcionando, vCard servido, zero erros no console, zero requisições a terceiros, nenhum `<script>`, sem rolagem horizontal no celular.
6. Lighthouse no celular com 95 ou mais em desempenho, acessibilidade, boas práticas e SEO. Contraste AA nos dois temas.
7. O `.vcf` importa em iPhone e Android com os acentos corretos.
8. O QR, lido por iPhone e Android, abre a URL canônica em HTTPS.
9. O deploy acontece só por merge na `main` e a URL pública responde 200.

Situação em 2026-12-14: 1 a 5 e 9 verificados. 6 a 8 dependem de medição ou de aparelho real.

## 9. Edge cases

- **Segredos.** O site não usa nenhum. `.gitignore` cobre `.env`.
- **Repo público.** Tudo que for commitado é público, inclusive o e-mail de autor dos commits. Conferir `git config user.email` antes do primeiro push.
- **Dados de contato públicos.** E-mail e telefone publicados são coletados por robôs. É uma escolha do autor. Para retirar um contato, basta apagar a linha em `profile.ts`.
- **Metadados de foto.** Toda imagem é regravada só com os pixels, sem EXIF nem GPS.
- **E-mail longo.** Em tela estreita o endereço quebra antes do « @ » por um `<wbr>`, sem inserir caractere no texto copiado.
- **Idioma.** Sem redirecionamento automático pelo idioma do navegador. EN na raiz, `hreflang` e seletor visível.
- **Troca de domínio.** O QR aponta para `guipatriota.github.io`. Quando o domínio próprio for configurado, o Pages redireciona o endereço antigo, então a imagem com o QR continua válida.
- **E-mail no domínio próprio.** Se houver caixa em `@guilhermepatriota.com`, a fase 4 preserva os registros MX.

## 10. Fases

| Fase | Entrega | Verificação | Estado |
|---|---|---|---|
| 0. Repo e pipeline | Repo público, Pages por Actions, esqueleto, CI | URL responde 200 em HTTPS | Feito |
| 1. Cartão | Dados, layout, contatos, vCard, três idiomas | Critérios 1 a 7 | Feito. Falta medir 6 e 7 |
| 2. Sobre, projetos, SEO | Seções, Open Graph, sitemap, QR na página | Ponta a ponta e pré-visualização de link | A fazer |
| 3. QR | `qr.svg` e imagem para o celular | Critério 8 | Gerados. Falta ler num aparelho real |
| 4. Domínio próprio (opcional) | DNS, `CNAME`, HTTPS forçado | Domínio responde, endereço antigo redireciona, MX intactos | A decidir |

## 11. Fluxo de trabalho

Trabalho na branch `dev`, commits pequenos (até 3 arquivos ou 500 linhas). A `main` só recebe merge feito pelo autor, e cada merge publica o site. Testes escritos antes do código de `src/lib`.
