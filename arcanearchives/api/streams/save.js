import { db, requireAdmin, send, method, handler, httpError, cleanHttpsUrl } from "../_lib/server.js";

// POST   /api/streams/save   body: {id?, title, description, embedUrl, visibility, isLive}
// DELETE /api/streams/save?id=...
export default handler(async (req, res) => {
  method(req, "POST", "DELETE");
  const user = await requireAdmin(req);
  const col = db().collection("streams");
  if (req.method === "DELETE") {
    if (!req.query.id) throw httpError(400, "Stream id is required");
    await col.doc(String(req.query.id)).delete();
    return send(res, 200, { ok: true });
  }
  const b = req.body || {};
  const title = String(b.title || "").trim();
  if (!title) throw httpError(400, "Title is required");
  const data = {
    title: title.slice(0, 140),
    description: String(b.description || "").trim().slice(0, 2000),
    embedUrl: cleanHttpsUrl(b.embedUrl, "Stream URL"),
    visibility: b.visibility === "public" ? "public" : "private",
    isLive: !!b.isLive,
    updatedAt: new Date().toISOString(),
    updatedBy: user.uid,
  };
  if (data.isLive && !data.embedUrl) throw httpError(400, "A stream URL is required to go live");
  if (b.id) {
    await col.doc(String(b.id)).set(data, { merge: true });
    return send(res, 200, { id: b.id });
  }
  const ref = await col.add({ ...data, createdAt: data.updatedAt, createdBy: user.uid });
  send(res, 200, { id: ref.id });
});
