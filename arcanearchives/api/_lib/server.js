// Shared server helpers. The leading underscore keeps this folder from being deployed as a Vercel route.
import admin from "firebase-admin";
import Stripe from "stripe";

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

export function db() {
  if (!admin.apps.length) {
    const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY } = process.env;
    if (!FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY) {
      throw httpError(500, "Server is not configured: missing Firebase admin environment variables.");
    }
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: FIREBASE_PROJECT_ID,
        clientEmail: FIREBASE_CLIENT_EMAIL,
        privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    });
  }
  return admin.firestore();
}

export async function requireUser(req) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) throw httpError(401, "Sign in required");
  db(); // ensures the admin app is initialised
  try {
    return await admin.auth().verifyIdToken(header.slice(7));
  } catch {
    throw httpError(401, "Your session has expired. Please sign in again.");
  }
}

export async function isAdminUser(user) {
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (adminEmail && user.email && user.email.toLowerCase() === adminEmail && user.email_verified !== false) return true;
  const snap = await db().collection("admins").doc(user.uid).get();
  return snap.exists;
}

export async function isMemberUser(user) {
  if (await isAdminUser(user)) return true;
  const snap = await db().collection("users").doc(user.uid).get();
  return ["active", "trialing"].includes(snap.data()?.membershipStatus);
}

export async function requireAdmin(req) {
  const user = await requireUser(req);
  if (!(await isAdminUser(user))) throw httpError(403, "Admin access required");
  return user;
}

export async function requireMember(req) {
  const user = await requireUser(req);
  if (!(await isMemberUser(user))) throw httpError(403, "An active membership is required");
  return user;
}

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw httpError(500, "Server is not configured: missing STRIPE_SECRET_KEY.");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export function send(res, status, body) {
  res.status(status).json(body);
}

export function method(req, ...allowed) {
  if (!allowed.includes(req.method)) throw httpError(405, "Method not allowed");
}

export function handler(fn) {
  return async (req, res) => {
    try {
      await fn(req, res);
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500) console.error(e);
      send(res, status, { error: status >= 500 && !e.status ? "Server error" : e.message });
    }
  };
}

export { httpError };

export function cleanHttpsUrl(value, label) {
  const v = String(value || "").trim();
  if (!v) return "";
  let u;
  try { u = new URL(v); } catch { throw httpError(400, `${label} must be a valid URL`); }
  if (u.protocol !== "https:") throw httpError(400, `${label} must start with https://`);
  return u.toString();
}
