import { z } from "zod";

export const ingestPayloadSchema = z.object({
  server_name: z.string().min(1).max(64),
  timestamp: z.string().optional(),
  cpu: z.object({
    percent: z.number().min(0).max(100),
    cores: z.number().int().min(1).max(256),
  }),
  memory: z.object({
    used: z.number().int().min(0),
    total: z.number().int().min(1),
    percent: z.number().min(0).max(100),
  }),
  disk: z.array(
    z.object({
      mount: z.string(),
      used: z.number().int().min(0),
      total: z.number().int().min(1),
      percent: z.number().min(0).max(100),
    })
  ),
  network: z.array(
    z.object({
      iface: z.string(),
      rx_bytes: z.number().int().min(0),
      tx_bytes: z.number().int().min(0),
      rx_sec: z.number().min(0).optional(),
      tx_sec: z.number().min(0).optional(),
    })
  ),
  load: z.object({
    load1: z.number().min(0),
    load5: z.number().min(0).optional(),
    load15: z.number().min(0).optional(),
  }),
  os: z.object({
    platform: z.string().optional(),
    distro: z.string().optional(),
    kernel: z.string().optional(),
    arch: z.string().optional(),
  }),
  uptime_seconds: z.number().int().min(0).optional(),
});

export type IngestPayload = z.infer<typeof ingestPayloadSchema>;

export const serverRegisterSchema = z.object({
  name: z.string().min(1).max(64).regex(/^[a-zA-Z0-9_-]+$/),
  hostname: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export type ServerRegister = z.infer<typeof serverRegisterSchema>;
