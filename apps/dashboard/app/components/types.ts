export type LatestMetric = {
  cpu: number | null;
  ram: number;
  disk: number;
  timestamp: string | Date | null;
};

export type ServerSummary = {
  id: string;
  name: string;
  hostname: string | null;
  os: string | null;
  kernel: string | null;
  cpuCores: number | null;
  totalMemory: number | null;
  totalDisk: number | null;
  tags: string[] | null;
  lastSeen: string | Date | null;
  createdAt: string | Date;
  status: "online" | "idle" | "offline";
  latest: LatestMetric | null;
};

export type MetricPoint = {
  t: string;
  cpu: number | null;
  ram: number;
  disk: number;
  netRx: number | null;
  netTx: number | null;
  load1: number | null;
};
