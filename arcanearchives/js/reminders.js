import { api } from "./api.js";
import { whenAuth } from "./auth-ui.js";
import { esc } from "./dom.js";
import { formatLondon, relativeUntil, withinHours } from "./time.js";

const DISMISSED_KEY = "arcane.dismissedReminders"; // UI preference only; event data lives in Firestore
const dismissed = () => { try { return JSON.parse(localStorage.getItem(DISMISSED_KEY) || "[]"); } catch { return []; } };

// Shows a dismissible banner for events starting within the next 72 hours.
export function showReminders(events, el = document.getElementById("reminderBanner")) {
  if (!el) return;
  const hidden = dismissed();
  const soon = events.filter((e) => withinHours(e.startsAt, 72) && !hidden.includes(`${e.id}@${e.startsAt}`));
  if (!soon.length) { el.hidden = true; el.innerHTML = ""; return; }
  el.hidden = false;
  el.innerHTML = `<div class="reminder-body"><strong>Upcoming ${soon.length > 1 ? "events" : "event"}</strong><ul>${soon.map((e) =>
    `<li><a href="calendar.html">${esc(e.title)}</a> · ${esc(formatLondon(e.startsAt))} (${esc(relativeUntil(e.startsAt))})</li>`).join("")}</ul></div>
    <button type="button" class="text-button" aria-label="Dismiss reminder">Dismiss</button>`;
  el.querySelector("button").onclick = () => {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify([...hidden, ...soon.map((e) => `${e.id}@${e.startsAt}`)]));
    el.hidden = true;
  };
}

// Standalone use (dashboard): fetch events and show the banner. Failures stay silent.
export async function initReminders() {
  const { user } = await whenAuth;
  if (!user) return;
  try { showReminders((await api("/api/events/list")).events); } catch (e) { console.warn("Reminder check failed", e); }
}
