# 💰 Finanças — Monorepo

> Ecossistema de **gestão financeira pessoal**: aplicação móvel, painel web e API. Três aplicações, um repositório.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)

## 📱 Aplicações e estado

| App | Stack | Estado | Descrição |
|---|---|---|---|
| [**mobile**](apps/mobile) | React Native + Expo 52 (TypeScript) | **Viva — app principal** | Finanças pessoais: dashboard, transações, objetivos, poupança, câmbio EUR/BRL |
| [**web**](apps/web) | React 19 (Create React App) + Express | Congelada | Painel web de gestão financeira com câmbio EUR. CRA está descontinuado; não investir sem migrar para Vite |
| [**backend**](apps/backend) | Node.js + Express + Sequelize + SQLite | Congelada | API REST — transações e categorias |

> **Consolidação (2026-08-05):** este monorepo unifica 3 repositórios históricos
> (`FinancasApp`, `Gerenciador_Finance`, `Gerenciador`). O `Gerenciador` tinha
> frontend vazio e node_modules commitados — ficou só o backend, limpo.
>
> **Reparação (2026-12-18):** app móvel declarada principal; web e backend
> congelados e documentados, sem apagar nada. Um só gestor de pacotes (npm)
> por app — `yarn.lock` duplicado removido do mobile. Licença MIT alinhada
> em todo o monorepo. Dependência `moment` removida do mobile (não era
> usada; datas usam `date-fns`).

## Dados

- Sem dados de exemplo nem seed: as apps começam vazias e mostram apenas
  registos criados pelo utilizador.
- O câmbio EUR/BRL vem da API pública `exchangerate-api.com` (sem chave);
  sem rede, usa a última taxa guardada localmente e, se não houver nenhuma,
  falha com erro claro em vez de inventar uma taxa.

## 🏗️ Estrutura

```
financas/
├── apps/
│   ├── mobile/    # App Expo (ex-FinancasApp) — principal
│   ├── web/       # Painel React (ex-Gerenciador_Finance) — congelado
│   └── backend/   # API Express + SQLite (ex-Gerenciador/backend) — congelada
├── LICENSE
└── README.md
```

## 🚀 Como correr

```bash
# App móvel (principal)
cd apps/mobile
npm install
npx expo start     # Expo Go / emulador
npm run typecheck  # verificação de tipos

# API (porta 3001) — congelada
cd apps/backend
npm install
npm start

# Painel web (porta 3000) — congelado
cd apps/web
npm install
npm start          # se o Node ≥17 reclamar do webpack: NODE_OPTIONS=--openssl-legacy-provider npm start
```

## 🔒 Segurança

- `node_modules`, `.env*`, keystores e artefactos de build excluídos no `.gitignore`
- API externa de câmbio (`exchangerate-api.com`) — sem chaves no repositório
- Sem dados financeiros reais no repositório; a base SQLite é local ao dispositivo

## 📄 Licença

MIT © [Wellison Oliveira](https://github.com/mannowell) — ver [LICENSE](LICENSE)
