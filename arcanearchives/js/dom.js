export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function setStatus(el, text, kind = "muted") {
  if (!el) return;
  el.textContent = text;
  el.className = kind === "error" ? "notice error" : kind;
  el.hidden = !text;
}

// Turns common YouTube links into embeddable URLs; other https URLs are used as-is.
export function toEmbedUrl(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    let id = null;
    if (host === "youtu.be") id = u.pathname.slice(1);
    else if (host.endsWith("youtube.com")) {
      if (u.pathname === "/watch") id = u.searchParams.get("v");
      else if (/^\/(live|embed|shorts)\//.test(u.pathname)) id = u.pathname.split("/")[2];
    }
    return id ? `https://www.youtube.com/embed/${encodeURIComponent(id)}` : u.toString();
  } catch { return ""; }
}

export function streamCard(s) {
  const embed = s.embedUrl ? toEmbedUrl(s.embedUrl) : "";
  const badge = s.isLive ? '<span class="badge live">LIVE NOW</span>' : '<span class="badge">OFFLINE</span>';
  const body = s.isLive && embed
    ? `<div class="embed"><iframe src="${esc(embed)}" title="${esc(s.title)}" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`
    : '<p class="muted">This broadcast is not live right now. It will appear here automatically when it starts.</p>';
  return `<article class="panel stream-card">${badge}<h2>${esc(s.title)}</h2>${s.description ? `<p>${esc(s.description)}</p>` : ""}${body}</article>`;
}
