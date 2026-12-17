// Cloudflare Worker: serves the static pages from this GitHub repository.
// Deployed as Worker "macau-advertising-law-2027" (workers.dev).
const SRC = 'https://raw.githubusercontent.com/joaochan/macau-advertising-law-2027/main';
const ROUTES = {
  '/': { file: '/index.html', lang: 'zh-Hant' },
  '/index.html': { file: '/index.html', lang: 'zh-Hant' },
  '/en/': { file: '/en/index.html', lang: 'en' },
  '/en/index.html': { file: '/en/index.html', lang: 'en' }
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (url.pathname === '/en') return Response.redirect(url.origin + '/en/', 301);
    const route = ROUTES[url.pathname];
    if (!route) {
      return Response.redirect(url.origin + (url.pathname.startsWith('/en/') ? '/en/' : '/'), 302);
    }
    const upstream = await fetch(SRC + route.file, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!upstream.ok) return new Response('Upstream error', { status: 502 });
    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Language': route.lang,
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN'
    });
    return new Response(request.method === 'HEAD' ? null : upstream.body, { status: 200, headers });
  }
};
