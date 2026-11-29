import { db, requireMember, isAdminUser, requireUser, send, method, handler } from "../_lib/server.js";

const publicFields = (id, d) => ({
  id, title: d.title, description: d.description || "", embedUrl: d.embedUrl || "",
  isLive: !!d.isLive, visibility: d.visibility, updatedAt: d.updatedAt || null,
});

// GET /api/streams/list                  -> public streams, no login needed
// GET /api/streams/list?visibility=private -> private streams, membership validated server-side
// GET /api/streams/list?all=true         -> every stream (admin only, for the admin panel)
export default handler(async (req, res) => {
  method(req, "GET");
  const { visibility, all } = req.query;
  let filter = "public";
  if (all === "true") {
    const user = await requireUser(req);
    if (!(await isAdminUser(user))) throw Object.assign(new Error("Admin access required"), { status: 403 });
    filter = null;
  } else if (visibility === "private") {
    await requireMember(req);
    filter = "private";
  }
  let q = db().collection("streams");
  if (filter) q = q.where("visibility", "==", filter);
  const snap = await q.get();
  const streams = snap.docs.map((d) => publicFields(d.id, d.data()))
    .sort((a, b) => Number(b.isLive) - Number(a.isLive) || String(b.updatedAt).localeCompare(String(a.updatedAt)));
  res.setHeader("Cache-Control", filter === "public" ? "public, s-maxage=10, stale-while-revalidate=30" : "private, no-store");
  send(res, 200, { streams });
});
