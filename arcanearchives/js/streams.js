import { api } from "./api.js";
import { setStatus, streamCard } from "./dom.js";

// Loads streams into #streamList. visibility "public" needs no login; "private" is validated server-side.
export async function loadStreams({ visibility = "public", listEl, statusEl, limit, refreshMs = 30000 }) {
  async function run(first) {
    if (first) setStatus(statusEl, "Loading broadcasts…");
    try {
      const { streams } = await api(`/api/streams/list?visibility=${visibility}`, { auth: visibility === "private" });
      const items = limit ? streams.slice(0, limit) : streams;
      listEl.innerHTML = items.map(streamCard).join("");
      setStatus(statusEl, items.length ? "" : "No broadcasts have been scheduled yet. Check back soon.");
    } catch (e) {
      if (first) listEl.innerHTML = "";
      if (e.status === 403) {
        setStatus(statusEl, "Private broadcasts are for active members. Start your membership from the dashboard to unlock them.", "error");
      } else if (first) setStatus(statusEl, `Could not load broadcasts. ${e.message}`, "error");
    }
  }
  await run(true);
  if (refreshMs) setInterval(() => document.hidden || run(false), refreshMs);
}
