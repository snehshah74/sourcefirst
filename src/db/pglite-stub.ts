// Stand-in for PGlite in Cloudflare Workers builds (see next.config.ts).
// Production always has DATABASE_URL, so the embedded database is never reached there;
// aliasing it away keeps ~15 MB of WASM out of the Worker bundle.
const unavailable = () => {
  throw new Error("PGlite (embedded Postgres) is not available on Cloudflare Workers. Set DATABASE_URL.");
};
export class PGlite {
  constructor() {
    unavailable();
  }
}
export const drizzle = unavailable;
export const migrate = unavailable;
