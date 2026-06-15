# PRD: VirtuSight — Multi-VPS Monitoring Dashboard

> **Status**: FINAL v1.0
> **Author**: Kang Hermen
> **Date**: 2026-06-16
> **Owner**: Maul (Maulian Andita)

---

## Summary of Final Decisions

| Item | Decision |
|---|---|
| Project name | **VirtuSight** |
| Monitored VPS (4) | chashierhub, goolin, kanghermen, shicistudio |
| Location detection | Auto-detect (IP geolocation + timezone) |
| Dashboard host | **shicistudio** (salah satu dari 4 VPS) |
| Domain | **monitor.maulian.my.id** |
| Update interval | **15 detik** (configurable per server) |
| Alerts | **In-app only** (no external channels) |
| Public status page | Post-MVP (skip for now) |
| Service health checks | ✅ In MVP (HTTP/TCP/ping) |
| Auth | Single password (no email), default `abcd1234`, changeable in dashboard |
| Tech stack | Next.js 15 + TypeScript + Tailwind v4 + shadcn/ui + Drizzle + SQLite + Node agent |
| Deployment | Docker Compose di shicistudio, Cloudflare Tunnel untuk domain |
| Dev environment | kanghermen (current VPS), tunnel via dev.monitor.maulian.my.id |
| GitHub | https://github.com/maulian17/VirtuSight.git |

---

## 1. Overview

**VirtuSight** adalah dashboard monitoring real-time untuk memantau multiple VPS sekaligus dari satu tempat. Tiap VPS menjalankan agent ringan yang mengirim metrics ke central dashboard server. Dashboard menampilkan kondisi tiap server, historical charts, dan alert otomatis.

### Problem
- Punya 4+ VPS di lokasi berbeda
- Harus login SSH satu-satu buat cek `htop`, `df -h`, `uptime`
- Nggak ada gambaran holistic: mana yang sehat, mana yang perlu attention
- Susah detect masalah sebelum jadi downtime

### Solution
- Single dashboard yang nampilin semua VPS dalam 1 view
- Real-time metrics + historical trend
- Auto-alert via Telegram/Discord kalo ada yang nggak beres
- Health check buat services (web, API, DB) di tiap VPS
- Optional: public status page (mirror UptimeRobot)

### Success Metrics
- ✅ 4 VPS Lo semua ke-monitor
- ✅ Real-time update < 30 detik
- ✅ Alert sampai di Telegram < 1 menit setelah issue
- ✅ Dashboard bisa diakses via Cloudflare Tunnel
- ✅ Ringan: agent < 15 MB RAM per VPS, dashboard < 500 MB

---

## 2. Target User

### Primary: Maul (lo sendiri)
- Solo dev / homelab enthusiast
- Punya beberapa VPS untuk berbagai project
- Butuh quick overview tanpa harus SSH kemana-mana

### Future
- Teman / komunitas yang juga punya multiple VPS
- Mungkin SaaS-ify kalau ada demand

---

## 3. Scope

### ✅ In Scope (MVP)
- [ ] Register unlimited VPS (unlimited = no hard cap)
- [ ] Real-time metrics per VPS:
  - CPU usage (%)
  - RAM usage (used / total, %)
  - Disk usage (used / total, %, per mount)
  - Network I/O (rx/tx bytes/sec)
  - Uptime
  - Load average
- [ ] Historical charts:
  - 1 hour, 24 hours, 7 days, 30 days
- [ ] Service health checks per VPS:
  - HTTP/HTTPS endpoint
  - TCP port
  - Ping (ICMP)
- [ ] Alert system (in-app only):
  - Trigger: CPU > 90%, RAM > 90%, Disk > 85%, service down
  - Display: In-app notification (toast/banner di dashboard) + alert history page
  - Cooldown: 5 menit (biar nggak spam)
  - **No external channels** (Telegram/Discord/email — semua skip, fokus in-app)
