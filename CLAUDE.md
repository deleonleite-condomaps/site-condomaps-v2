# CLAUDE.md — Site CondoMaps

Site institucional da CondoMaps (www.condomaps.com.br), feito a partir do template comprado **Nexsas** (tema
`ai-chatbot`, licença Regular). Em 2026-11-30 substituiu o site antigo (Next.js) no mesmo repositório
(`deleonleite-condomaps/site-condomaps`) e no mesmo projeto da Vercel. O site antigo ficou na branch/tag
`site-antigo-nextjs` e em `../backups/site-condomaps-antigo-2026-11-30.zip` (consulta:
`git show site-antigo-nextjs:caminho/do/arquivo`). Responder sempre em **português**.

## Comandos

```bash
npm install
npm run dev       # http://127.0.0.1:5101 (hot reload)
npm test          # testes (node:test): formulário e cálculos das animações
npm run build     # gera dist/ — é o que vai para o ar
npm run preview   # serve o dist/ em http://127.0.0.1:5102
npm run format    # Prettier (+ plugin do Tailwind)
```

No Windows, parar o `npx vite` em segundo plano não mata o processo filho: conferir a porta
(`Get-NetTCPConnection -LocalPort 5101`) e encerrar o `node ... vite.js` que sobrar.

## Stack

HTML estático + **Tailwind CSS v4** (`@tailwindcss/vite`) + **Vite 6** + `vite-plugin-html-inject`. JavaScript puro.
Bibliotecas do template, carregadas como globais por `src/components/shared/package-link.htm` (pasta `public/vendor/`):
GSAP 3.12 (+ ScrollTrigger, SplitText, MotionPathPlugin, DrawSVG), Lenis, Swiper, Leaflet, marquee.
**Não adicionar dependências**: o que o site precisa já está aqui.

## Arquitetura

| O quê | Onde |
|---|---|
| Páginas (cada uma vira uma entrada do build) | `index.html`, `solucoes.html`, `sobre.html`, `franquia.html`, `contato.html`, `privacidade.html`, `404.html` |
| Seções da CondoMaps | `src/components/pages/condomaps/*.htm` |
| Cabeçalho, menu do celular, rodapé | `src/components/pages/ai-chatbot/header.htm`, `mobile-menu.htm`, `footer.htm` |
| `<head>` (SEO, fontes, CSS) | `src/components/shared/head-links.htm` — cada página passa `page`, `og-title`, `description` |
| Estilos e cores | `src/styles/` (`variables.css` = tokens; `main.css` importa o resto) |
| JS do template + nossos efeitos | `src/js/**`, importados em `src/main.js` |
| Scripts avulsos de uma página | `public/*.js` (`contato-form.js`, `destaques.js`), com `<script src="./x.js" defer>` |
| Formulário (Vercel Function) | `api/contato.js` |
| Testes | `tests/*.test.js` |

Montagem de página: `<Component src="src/components/..." atributo="valor" />`; dentro do `.htm`, `{=$atributo}`.

### Efeitos de animação (todos com ajustes num objeto `CONFIG` no topo do arquivo)

- **Home, hero**: 5 bolinhas dos produtos com parallax do mouse (`#scene` + `.parallax-effect`, script do template
  `src/js/common/parallax-effect.js`) e partículas em mosaico (`ns-img-hero-dot-bg.png`). Em `condomaps/hero.htm`.
- **Home, fotos do topo** (mesmo lugar e formato da imagem do template ai-chatbot): 4 fotos em
  `public/images/hero/` (`.webp` 1920 e 960 px), troca a cada 5 s com fade, botão de pausa. `public/hero-fotos.js`.
- **Home, carrossel dos 5 produtos**: `condomaps/destaques.htm` + `public/destaques.js` (troca a cada 5 s, pausa).
- **Sobre, órbitas do ecossistema**: `EcosystemOrbitBackground` → `condomaps/ecosystem-orbit-background.htm` +
  `src/js/animation/ecosystem-orbit-background.js`.
- **Franquia, mapa inteligente**: `SmartMapBackground` → `condomaps/smart-map-background.htm` +
  `src/js/animation/smart-map-background.js`.

Todo efeito: `aria-hidden`, `pointer-events-none`, respeita `prefers-reduced-motion`, pausa fora da tela
(IntersectionObserver), sem parallax em touch, mais leve no celular, máscara que esmaece atrás do texto.

## Armadilhas já descobertas (não redescobrir)

- **`<p>` do template força `font-size`** (`src/styles/base.css`). Tamanho de texto em `<p>` vai **na própria tag**;
  herdado do pai não vale.
- **O plugin do `vite.config.js` move o primeiro `<script>` do HTML** para o lugar de `<!-- SCRIPT -->` (no rodapé).
  Não colocar `<script>` no `<head>` das páginas; scripts próprios vão em `public/*.js` com `defer` no fim do body
  ou em `src/js` importados no `main.js`.
- **Tailwind v4 só gera classe que aparece em algum arquivo**. Classe ligada/desligada por JS precisa estar escrita no
  markup também. Cor fixa com valor arbitrário (`bg-[#542080]`) funciona.
- **Modo escuro** = classe `.dark` no `<html>` (`@custom-variant dark` em `main.css`), botão da lua do template.
- Animações de entrada (`data-ns-animate`) só aparecem ao rolar: screenshot de página inteira precisa rolar antes.
- O template traz **imagens de exemplo** (blocos cinza "2580x1378"). Nenhuma pode aparecer no site.
- Pasta `src/` e `public/` já foram limpas das sobras do template (173 componentes e 275 imagens sem uso). Se
  copiar algo do template original, trazer só o que for usado.

