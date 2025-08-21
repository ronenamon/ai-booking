import { Router } from "express";
import mongoose from "mongoose";
import type { Redis } from "ioredis";

export function makeHealthRouter(opts: {
  redis: Redis;
  version: string;
  env: string;
}) {
  const router = Router();

  router.get("/health", async (_req, res) => {
    // Mongo status
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    const mongoStates = ["disconnected", "connected", "connecting", "disconnecting"] as const;
    const mongoStateIndex = mongoose.connection.readyState;
    const mongo =
      mongoStates[mongoStateIndex] ?? `unknown(${mongoStateIndex})`;

    // Redis ping with timeout
    let redisStatus = "ok";
    try {
      const result = await Promise.race([
        opts.redis.ping(),
        new Promise<string>((_, rej) =>
          setTimeout(() => rej(new Error("redis-timeout")), 800)
        )
      ]);
      if (result !== "PONG") redisStatus = `unexpected:${String(result)}`;
    } catch (e: any) {
      redisStatus = `error:${e?.message ?? "unknown"}`;
    }

    res.json({
      ok: mongo === "connected" && redisStatus === "ok",
      env: opts.env,
      version: opts.version,
      mongo,
      redis: redisStatus,
      time: new Date().toISOString()
    });
  });

  return router;
}
