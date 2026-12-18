import { lookup } from 'node:dns/promises';
import net from 'node:net';

// Keyless research tools for the agents: DuckDuckGo HTML search + page fetch.
const UA = { 'User-Agent': 'Mozilla/5.0 (hackathon research agent)' };
const MAX_BYTES = 2_000_000;

const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

// Blocks loopback, private, link-local (cloud metadata) and other non-public ranges.
const blocked = new net.BlockList();
for (const [ip, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]]) blocked.addSubnet(ip, bits, 'ipv4');
// IPv6 (IPv4-mapped is unwrapped below; a ::ffff range here would match all IPv4 in Node): loopback/compatible, NAT64, 6to4, ULA, link-local, multicast
for (const [ip, bits] of [['::', 96], ['64:ff9b::', 96], ['2002::', 16], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) blocked.addSubnet(ip, bits, 'ipv6');

export async function assertPublicUrl(raw) {
  const u = new URL(raw);
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('only http(s) urls');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  const addrs = net.isIP(host) ? [{ address: host, family: net.isIP(host) }] : await lookup(host, { all: true });
  for (const { address, family } of addrs) {
    const v4mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
    if (v4mapped ? blocked.check(v4mapped[1], 'ipv4') : blocked.check(address, family === 6 ? 'ipv6' : 'ipv4')) throw new Error('private address blocked');
  }
  return u;
}

// shortcut: checks DNS before connecting, not pinned (DNS rebinding still possible); fine for a local demo
async function safeFetch(url) {
  for (let hop = 0; hop < 4; hop++) {
    await assertPublicUrl(url);
    const res = await fetch(url, { headers: UA, redirect: 'manual', signal: AbortSignal.timeout(15000) });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) { url = new URL(res.headers.get('location'), url).href; continue; }
    const reader = res.body.getReader();
    const chunks = [];
    let size = 0;
    for (let r; !(r = await reader.read()).done; ) { size += r.value.length; chunks.push(r.value); if (size > MAX_BYTES) { reader.cancel(); break; } }
    return { status: res.status, url, html: Buffer.concat(chunks).toString('utf8') };
  }
  throw new Error('too many redirects');
}

export async function webSearch(query) {
  const { html } = await safeFetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`);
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
  const { status, url: finalUrl, html } = await safeFetch(url);
  const text = decode(html.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' '));
  return { status, url: finalUrl, text: text.slice(0, 8000) };
}
