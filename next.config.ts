import path from "node:path";
import type { NextConfig } from "next";

// Cloudflare Workers builds (Workers Builds sets WORKERS_CI) can't use the embedded PGlite database
// and have a small size limit, so swap it for a stub there. Local dev and the crawler are unaffected.
const forWorkers = process.env.CF_BUILD === "1" || process.env.WORKERS_CI === "1";
const stub = "./src/db/pglite-stub.ts";

const nextConfig: NextConfig = {
  // Don't generate AGENTS.md (AI-assistant notes) in the project.
  agentRules: false,
  // PGlite loads its WASM/data files from its own package dir; pg has optional native deps.
  serverExternalPackages: forWorkers ? ["pg"] : ["@electric-sql/pglite", "pg"],
  turbopack: {
    root: path.resolve(import.meta.dirname),
    resolveAlias: forWorkers
      ? { "@electric-sql/pglite": stub, "drizzle-orm/pglite": stub, "drizzle-orm/pglite/migrator": stub }
      : undefined,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
