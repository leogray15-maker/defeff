import { db, requireUser, isMemberUser, send, method, handler } from "../_lib/server.js";

// GET /api/events/list - any signed-in user sees events; join links are only returned to members/admins.
export default handler(async (req, res) => {
  method(req, "GET");
  const user = await requireUser(req);
  const member = await isMemberUser(user);
  const snap = await db().collection("events").where("published", "==", true).get();
  const events = snap.docs.map((d) => {
    const e = d.data();
    return { id: d.id, title: e.title, description: e.description || "", startsAt: e.startsAt, joinUrl: member ? e.joinUrl || "" : "" };
  }).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  res.setHeader("Cache-Control", "private, no-store");
  send(res, 200, { events, member });
});
