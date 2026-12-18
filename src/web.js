// Keyless research tools for the agents: DuckDuckGo HTML search + page fetch.
const UA = { 'User-Agent': 'Mozilla/5.0 (hackathon research agent)' };

const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

export async function webSearch(query) {
  const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`, { headers: UA, signal: AbortSignal.timeout(15000) });
  const html = await res.text();
  const results = [];
  const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
  for (let m; (m = re.exec(html)) && results.length < 8; ) {
    let url = m[1];
    const uddg = url.match(/uddg=([^&]+)/); // DDG wraps links in a redirect
    if (uddg) url = decodeURIComponent(uddg[1]);
    results.push({ title: decode(m[2]), url, snippet: decode(m[3]) });
  }
  return results.length ? results : { error: 'no results (search may be rate limited), try fetch_url on a known site' };
}

export async function fetchUrl(url) {
  if (!/^https?:\/\//.test(url)) return { error: 'only http(s) urls' };
  const res = await fetch(url, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(15000) });
  const text = decode((await res.text()).replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' '));
  return { status: res.status, url: res.url, text: text.slice(0, 8000) };
}