## Marca (seguir o manual: `docs/marca/Manual da Marca - CondoMaps.pdf`)

O PDF fica só local (`.gitignore`): o manual diz que é confidencial e o repositório é público.
Originais: `docs/marca/Logos da CondoMaps 01.png` (horizontal) e `02.png` (vertical).

- **Logo é sempre imagem oficial**, nunca texto digitado nem símbolo redesenhado. Arquivos em `public/images/marca/`:
  `logo-horizontal.png` (positivo, fundo claro), `logo-horizontal-negativo.png` (branco: modo escuro e fundos
  coloridos), `simbolo.png` (degradê oficial), `simbolo-mascara.png` (para símbolo de uma cor só, via CSS
  `mask`, proporção 391/512). Regerar: `python scripts/gera-marca.py docs/marca .` (precisa de Pillow).
- Proibido (manual, "uso indevido"): distorcer, mudar cor, mudar fonte do nome, mudar posição do símbolo, logo
  colorido sobre fundo colorido (lá vai o negativo branco).
- Tamanho mínimo: logo com nome 85 px de largura; só o símbolo, 30 px. Área de segurança: altura do "C" ao redor.
- **Cores do manual**: laranja `#EC6810` (principal, deve prevalecer) e pêssego `#FBC78E`. No digital, degradê
  `#FBC78E` → `#EC6810` (claro no alto à esquerda). Exceção de acessibilidade: botão com texto branco usa
  `--color-primary-500: #C2560C` (o `#EC6810` tem só 3,2:1 com branco).
- **Tipografia do manual: Omnes** (Medium títulos, Regular texto). É paga e ainda não foi comprada: o site usa
  **Nunito** (Google Fonts, parecida e gratuita) como provisória, com títulos em Medium (500). Para trocar: variável
  `--font-marca` em `src/styles/variables.css` e o link de fontes em `src/components/shared/head-links.htm`
  (Adobe Fonts: link `use.typekit.net`; compra: `.woff2` em `public/fonts/` com `@font-face`).
- Produtos (5) e cores: Direciona `#787878` (texto/fundo com branco: `#5C5C5C`), Realty `#0C2D50`,
  Connect `#0370E5`, Market `#087F5B`, **Certifica `#542080`**. Símbolo do produto = símbolo oficial branco
  sobre a cor do produto, ou na cor do produto sobre branco (rodapé).
- Rodapé: Outfit + Plus Jakarta Sans (cópia do rodapé do site antigo), logo oficial.
- **CondoMaps** escrito assim (nunca "CONDOMAPS" na tela, exceto na razão social).
- Assinatura: "CondoMaps. Tudo se conecta." Textos-base: protótipo v6 (`../../template-comprado-para-sistes/empresas/condomaps-conteudo/`).

## Regras de conteúdo

- Não prometer funcionalidade de produto que ainda não existe. Não inventar números, clientes ou depoimentos.
- **Franquia é por carteira de clientes, não por território.** Conforme o modelo, coworking ou sala com a cara da
  CondoMaps. **Valores de licença e royalties ainda não definidos: não publicar números.**
- Fotos: só as enviadas pelo dono (hoje as 4 do topo da home). Seção que dependa de outra foto: usar cor/símbolo
  da marca ou não usar. Foto nova: converter para `.webp` (1920 e 960 px), nunca PNG de vários MB.
- Contatos (iguais ao site antigo, `src/content/site.ts` na tag `site-antigo-nextjs`): contato@condomaps.com.br,
  WhatsApp +55 11 92740-5838, Instagram @condomaps, Cal.com para reunião. CNPJ 69.955.716/0001-49.
  Endereço: Av. Anápolis, 100, Sala 1014, Bethaville, Barueri/SP, CEP 06404-301.
- Política de privacidade: sem o nome de pessoa do encarregado (decisão do dono).

## Formulários

`contato.html` e `franquia.html` postam em `/api/contato` (JSON via `public/contato-form.js`; sem JS, POST comum e
redirect de volta). Mesmos campos e regras do site antigo: validação estrita (campo desconhecido = recusa), campo isca
`company_fax`, consentimento obrigatório, nenhum dado pessoal em log. Franquia: `interesse=franquia` + `regiao`
(cidade/UF) obrigatório. Envio pelo **Resend** com `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`
(ver `.env.example`; valores no `.env.local` desta pasta, que não vai para o Git, e na Vercel). Localmente (`npm run dev`) a função não roda: o
formulário mostra a mensagem de erro, é esperado.

## Antes de dar algo por pronto

1. `npm test` e `npm run build` sem erro.
2. Abrir as páginas tocadas no navegador (Playwright) em 1440 e 390 px, rolando a página: sem erro no console, sem
   404, sem imagem quebrada, sem rolagem lateral, nada encostando em texto.
3. Conferir também modo escuro e `prefers-reduced-motion` quando mexer em animação.
4. Antes de publicar: agente `revisa-site` (`.claude/agents/revisa-site.md`).

## Publicação (Vercel)

Projeto **site-condomaps** (time condomaps) com o domínio **www.condomaps.com.br**. Todo push na `main` publica
sozinho. `vercel.json` define `npm run build` → `dist`, o framework (vite) e os **redirecionamentos dos endereços do
site antigo** (`/sobre`, `/contato`, `/realty`...): não remover. `api/` vira função; as 3 variáveis do Resend já
estão cadastradas. Voltar ao site antigo, se precisar: no painel da Vercel, Deployments → deploy antigo → Promote
(ou "Instant Rollback").
