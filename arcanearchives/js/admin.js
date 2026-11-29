import { api } from "./api.js";
import { whenAuth } from "./auth-ui.js";
import { esc, setStatus } from "./dom.js";
import { formatLondon, isoToLondonLocal, londonLocalToISO } from "./time.js";

const $ = (id) => document.getElementById(id);
const status = $("adminStatus");
const { user, role } = await whenAuth;

if (user && !role.isAdmin) {
  setStatus(status, "Administrator access is required to view this page.", "error");
} else if (user) {
  setStatus(status, "");
  $("adminContent").hidden = false;
  const state = { streams: [], events: [] };

  const flash = (el, text, bad) => { el.textContent = text; el.className = bad ? "form-message bad" : "form-message"; };

  async function refresh() {
    try {
      const [s, e, o] = await Promise.all([api("/api/streams/list?all=true"), api("/api/events/list"), api("/api/admin/overview")]);
      state.streams = s.streams; state.events = e.events;
      $("stats").textContent = `${o.memberCount} users · ${o.streamCount} streams · ${o.eventCount} events`;
      renderStreams(); renderEvents();
    } catch (err) { setStatus(status, `Could not load admin data. ${err.message}`, "error"); }
  }

  function renderStreams() {
    $("streamAdminList").innerHTML = state.streams.length ? state.streams.map((s) => `<li data-id="${esc(s.id)}">
      <span><strong>${esc(s.title)}</strong> <span class="badge${s.isLive ? " live" : ""}">${s.isLive ? "LIVE" : "OFFLINE"}</span> <span class="badge">${esc(s.visibility)}</span></span>
      <span class="row-actions"><button data-act="toggle" class="text-button">${s.isLive ? "End" : "Go live"}</button><button data-act="edit" class="text-button">Edit</button><button data-act="delete" class="text-button danger">Delete</button></span></li>`).join("")
      : '<li class="muted">No streams yet.</li>';
  }
  function renderEvents() {
    $("eventAdminList").innerHTML = state.events.length ? state.events.map((e) => `<li data-id="${esc(e.id)}">
      <span><strong>${esc(e.title)}</strong> · ${esc(formatLondon(e.startsAt))}</span>
      <span class="row-actions"><button data-act="edit" class="text-button">Edit</button><button data-act="delete" class="text-button danger">Delete</button></span></li>`).join("")
      : '<li class="muted">No events yet.</li>';
  }

  const sf = $("streamForm"), ef = $("eventForm");
  sf.addEventListener("submit", async (ev) => {
    ev.preventDefault(); const btn = sf.querySelector("[type=submit]"); btn.disabled = true;
    try {
      await api("/api/streams/save", { method: "POST", body: {
        id: sf.elements.fid.value || undefined, title: sf.elements.ftitle.value, description: sf.description.value,
        embedUrl: sf.embedUrl.value, visibility: sf.visibility.value, isLive: sf.isLive.checked } });
      sf.reset(); sf.elements.fid.value = ""; flash($("streamMsg"), "Stream saved."); await refresh();
    } catch (e) { flash($("streamMsg"), e.message, true); } finally { btn.disabled = false; }
  });
  ef.addEventListener("submit", async (ev) => {
    ev.preventDefault(); const btn = ef.querySelector("[type=submit]"); btn.disabled = true;
    try {
      await api("/api/admin/events", { method: "POST", body: {
        id: ef.elements.fid.value || undefined, title: ef.elements.ftitle.value, description: ef.description.value,
        startsAt: londonLocalToISO(ef.startsAt.value), joinUrl: ef.joinUrl.value } });
      ef.reset(); ef.elements.fid.value = ""; flash($("eventMsg"), "Event saved."); await refresh();
    } catch (e) { flash($("eventMsg"), e.message, true); } finally { btn.disabled = false; }
  });

  $("streamAdminList").addEventListener("click", async (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const s = state.streams.find((x) => x.id === b.closest("li").dataset.id);
    try {
      if (b.dataset.act === "toggle") await api("/api/streams/save", { method: "POST", body: { ...s, isLive: !s.isLive } });
      if (b.dataset.act === "delete" && confirm(`Delete "${s.title}"?`)) await api(`/api/streams/save?id=${s.id}`, { method: "DELETE" });
      if (b.dataset.act === "edit") {
        sf.elements.fid.value = s.id; sf.elements.ftitle.value = s.title; sf.description.value = s.description;
        sf.embedUrl.value = s.embedUrl; sf.visibility.value = s.visibility; sf.isLive.checked = s.isLive; sf.scrollIntoView({ behavior: "smooth" });
        return;
      }
      await refresh();
    } catch (e) { flash($("streamMsg"), e.message, true); }
  });
  $("eventAdminList").addEventListener("click", async (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const e = state.events.find((x) => x.id === b.closest("li").dataset.id);
    try {
      if (b.dataset.act === "delete" && confirm(`Delete "${e.title}"?`)) await api(`/api/admin/events?id=${e.id}`, { method: "DELETE" });
      if (b.dataset.act === "edit") {
        ef.elements.fid.value = e.id; ef.elements.ftitle.value = e.title; ef.description.value = e.description;
        ef.startsAt.value = isoToLondonLocal(e.startsAt); ef.joinUrl.value = e.joinUrl; ef.scrollIntoView({ behavior: "smooth" });
        return;
      }
      await refresh();
    } catch (err) { flash($("eventMsg"), err.message, true); }
  });
  await refresh();
}
