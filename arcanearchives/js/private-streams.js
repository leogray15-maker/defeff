import { whenAuth } from "./auth-ui.js";
import { loadStreams } from "./streams.js";
const { user } = await whenAuth;
if (user) loadStreams({ visibility: "private", listEl: document.getElementById("streamList"), statusEl: document.getElementById("streamStatus") });
