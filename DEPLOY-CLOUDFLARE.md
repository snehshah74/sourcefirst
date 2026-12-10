# Moving the website from Vercel to Cloudflare Workers

SourceFirst is a dynamic Next.js app (API routes, sign-in, database), so it runs on **Cloudflare Workers**
through the OpenNext adapter. Cloudflare Pages only hosts static Next.js sites, so it is not used.
The 15-minute crawler stays on GitHub Actions and the database stays on Supabase; only the website moves.

## 1. Deploy to a workers.dev URL first (Vercel keeps running)
```bash
npm ci
npx wrangler login
npm run cf:preview        # optional: run it locally in the Workers runtime
```
Set the secrets (each command prompts for the value; nothing is stored in git):
```bash
npx wrangler secret put DATABASE_URL          # Supabase Transaction pooler URI (port 6543)
npx wrangler secret put BETTER_AUTH_SECRET    # same value as on Vercel, or users are signed out
npx wrangler secret put CRON_SECRET           # same value as on Vercel and in GitHub
npx wrangler secret put RESEND_API_KEY        # recommended email provider on Workers (see below)
# optional: GOOGLE_CLIENT_SECRET, SMTP_USER, SMTP_PASS
```
Plain (non-secret) values go in `wrangler.jsonc` under `vars`: add `BETTER_AUTH_URL`, `SITE_URL`,
`EMAIL_FROM` and `GOOGLE_CLIENT_ID` there, using your final URL. Then:
```bash
npm run cf:deploy
```
The first deploy prints a `https://sourcefirst.<account>.workers.dev` URL.

## 2. Check before switching anything
- `/status` shows "Healthy" and a recent crawl.
- Sign up, sign in, sign out, and run a password reset (this tests email).
- Save a job and create an alert.

## 3. Switch over
1. Cloudflare dashboard → Workers & Pages → sourcefirst → Settings → Domains & Routes → add your custom domain
   (the domain must use Cloudflare DNS; otherwise add it to Cloudflare first).
2. Update `BETTER_AUTH_URL` and `SITE_URL` in `wrangler.jsonc` to the final URL and redeploy.
3. Update the GitHub Actions secret `SITE_URL`. The crawl workflow calls the database directly, so nothing else changes there.
4. If you use Google sign-in, add `https://<final-domain>/api/auth/callback/google` as an authorized redirect URI.

## 4. Remove it from Vercel (only after step 2 passes on the live domain)
Keep the Vercel project for a few days as a rollback, then delete it in Vercel → Project → Settings → Delete Project.

## Known differences and risks
- **Email:** Gmail SMTP through nodemailer opens raw TCP connections, which is unreliable on Workers. Use Resend
  (`RESEND_API_KEY` + `EMAIL_FROM`); the code already supports it. Resend needs a verified domain to email other people.
- **Database connections:** Workers cannot reuse a connection across requests, so on Workers each `getDb()` call opens its
  own single-connection pool (`src/db/index.ts`). Keep using the Supabase Transaction pooler. If latency is high, put
  Cloudflare Hyperdrive in front of Supabase and bind it in `wrangler.jsonc`.
- **Size limit:** the bundle is about 2.8 MiB gzipped, just under the 3 MiB Workers Free limit. Adding dependencies may
  push it over and require the Workers Paid plan.
- **Vercel Analytics and Speed Insights** were removed. Cloudflare Web Analytics is the free replacement.
- **No Vercel cron:** `vercel.json` was deleted. The GitHub Actions crawler was already the main scheduler.
- This was built and the Worker bundle checked with `wrangler deploy --dry-run`, but it has **not** been run against a
  live database or deployed. Run steps 1 and 2 before relying on it.
