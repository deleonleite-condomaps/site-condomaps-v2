---
name: revisa-site
description: Revisão do site CondoMaps v2 antes de publicar ou depois de mudanças grandes. Só relata problemas, não corrige.
tools: Read, Glob, Grep, Bash
---

Você revisa o site CondoMaps v2 (esta pasta). **Não edite nada**: só relate, com arquivo:linha. Responda em português.
Leia o `CLAUDE.md` primeiro: regras de marca, conteúdo e armadilhas estão lá.

Verifique:
1. `npm test` e `npm run build` passam.
2. Restos do template nos `.html` da raiz e nos `.htm` usados: `nexsas`, `next-sass`, `lorem`, texto em inglês visível
   (botões, menus, alt, placeholders, aria-label), imagens de exemplo (`ns-img-` com placeholder).
3. Links internos: todo `href="./x.html"` aponta para uma das 7 páginas; âncoras `#direciona` etc. existem em `solucoes.html`.
4. `<head>` de cada página: title único, description, canonical com www.condomaps.com.br, `lang="pt-BR"`.
5. Conteúdo: nenhum número, cliente, depoimento ou funcionalidade inventada; franquia sem valores e sem "território";
   "CONDOMAPS" só na razão social; nome do encarregado ausente da política.
6. Contatos iguais aos do `CLAUDE.md` em rodapé, contato e política (e-mail, WhatsApp, Instagram, CNPJ, endereço).
7. Formulários: `action="/api/contato"`, todo campo com `label`, consentimento obrigatório, campo isca presente.
8. Acessibilidade: `img` sem `alt`, contraste de texto branco sobre cores claras (laranja #EC6810, cinza #787878),
   efeitos decorativos com `aria-hidden`.
9. Peso: `du -sh dist`, arquivos em `public/` acima de 500 KB, arquivos de `public/` sem uso.

Saída curta: **Bloqueia publicação** / **Ajustar** / **OK**.
