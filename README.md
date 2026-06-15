# VirtuSight

> Multi-VPS monitoring dashboard — see all your servers in one place.

[![Status](https://img.shields.io/badge/status-MVP-yellow)](https://github.com/maulian17/VirtuSight)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**VirtuSight** is a lightweight monitoring dashboard for tracking multiple VPSs in real time. Each VPS runs a small agent that sends metrics to a central dashboard, which displays CPU, RAM, disk, network stats, and configurable service health checks.

## Features

- 🖥️ **Real-time metrics** for unlimited VPSs (CPU, RAM, Disk, Network, Load, Uptime)
- 🌍 **Auto-detect** location, hostname, OS, and hardware specs
- 🔍 **Service health checks** (HTTP/HTTPS, TCP, ICMP ping)
- 📊 **Historical charts** (1h, 24h, 7d, 30d)
- 🔔 **In-app alerts** with toast notifications and history
- 🔐 **Password-protected** dashboard
- 🌐 **Cloudflare Tunnel** ready for public access
- 📦 **Lightweight agent** (~10 MB RAM, < 0.5% CPU)
- 🐳 **Docker** deployment

## Architecture

```
┌──────────┐  ┌──────────┐  ┌──────────────┐  ┌──────────┐
│ VPS-1    │  │ VPS-2    │  │ VPS-3        │  │ VPS-4    │
│ (Agent)  │  │ (Agent)  │  │ (Dashboard + │  │ (Agent)  │
│          │  │          │  │  Agent)      │  │          │
└────┬─────┘  └────┬─────┘  └──────┬───────┘  └────┬─────┘
     │             │               │                │
     │  HTTPS POST every 15s       │                │
     └─────────────┴───────────────┴────────────────┘
                                   │
                                   ▼
                    ┌──────────────────────────────┐
                    │ VirtuSight Dashboard         │
                    │ (Next.js 15 + Drizzle + SQLite)│
                    │ monitor.maulian.my.id        │
                    └──────────────────────────────┘
```

## Project Structure

```
virtusight/
├── apps/
│   ├── dashboard/         # Next.js 15 dashboard
│   └── agent/             # Node.js agent (runs on each VPS)
├── packages/
│   └── shared/            # Shared TypeScript types
├── PRD.md                 # Product Requirements Document
├── docker-compose.yml     # Local dev stack (TODO)
├── package.json           # Monorepo config
└── README.md
```

## Quick Start (Development)

```bash
# Install all dependencies
npm install

# Run dashboard in dev mode (port 3000)
npm run dev:dashboard

# Run agent in dev mode (separate terminal)
cd apps/agent
DASHBOARD_URL=http://localhost:3000 API_KEY=dev-key npm run dev
```

## Deployment

Production deployment uses Docker Compose. See [`apps/dashboard/Dockerfile`](apps/dashboard/Dockerfile) and [`docker-compose.yml`](docker-compose.yml).

## Tech Stack

- **Dashboard**: Next.js 15, TypeScript, Tailwind CSS, shadcn/ui
- **Database**: SQLite (via Drizzle ORM)
- **Real-time**: Server-Sent Events (SSE)
- **Agent**: Node.js 18+, `systeminformation` package
- **Deployment**: Docker Compose
- **Tunnel**: Cloudflare Tunnel

## Status

- [x] PRD finalized
- [ ] Dashboard (Next.js 15)
- [ ] Agent (Node.js)
- [ ] Database schema (Drizzle)
- [ ] In-app alerts
- [ ] Service health checks
- [ ] Docker deployment
- [ ] Cloudflare Tunnel setup

See [PRD.md](PRD.md) for the full specification.

## License

MIT
