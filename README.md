# Site CondoMaps v2

Site institucional da CondoMaps feito a partir do template Nexsas (tema ai-chatbot), Tailwind CSS v4 + Vite.
Páginas estáticas em HTML, mais uma função da Vercel para o formulário.

## Comandos

```bash
npm install
npm run dev       # http://127.0.0.1:5101
npm test          # testes do formulário e das animações
npm run build     # gera dist/ (é o que vai para o ar)
npm run preview   # serve o dist/ em http://127.0.0.1:5102
```

## Publicar na Vercel

Já configurado: projeto `site-condomaps` na Vercel (domínio www.condomaps.com.br). Todo push na `main` publica.
O `vercel.json` define build, saída `dist` e os redirecionamentos dos endereços do site antigo.
Variáveis (já cadastradas, ver `.env.example`): `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`.
Sem elas o site funciona, mas o formulário responde que não conseguiu enviar e indica o WhatsApp.

## Onde fica cada coisa

| O quê | Onde |
|---|---|
| Páginas | `index.html`, `solucoes.html`, `sobre.html`, `franquia.html`, `contato.html`, `privacidade.html`, `404.html` |
| Seções da CondoMaps | `src/components/pages/condomaps/*.htm` |
| Cabeçalho, menu do celular e rodapé | `src/components/pages/ai-chatbot/header.htm`, `mobile-menu.htm`, `footer.htm` |
| SEO (title, description, canonical, Open Graph) | `src/components/shared/head-links.htm` + atributos no topo de cada página |
| Cores | `src/styles/variables.css` (`--color-primary-500: #C2560C` nos botões; o logo usa #EC6810) |
| Formulários (contato e franquia) | `api/contato.js` (validação + envio Resend) e `public/contato-form.js` (envio sem recarregar) |
| Carrossel dos produtos (home) | `src/components/pages/condomaps/destaques.htm` + `public/destaques.js` |
| Órbitas do ecossistema (Sobre) | `src/js/animation/ecosystem-orbit-background.js` (ajustes no `CONFIG`) |
| Mapa inteligente (Franquia) | `src/js/animation/smart-map-background.js` (ajustes no `CONFIG`) |

Instruções completas para desenvolvimento (arquitetura, armadilhas, regras): `CLAUDE.md`.

## Marca

Siga o manual (`docs/marca/`, o PDF fica só local). Logos e favicons do site são gerados dos PNGs oficiais:
`python scripts/gera-marca.py docs/marca .` (precisa de `pip install pillow`).

## Regras de conteúdo

- Não prometer funcionalidade de produto que ainda não existe.
- Franquia: é por carteira de clientes (não por território). Valores de licença e royalties ainda não definidos: não publicar números.
- Fotos: o template só traz imagens de exemplo; nenhuma pode aparecer no site.
