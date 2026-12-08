const API="https://script.google.com/macros/s/AKfycbxyil03izk7fhf_A2A1aVMPNxdsmAZe2_UsX4MT6IQ9UVQ5ajR22Cu0uVuYkuNvJ5ls/exec";
export default async req=>{
  const u=new URL(req.url),id=u.pathname.split("/")[2];
  const d=await(await fetch(API+"?action=list")).json();
  const n=(d.news||[]).find(x=>x.id===id);
  if(!n)return Response.redirect(u.origin,302);
  const e=s=>String(s||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
  return new Response(`<meta charset="utf-8"><title>${e(n.title)}</title>
<meta property="og:title" content="${e(n.title)}">
<meta property="og:description" content="${e(n.summary)}">
<meta property="og:image" content="${e(n.img)}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace("/#${encodeURIComponent(id)}")</script>`,{headers:{"content-type":"text/html;charset=utf-8"}});
};
export const config={path:"/s/:id"};
