import { db, requireAdmin, send, method, handler } from "../_lib/server.js";

export default handler(async (req, res) => {
  method(req, "GET");
  await requireAdmin(req);
  const [m, s, e] = await Promise.all(["users", "streams", "events"].map((c) => db().collection(c).count().get()));
  send(res, 200, { memberCount: m.data().count, streamCount: s.data().count, eventCount: e.data().count });
});