- [ ] Auth: 1 user (lo) pakai email + password
- [ ] Public status page (read-only, optional)
- [ ] Dark mode

### ❌ Out of Scope (nanti aja)
- Multi-user dengan role/permissions
- Container metrics (per-Docker stats)
- Custom dashboard widgets
- Mobile app (web responsive cukup dulu)
- Logs aggregation
- Distributed tracing
- Auto-remediation (restart service otomatis)

---

## 4. Tech Stack

| Layer | Pilihan | Alasan |
|---|---|---|
| **Agent** | Node.js + `systeminformation` | Ringan (~10 MB), cross-platform, install gampang |
| **Frontend** | **Next.js 15** (App Router) + TypeScript | Fullstack React, modern, banyak resource |
| **UI Components** | shadcn/ui + Tailwind CSS | Clean, copy-paste, customizable |
| **Charts** | Recharts | React-friendly, cukup buat monitoring use case |
| **Backend** | Next.js API routes + Server Actions | Single codebase, less deployment friction |
| **Database** | SQLite (dev) → PostgreSQL (prod) | Simple start, scale-able nanti |
| **Time-series** | Regular table + index (start) → TimescaleDB (nanti) | Premature optimization is evil |
| **Real-time** | Server-Sent Events (SSE) | Simpler dari WebSocket, cukup buat 1-way push |
| **Auth** | Custom password-only (bcrypt + JWT cookie) | MVP single-user, simple |
| **Alerts** | In-app only (no external) | MVP focus, simple |
| **Deployment** | Docker Compose di VPS | Reproducible, easy rollback |
| **Tunnel** | Cloudflare Tunnel (existing) | Udah disetup, tinggal add ingress |

---

## 5. User Flows

### Flow 1: First-time setup
1. Deploy dashboard ke VPS via Docker
2. Login pertama kali → setup admin user
3. Dapat API key untuk register agent
4. Di VPS baru, install agent + set API key
5. Agent mulai kirim metrics dalam 30 detik
6. VPS muncul di dashboard

### Flow 2: Daily monitoring
1. Buka `https://monitor.kanghermen.web.id`
2. Lihat overview: 4 cards per VPS (CPU, RAM, Disk, Status)
3. Klik salah satu VPS → detail page dengan charts
4. Pilih time range (1h/24h/7d/30d)
5. Kalo ada yang kuning/merah, klik → lihat detail

### Flow 3: Alert triggered
1. CPU di VPS-2 spike ke 95%
2. Agent detect, kirim ke dashboard
3. Dashboard evaluate rule → trigger alert
4. Kirim Telegram message ke bot Lo
5. Cooldown 5 menit, no spam
6. CPU turun → recovery message

### Flow 4: Add service health check
1. Di VPS detail page, klik "Add Health Check"
2. Form: Name, Type (HTTP/TCP/Ping), URL/Host, Interval
3. Save → check jalan tiap 30 detik
4. Status indicator di VPS card

---

## 6. Pages / Routes

| Route | Purpose | Auth |
|---|---|---|
| `/login` | Login page | Public |
| `/` | Overview (all VPS in grid) | Required |
| `/servers/[id]` | VPS detail + charts | Required |
| `/servers/[id]/services` | Service health checks | Required |
| `/alerts` | Alert history & rules | Required |
| `/settings` | User settings, API keys | Required |
| `/status` | **Public** status page | Public |
| `/api/ingest` | Agent push metrics (POST) | API Key |
| `/api/servers` | CRUD VPS (REST) | Auth |
| `/api/health/[serverId]` | Trigger health check (GET) | API Key |

---

## 7. Data Model

### Server
| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| name | string | "VPS-SGP", "VPS-JKT" |
| region | string | "Singapore", "Jakarta", optional |
| tags | string[] | ["production", "telegram-bot"] |
| api_key_hash | string | bcrypt, untuk agent auth |
| created_at | timestamp | auto |
| last_seen | timestamp | null kalau offline |

