import { db, requireAdmin, send, method, handler, httpError, cleanHttpsUrl } from "../_lib/server.js";

// POST   /api/admin/events   body: {id?, title, description, startsAt (ISO), joinUrl}
// DELETE /api/admin/events?id=...
export default handler(async (req, res) => {
  method(req, "POST", "DELETE");
  const user = await requireAdmin(req);
  const col = db().collection("events");
  if (req.method === "DELETE") {
    if (!req.query.id) throw httpError(400, "Event id is required");
    await col.doc(String(req.query.id)).delete();
    return send(res, 200, { ok: true });
  }
  const b = req.body || {};
  const title = String(b.title || "").trim();
  const start = new Date(b.startsAt);
  if (!title || Number.isNaN(start.getTime())) throw httpError(400, "Title and a valid start date are required");
  const data = {
    title: title.slice(0, 140),
    description: String(b.description || "").trim().slice(0, 2000),
    startsAt: start.toISOString(),
    joinUrl: cleanHttpsUrl(b.joinUrl, "Join URL"),
    published: true,
    updatedAt: new Date().toISOString(),
  };
  if (b.id) {
    await col.doc(String(b.id)).set(data, { merge: true });
    return send(res, 200, { id: b.id });
  }
  const ref = await col.add({ ...data, createdBy: user.uid, createdAt: data.updatedAt });
  send(res, 200, { id: ref.id });
});
