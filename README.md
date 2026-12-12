# orchestrator-site

Landing page publica do **Orchestrator v4.70.0** — plataforma de
orquestracao multiagente (966 agents, 1.367 testes, 90,5% cobertura).

Live: https://orchestrator-site.vercel.app

## Como rodar

Site estatico puro — sem build:

    # servidor local
    python -m http.server 3000
    # ou npx serve .

## Deploy

    vercel deploy --prod

Ou use `deploy-orchestrator-site.cmd` (commit + deploy + verificacao).

## Conteudo

- `index.html` — landing completa (secoes, contadores animados, graficos)
- `assets/` — catalogo SVG, og-cover, narracao neural
- `exemplos/` — PDFs de demonstracao

## Licenca

Proprietary — parte do produto comercial Orchestrator.
