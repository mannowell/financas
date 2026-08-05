# 💰 Finanças — Monorepo

> Ecossistema de **gestão financeira pessoal**: aplicação móvel, painel web e API. Três aplicações, um repositório.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen)

## 📱 Aplicações

| App | Stack | Descrição |
|---|---|---|
| [**mobile**](apps/mobile) | React Native + Expo (TypeScript) | Finanças pessoais: dashboard, transações, objetivos, poupança, câmbio |
| [**web**](apps/web) | React (Create React App) | Painel web de gestão financeira com câmbio EUR |
| [**backend**](apps/backend) | Node.js + Express + Sequelize | API REST com SQLite — transações e categorias |

## 🏗️ Estrutura

```
financas/
├── apps/
│   ├── mobile/    # App Expo (ex-FinancasApp)
│   ├── web/       # Painel React (ex-Gerenciador_Finance)
│   └── backend/   # API Express + SQLite (ex-Gerenciador/backend)
└── README.md
```

> **Consolidação (2026-08-05):** este monorepo unifica 3 repositórios históricos
> (`FinancasApp`, `Gerenciador_Finance`, `Gerenciador`). O `Gerenciador` tinha
> frontend vazio e node_modules commitados — ficou só o backend, limpo.

## 🚀 Como correr

```bash
# API (porta 3001)
cd apps/backend
npm install
npm start

# Painel web (porta 3000)
cd apps/web
npm install
npm start          # se o Node ≥17 reclamar do webpack: NODE_OPTIONS=--openssl-legacy-provider npm start

# App móvel
cd apps/mobile
npm install
npx expo start     # Expo Go / emulador
```

## 🔒 Segurança

- `node_modules` e artefactos de build excluídos
- API externa de câmbio (`exchangerate-api.com`) — sem chaves no repositório

## 📄 Licença

MIT © [Wellison Oliveira](https://github.com/mannowell)
