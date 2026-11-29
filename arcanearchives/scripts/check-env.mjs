// Build-time environment check. It only warns, so a missing variable never blocks a deploy;
// set STRICT_ENV=1 in Vercel to make missing variables fail the build.
const required = [
  "FIREBASE_PROJECT_ID", "FIREBASE_CLIENT_EMAIL", "FIREBASE_PRIVATE_KEY", "ADMIN_EMAIL", "APP_URL",
  "STRIPE_SECRET_KEY", "STRIPE_PRICE_ID", "STRIPE_WEBHOOK_SECRET",
];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  console.warn(`[check-env] Missing environment variables: ${missing.join(", ")}`);
  if (process.env.STRICT_ENV === "1") process.exit(1);
} else {
  console.log("[check-env] All required environment variables are set.");
}
