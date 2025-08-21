import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import Redis from "ioredis";

import { config } from "./config.js";
import { logger } from "./logger.js";
import pkg from "../package.json" assert { type: "json" };
import { makeHealthRouter } from "./health.js";

async function main() {
  // Connect Mongo
  try {
    await mongoose.connect(config.MONGO_URL);
    logger.info("MongoDB connected");
  } catch (err) {
    logger.error("MongoDB connection error", err);
  }

  // Redis client
  const redis = new Redis(config.REDIS_URL);
  redis.on("error", (e) => logger.error("Redis error", e));
  redis.on("connect", () => logger.info("Redis connected"));

  // Express app
  const app = express();
  app.use(helmet());
  app.use(express.json());

  app.use(
    cors({
      origin: config.CORS_ORIGIN,
      credentials: true
    })
  );

  // Health route
  app.use(makeHealthRouter({ redis, version: pkg.version, env: config.NODE_ENV }));

  // Root ping (optional)
  app.get("/", (_req, res) => res.status(200).send("api-ok"));

  // Start server
  app.listen(config.PORT, () => {
    logger.info(`API listening on http://localhost:${config.PORT}`);
  });

  // Graceful shutdown
  const shutdown = async (sig: string) => {
    logger.info(`Received ${sig}, shutting down...`);
    try {
      await redis.quit();
      await mongoose.connection.close();
    } catch (e) {
      logger.error("Error during shutdown", e);
    } finally {
      process.exit(0);
    }
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((e) => {
  logger.error("Fatal error in bootstrap", e);
  process.exit(1);
});
