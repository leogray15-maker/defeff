import { requireUser, isAdminUser, isMemberUser, send, method, handler } from "../_lib/server.js";

// GET /api/admin/me - tells the UI whether to show the Admin Panel link and member-only content.
export default handler(async (req, res) => {
  method(req, "GET");
  const user = await requireUser(req);
  const [isAdmin, isMember] = await Promise.all([isAdminUser(user), isMemberUser(user)]);
  res.setHeader("Cache-Control", "private, no-store");
  send(res, 200, { isAdmin, isMember });
});