### Metric (one row per scrape)
| Field | Type | Notes |
|---|---|---|
| id | bigint | PK, autoincrement |
| server_id | UUID | FK |
| timestamp | timestamp | indexed |
| cpu_percent | float | 0-100 |
| ram_used | bigint | bytes |
| ram_total | bigint | bytes |
| disk_used | bigint | bytes |
| disk_total | bigint | bytes |
| net_rx_bytes | bigint | total rx |
| net_tx_bytes | bigint | total tx |
| load_1m, load_5m, load_15m | float | |
| uptime_seconds | bigint | |

### HealthCheck
| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| server_id | UUID | FK |
| name | string | "Hermes Dashboard" |
| type | enum | "http", "tcp", "ping" |
| target | string | URL, host:port, or IP |
| interval_seconds | int | default 30 |
| timeout_seconds | int | default 10 |
| last_status | enum | "up", "down", "unknown" |
| last_checked | timestamp | |

### HealthCheckResult
| Field | Type | Notes |
|---|---|---|
| id | bigint | PK |
| health_check_id | UUID | FK |
| timestamp | timestamp | |
| status | enum | "up", "down" |
| response_ms | int | for HTTP, ping time |
| error | string | nullable |

### AlertRule
| Field | Type | Notes |
|---|---|---|
| id | UUID | PK |
| server_id | UUID | FK, nullable (null = applies to all) |
| metric | string | "cpu", "ram", "disk", "service_down" |
| condition | string | ">", "<", "==" |
| threshold | float | depends on metric |
| duration_seconds | int | how long before trigger (avoid flapping) |
| channel | enum | "telegram", "discord", "all" |
| enabled | bool | |

### AlertEvent
| Field | Type | Notes |
|---|---|---|
| id | bigint | PK |
| rule_id | UUID | FK |
| server_id | UUID | FK |
| triggered_at | timestamp | |
| resolved_at | timestamp | nullable |
| value | float | value that triggered |
| message | text | human-readable |
| sent_to | string | which channel |

### Settings (single, since MVP is single-user)
| Field | Type | Notes |
|---|---|---|
| id | int | PK, always 1 (singleton) |
| password_hash | string | bcrypt |
| dashboard_password_initial | string | default "abcd1234" |
| created_at | timestamp | |
| updated_at | timestamp | |

---

## 8. Agent Spec

### Tech
- **Runtime**: Node.js 18+ (udah ada di semua VPS)
- **Package size**: ~5 MB
- **Memory**: 10-15 MB RSS
- **CPU**: < 0.5% average

### Data Collected
- CPU: percentage + per-core + load average
- RAM: used, total, swap
- Disk: per-mountpoint, used/total
- Network: bytes rx/tx, packets rx/tx, errors
- System: uptime, hostname, OS, kernel
- Services: optional HTTP/TCP/ping checks (configurable per server)

### Transport
- HTTPS POST to `/api/ingest` every 15 seconds
- Payload: ~2-5 KB JSON
- Auth: `Authorization: Bearer <api_key>` header
- Retry: 3x exponential backoff on failure
- Local cache: 100 data points (if offline, store & send on reconnect)

### Installation
- Single shell script: `curl -fsSL ... | bash`
- Generates random API key
- Reads key from stdin/env, sends to dashboard
- Runs as systemd service (auto-restart)
- Updates via `npm update -g @vps-pulse/agent`

---

## 9. UI/UX Requirements

### Visual Style
- Clean, modern, dark-mode by default
- Color palette:
  - Healthy: green (`#10b981`)
  - Warning: amber (`#f59e0b`)
  - Critical: red (`#ef4444`)
  - Unknown: gray (`#6b7280`)

