# Arcane Archives — Rebuild Foundation

A complete replacement starter for the Arcane Archives web app: static multi-page frontend, Firebase Authentication, Vercel API routes, Stripe subscription checkout/webhook foundation, Cloudflare Stream live-input creation, and Firestore security rules.

## Before deploying
1. Copy `.env.example` into Vercel Project Settings → Environment Variables and fill every value.
2. Replace the public Firebase web config in `firebase-config.js`.
3. Enable Email/Password Authentication in Firebase.
4. Create a recurring GBP £128/month Stripe Price and configure the webhook URL `/api/webhooks/stripe`.
5. Configure Cloudflare Stream and create an API token with Stream read/write permissions.
6. Add your admin Firebase UID to Firestore collection `admins`, document ID = UID. (The `ADMIN_EMAIL` fallback is also supported.)
7. Deploy to Vercel and redeploy after changing environment variables.

## Pages
- `index.html` public landing
- `login.html` registration / login
- `dashboard.html` member home
- `vault.html` learning library shell
- `live.html` public broadcasts
- `private-streams.html` private broadcasts
- `calendar.html` member events
- `store.html` member store shell
- `admin.html` admin tools

## Important production work still required
This is a deployable foundation, not a finished production SaaS. Cloudflare webhook signature verification and live/offline event reconciliation are intentionally not enabled; recordings archive management, course/module CMS, admin member management, App Check, rate limiting, audit logging, full Stripe subscription reconciliation and customer portal edge cases need completing and testing before taking payments or relying on private broadcasts. The current stream list API issues playback tokens for members, but the generated playback manifest/player flow should be tested with your Cloudflare Stream account and player implementation. Use Stripe test mode until end-to-end tests pass.

Never commit `.env`, Firebase service-account JSON, private keys, Stripe secrets or Cloudflare API tokens. If any credential has been exposed, revoke it and issue a new one.
