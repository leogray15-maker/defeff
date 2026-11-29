import { loadStreams } from "./streams.js";
// Public: no login required.
loadStreams({ visibility: "public", listEl: document.getElementById("streamList"), statusEl: document.getElementById("streamStatus"), limit: 2 });
