/**
 * VirtuSight Agent
 * Runs on each VPS, sends metrics to dashboard every N seconds.
 */

const DASHBOARD_URL = process.env.DASHBOARD_URL || "http://localhost:3000";
const INGEST_TOKEN = process.env.INGEST_TOKEN || process.env.API_KEY || "";
const INTERVAL_SECONDS = parseInt(process.env.INTERVAL_SECONDS || "15", 10);
const SERVER_NAME = process.env.SERVER_NAME || require("os").hostname();

if (!INGEST_TOKEN) {
  console.error("❌ API_KEY or INGEST_TOKEN is required. Set API_KEY (or INGEST_TOKEN) in environment or .env file.");
  process.exit(1);
}

async function collectMetrics() {
  const si = await import("systeminformation");
  const [cpu, mem, fs, net, os] = await Promise.all([
    si.currentLoad(),
    si.mem(),
    si.fsSize(),
    si.networkStats(),
    si.osInfo(),
  ]);

  return {
    server_name: SERVER_NAME,
    timestamp: new Date().toISOString(),
    cpu: {
      percent: Math.round(cpu.currentLoad * 10) / 10,
      cores: cpu.cpus.length,
    },
    memory: {
      used: mem.active,
      total: mem.total,
      percent: Math.round((mem.active / mem.total) * 1000) / 10,
    },
    disk: fs.map((d) => ({
      mount: d.mount,
      used: d.used,
      total: d.size,
      percent: Math.round(d.use * 10) / 10,
    })),
    network: net.map((n) => ({
      iface: n.iface,
      rx_bytes: n.rx_bytes,
      tx_bytes: n.tx_bytes,
      rx_sec: n.rx_sec,
      tx_sec: n.tx_sec,
    })),
    load: {
      load1: cpu.avgLoad || 0,
      load5: 0,
      load15: 0,
    },
    os: {
      platform: os.platform,
      distro: os.distro,
      kernel: os.kernel,
      arch: os.arch,
    },
  };
}

async function sendMetrics(metrics: any) {
  const url = `${DASHBOARD_URL}/api/ingest`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${INGEST_TOKEN}`,
      },
      body: JSON.stringify(metrics),
    });
    if (!res.ok) {
      console.error(`❌ Failed: ${res.status} ${res.statusText}`);
    } else {
      console.log(`✅ Sent: CPU ${metrics.cpu.percent}% | RAM ${metrics.memory.percent}%`);
    }
  } catch (err) {
    console.error(`❌ Error: ${(err as Error).message}`);
  }
}

async function main() {
  console.log(`🚀 VirtuSight Agent starting`);
  console.log(`   Server: ${SERVER_NAME}`);
  console.log(`   Dashboard: ${DASHBOARD_URL}`);
  console.log(`   Interval: ${INTERVAL_SECONDS}s`);

  const tick = async () => {
    try {
      const metrics = await collectMetrics();
      await sendMetrics(metrics);
    } catch (err) {
      console.error(`❌ Tick failed: ${(err as Error).message}`);
    }
  };

  await tick(); // Initial tick
  setInterval(tick, INTERVAL_SECONDS * 1000);
}

main();
