import { auth } from "./firebase.js";

// Calls a /api endpoint. Sends the Firebase ID token when a user is signed in.
export async function api(path, { method = "GET", body, auth: sendAuth = true } = {}) {
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (sendAuth && auth.currentUser) headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  let res;
  try {
    res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw Object.assign(new Error("Network error. Check your connection and try again."), { status: 0 });
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  return data;
}
