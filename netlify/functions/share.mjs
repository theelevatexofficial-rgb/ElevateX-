// Per-article share page: gives Facebook/WhatsApp/etc. the title + thumbnail
// for ANY news item (including ones published later from the admin panel).
const API = "https://script.google.com/macros/s/AKfycbxyil03izk7fhf_A2A1aVMPNxdsmAZe2_UsX4MT6IQ9UVQ5ajR22Cu0uVuYkuNvJ5ls/exec";
const DEFAULT_IMG = "/img/bandarban-knf-hostages.jpg";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function getNews() {
  const r = await fetch(API + "?action=list", { redirect: "follow" });
  const j = await r.json();
  return (j && j.news) || [];
}

export default async (req) => {
  const url = new URL(req.url);
  const origin = url.origin;
  const id = (url.searchParams.get("id") || "").replace(/\.html$/, "").replace(/\/$/, "");
  const wantImg = url.searchParams.get("img") === "1";

  let n = null;
  try { n = (await getNews()).find(x => String(x.id) === id); } catch (e) {}

  // Serve the thumbnail itself (for articles whose image is stored as base64)
  if (wantImg) {
    const m = n && /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(n.img || "");
    if (m) {
      return new Response(Buffer.from(m[2], "base64"), {
        headers: { "Content-Type": m[1], "Cache-Control": "public, max-age=86400" },
      });
    }
    return Response.redirect(origin + DEFAULT_IMG, 302);
  }

  const dest = origin + "/#" + encodeURIComponent(id);
  if (!n) return new Response(null, { status: 302, headers: { Location: origin + "/" } });

  let img = origin + DEFAULT_IMG;
  if (n.img) {
    if (n.img.startsWith("https://")) img = n.img;
    else if (n.img.startsWith("data:image/")) img = origin + "/og/" + encodeURIComponent(id);
    else if (n.img.startsWith("img/")) img = origin + "/" + n.img;
  }
  const title = esc(n.title);
  const desc = esc((n.summary || String(n.body || "").slice(0, 160)).slice(0, 200));
  const self = esc(origin + "/s/" + id);

  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${title} – The Elevatex</title>
<meta name="description" content="${desc}">
<meta property="og:type" content="article"><meta property="og:site_name" content="The Elevatex">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">
<meta property="og:url" content="${self}"><meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${esc(img)}">
<meta http-equiv="refresh" content="0;url=${esc(dest)}">
<script>location.replace(${JSON.stringify(dest)})</script></head>
<body><a href="${esc(dest)}">${title}</a></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300" } });
};
