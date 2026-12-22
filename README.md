# Deutschpass

A free web app for German citizenship prep: the Einbürgerungstest and telc Deutsch B1. It is a static site with no backend.

Deutschpass is independent and not affiliated with BAMF, telc, or any government body.

## Setup

You need Node 26 (the exact version is in `.nvmrc`).

```
npm ci
```

## Commands

| Command | What it does |
|---------|--------------|
| `npm run dev` | Starts the app at http://localhost:5173 |
| `npm run lint` | Runs ESLint |
| `npm run test` | Runs the tests once |
| `npm run typecheck` | Generates the route types and checks TypeScript |
| `npm run build` | Checks types, then writes the static site to `build/client` |

Content validation (`npm run validate:content`) arrives in milestone M1, together with the first content.

## Environment variables

Analytics are off by default. `VITE_ANALYTICS_ENABLED=true` turns them on, which for now only logs events to the browser console. See `.env.example`.

## More

- [Factory guide](docs/factory-guide.md): how this project is built with a team of agents
- [Requirements](requirements.md)
- [Decisions](docs/decisions.md): architecture, routing, and package choices
