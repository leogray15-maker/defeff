import { api } from "./api.js";
import { whenAuth } from "./auth-ui.js";
import { esc, setStatus } from "./dom.js";
import { formatLondon } from "./time.js";
import { showReminders } from "./reminders.js";

const list = document.getElementById("eventsList");
const status = document.getElementById("eventsStatus");
const card = (e, past) => `<article class="panel${past ? " past" : ""}"><small>${esc(formatLondon(e.startsAt))}</small><h2>${esc(e.title)}</h2>${e.description ? `<p>${esc(e.description)}</p>` : ""}${
  e.joinUrl ? `<a class="button outline" href="${esc(e.joinUrl)}" target="_blank" rel="noopener">Join session</a>` : ""}</article>`;

const { user } = await whenAuth;
if (user) {
  setStatus(status, "Loading events…");
  try {
    const { events, member } = await api("/api/events/list");
    const now = Date.now();
    const upcoming = events.filter((e) => new Date(e.startsAt).getTime() >= now - 2 * 3600e3);
    const past = events.filter((e) => !upcoming.includes(e)).reverse().slice(0, 6);
    list.innerHTML = upcoming.map((e) => card(e)).join("");
    if (past.length) list.insertAdjacentHTML("afterend", `<h2 class="subhead">Past events</h2><div class="grid two">${past.map((e) => card(e, true)).join("")}</div>`);
    setStatus(status, upcoming.length ? (member ? "" : "Join links are available to active members.") : "No upcoming events yet. Check back soon.");
    showReminders(events);
  } catch (e) {
    setStatus(status, `Could not load events. ${e.message}`, "error");
  }
}
