import { api } from "./api.js";
import { whenAuth } from "./auth-ui.js";

const sub = document.getElementById("subscribe");
const portal = document.getElementById("billingPortal");
const msg = document.getElementById("billingMessage");

async function go(btn, path) {
  btn.disabled = true; msg.textContent = "";
  try { location.href = (await api(path, { method: "POST" })).url; }
  catch (e) { msg.textContent = e.message; btn.disabled = false; }
}
sub?.addEventListener("click", () => go(sub, "/api/billing/checkout"));
portal?.addEventListener("click", () => go(portal, "/api/billing/portal"));

const { role } = await whenAuth;
if (role.isMember && !role.isAdmin) sub.hidden = true;
if (!role.isMember) portal.hidden = true;
if (new URLSearchParams(location.search).get("checkout") === "success") msg.textContent = "Thank you. Your membership will activate as soon as payment is confirmed.";
