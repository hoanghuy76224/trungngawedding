export async function onRequest(context) {
  const res = await context.next();
  const url = new URL(context.request.url);
  const gai = /^\/nhagai(\/(index\.html)?)?$/.test(url.pathname);
  if (!gai && url.pathname !== '/' && url.pathname !== '/index.html') return res;
  const rawTo = url.searchParams.get('to');
  if (!rawTo) return res;
  const ct = res.headers.get('content-type') || '';
  if (!ct.includes('text/html')) return res;

  const guest = rawTo
    .replace(/_/g, ' ')
    .trim()
    .slice(0, 80)
    .replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  if (!guest) return res;

  const title = gai
    ? `Kính mời ${guest} · Lễ Vu Quy Thảo Nga ♡ Đức Trung · 23.12.2026`
    : `Kính mời ${guest} · Thiệp cưới Đức Trung ♡ Thảo Nga · 27.12.2026`;
  const desc = gai
    ? `Kính gửi quý gia đình ${guest} · Trân trọng kính mời tới dự bữa tiệc mừng Lễ Vu Quy của Thảo Nga &amp; Đức Trung · 10:30 Thứ Tư 23.12.2026.`
    : `Kính gửi quý gia đình ${guest} · Trân trọng kính mời tới dự bữa tiệc mừng hạnh phúc của Đức Trung &amp; Thảo Nga · 17:30 Chủ nhật 27.12.2026.`;
  const ogUrl = `${url.origin}${url.pathname}?to=${encodeURIComponent(rawTo)}`;

  let html = await res.text();
  html = html
    .replace(/<title>[^<]*<\/title>/i, `<title>${title}</title>`)
    .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, `$1${title}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, `$1${desc}$2`)
    .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, (m, p1, p2) => `${p1}${ogUrl}${p2}`);

  return new Response(html, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
}
