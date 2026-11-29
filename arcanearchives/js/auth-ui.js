import { auth, configured, onAuthStateChanged, signOut } from "./firebase.js";
import { api } from "./api.js";

// Shared by every app page: guards login, fills user details and reveals the Admin link for admins only.
const required = document.body.dataset.auth === "required";
let resolveReady;
export const whenAuth = new Promise((r) => (resolveReady = r));

document.querySelectorAll("[data-signout]").forEach((b) => b.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "index.html";
}));

function showConfigError() {
  const main = document.querySelector(".page-content") || document.body;
  main.insertAdjacentHTML("afterbegin", '<p class="notice error">Firebase is not configured. Add your web API key and app ID to firebase-config.js.</p>');
}

if (!configured) {
  showConfigError();
  resolveReady({ user: null, role: { isAdmin: false, isMember: false } });
} else {
  onAuthStateChanged(auth, async (user) => {
    const role = { isAdmin: false, isMember: false };
    if (user) {
      document.querySelectorAll("[data-user-email]").forEach((e) => (e.textContent = user.email));
      document.querySelectorAll("[data-user-name]").forEach((e) => (e.textContent = user.displayName || user.email.split("@")[0]));
      try {
        Object.assign(role, await api("/api/admin/me"));
      } catch (e) {
        console.warn("Could not load role", e);
      }
      document.querySelectorAll("[data-admin-only]").forEach((e) => (e.hidden = !role.isAdmin));
    } else {
      document.querySelectorAll("[data-signout]").forEach((e) => (e.hidden = true));
      document.querySelectorAll("[data-user-email]").forEach((e) => (e.innerHTML = '<a href="login.html">Sign in</a>'));
      if (required) {
        location.replace(`login.html?next=${encodeURIComponent(location.pathname.split("/").pop() || "dashboard.html")}`);
        return;
      }
    }
    resolveReady({ user, role });
  });
}