### Layout
- **Overview page**: Grid of server cards (responsive, 1/2/3/4 columns)
- Each card shows:
  - Server name + region tag
  - Status indicator (dot)
  - Mini progress bars: CPU, RAM, Disk
  - Uptime
  - Last seen timestamp
- Click card → expand to detail view with full charts

### Responsive
- Mobile-first
- Works on phone, tablet, desktop
- Card grid: 1 col (mobile), 2 col (tablet), 3-4 col (desktop)

### Accessibility
- WCAG 2.1 AA compliant
- Keyboard navigation
- Screen reader friendly
- High contrast mode

### Performance
- Initial page load < 2 seconds
- Real-time updates via SSE, no polling on client
- Optimistic UI for actions

---

## 10. Alert System (In-App Only)

### Trigger Conditions
| Metric | Default Threshold |
|---|---|
| CPU usage | > 90% for 2 min |
| RAM usage | > 90% for 2 min |
| Disk usage | > 85% |
| Load average | > 2x CPU count for 5 min |
| Service down | 3 consecutive failed checks |

### Alert Display (In-App)
1. **Real-time toast notification** muncul di pojok kanan atas dashboard
2. **Alert counter badge** di sidebar/navbar (nunjukin berapa active alert)
3. **Alert banner** di server card (yellow/red color)
4. **Alert history page** di `/alerts` — list semua alert dengan filter
5. **Browser notification** (optional, pake `Notification` API, kalo user kasih izin)

### Alert Data Model
```
AlertEvent {
  id, rule_id, server_id
  triggered_at, resolved_at (nullable)
  value (the metric value that triggered)
  message (human-readable)
  severity: 'warning' | 'critical'
  acknowledged: bool (user bisa ack biar ilang dari active list)
}
```

### Alert UI Example

**Toast notification (pojok kanan atas):**
```
🚨 VirtuSight Alert
shicistudio: CPU 95.3% (> 90% for 2 min)
[Details] [Dismiss]
```

**Server card banner:**
```
┌──────────────────────────────┐
│ shicistudio         🔴 ALERT │
│ CPU 95% | RAM 60% | Disk 50% │
│ "CPU usage exceeded 90%"     │
└──────────────────────────────┘
```

**Alert history page (/alerts):**
| Time | Server | Metric | Value | Status |
|---|---|---|---|---|
| 14:23 | shicistudio | CPU | 95.3% | 🔴 Active |
| 13:45 | goolin | Disk | 87% | ✅ Resolved (15 min) |
| 12:10 | chashierhub | HTTP /api | 503 | 🔴 Active |

### Anti-spam
- Per-rule cooldown: 5 min between same alert on same server
- Recovery auto-detected: kalo metric turun, alert status jadi "resolved"
- **Acknowledge**: user bisa klik "ack" biar alert ilang dari active list tapi tetep di history
- **Maintenance mode**: pause alerts untuk server tertentu selama X jam (planned downtime)

### Future (Post-MVP, Easy to Add)
Karena design extensible, tinggal tambah channel lain nanti:
- Discord webhook (config per alert rule)
- Email SMTP
- Ntfy.sh push
- Webhook URL (custom integration)

TAPI untuk MVP: **in-app only, no external**. Fokus ke dashboard UX yang bagus dulu.

---

## 11. Done Criteria

- [ ] **Functional**
  - [ ] Agent install di 4 VPS Lo, semua ke-register
  - [ ] Real-time metrics update tiap 15 detik
  - [ ] Charts nampilin historical data (minimal 24 jam)
  - [ ] Alert diterima di Telegram (tested 1 trigger)
  - [ ] Public status page accessible
  - [ ] Login + auth works

- [ ] **Non-functional**
  - [ ] Dashboard load < 2s di VPS 3.6GB
  - [ ] Agent < 15 MB RAM per VPS
  - [ ] SQLite handles 4 VPS × 1 metric/15s = 23,040 rows/day (smooth)
  - [ ] No memory leak setelah 24 jam run

