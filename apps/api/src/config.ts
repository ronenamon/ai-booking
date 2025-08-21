type Config = {
  PORT: number;
  NODE_ENV: string;
  MONGO_URL: string;
  REDIS_URL: string;
  CORS_ORIGIN: string;
};

function requireEnv(name: string, fallback?: string): string {
  const val = process.env[name] ?? fallback;
  if (val === undefined || val === "") {
    throw new Error(`Missing required env var: ${name}`);
  }
  return val;
}

export const config: Config = {
  PORT: Number(requireEnv("PORT", "4000")),
  NODE_ENV: requireEnv("NODE_ENV", "development"),
  MONGO_URL: requireEnv("M