- [ ] **Documentation**
  - [ ] README dengan install steps
  - [ ] Agent install one-liner documented
  - [ ] API key rotation procedure

- [ ] **Deployment**
  - [ ] Deployed di VPS Lo via Docker
  - [ ] Accessible via `https://monitor.kanghermen.web.id`
  - [ ] Cloudflare Access protecting dashboard
  - [ ] Agent di 4 VPS Lo jalan sebagai systemd service

---

## 12. Decisions Log (All Resolved)

### Infrastructure
- [x] **4 VPS info**: chashierhub, goolin, kanghermen, shicistudio — semua Ubuntu, untuk web app
- [x] **Central dashboard di mana?**: shicistudio (salah satu dari 4 VPS)
- [x] **Domain**: monitor.maulian.my.id (deploy di shicistudio)

### Functional
- [x] **Alert channel**: **In-app only** (no Telegram/Discord/email di MVP)
- [x] **Bot Telegram**: skip
- [x] **Service health checks**: ✅ di MVP (HTTP/TCP/ping)
- [x] **Public status page**: skip (post-MVP)
- [x] **Update frequency**: 15 detik (configurable per server)

### UI/UX
- [x] **Light mode**: dark-only untuk MVP (bisa ditambah post-MVP)
- [x] **Custom naming**: 4 nickname udah didefinisi (chashierhub, goolin, kanghermen, shicistudio)
- [x] **Lokasi**: auto-detect (IP geolocation + timezone)

### Technical
- [x] **Tech stack**: confirmed (Next.js 15, SQLite, Tailwind, shadcn/ui, Drizzle, Node agent, SSE)
- [x] **Realtime approach**: SSE (simpler dari WebSocket)
- [x] **Database**: SQLite dulu, PostgreSQL nanti kalo perlu
- [x] **Agent language**: Node.js (udah familiar di semua VPS)

### TBD (bisa ditanyain nanti)
- [ ] GitHub username + repo name (untuk version control)
- [ ] Default admin email/password (untuk first login)
- [ ] Specific alert thresholds (atau pake default aja)

---

## 13. Phased Delivery (suggested)

### Phase 1: MVP (1-2 minggu)
- Core metrics (CPU, RAM, Disk, Net)
- Real-time dashboard
- Agent for 4 VPS
- Basic alert (Telegram, CPU/RAM threshold)

### Phase 2: Polish (1 minggu)
- Historical charts
- Public status page
- Auth
- Service health checks

### Phase 3: Nice-to-have (ongoing)
- Light mode
- Mobile responsive improvements
- Custom dashboard layouts
- Webhook integrations

---

## 14. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| SQLite bottleneck at scale | Migrate to PostgreSQL when > 10 VPS |
| Agent consumes too much RAM | Use Go instead of Node (future) |
| Real-time SSE not enough | Upgrade to WebSocket if needed |
| Bot Telegram spam | Cooldown + maintenance mode |
| Lost metrics during network outage | Local cache in agent (100 points buffer) |
| Security: agent API key leaked | Key rotation, IP whitelist (Cloudflare Tunnel) |
| Privacy: metrics bisa dipake orang lain | HTTPS + API key + Cloudflare Access |

---

## 15. Out of Band Decisions

Items yang gw asumsikan udah OK, kasih tau kalo nggak:

- ✅ Project name: **VirtuSight** (final, sesuai GitHub repo)
- ✅ Single-user mode untuk MVP
- ✅ English UI (atau mau Indonesian? gampang di-i18n)
- ✅ Standard retention: 30 days raw, 1 year aggregated
- ✅ Default update interval: 15 detik
- ✅ Standard color palette
- ✅ Telegram for alerts (extendable later)

---

**Next step**: Lo review, jawab open questions di section 12, kasih tau kalo ada yang mau diubah. Setelah final, gw langsung mulai coding via OpenCode! 🚀
