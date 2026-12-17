import * as fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(root, process.argv[2] || '_site');
if (out === root || path.relative(root, out).startsWith('..')) throw new Error('Choose an output folder inside the project.');
const rawBase = process.env.PAGES_BASE_PATH ?? '/euplexy-store';
const base = '/' + rawBase.split('/').filter(Boolean).join('/') + (rawBase.split('/').filter(Boolean).length ? '/' : '');
if (!/^\/(?:[a-zA-Z0-9_.-]+\/)*$/.test(base)) throw new Error('Invalid Pages base path.');
const pages = ['about','accessories','account','admin','fashion','other','perfumes','phones','services','shoes','shop'];
const routes = Object.fromEntries(['index', ...pages].map(name => [name + '.html', name === 'index' || name === 'shop' ? './' : name + '/']));
const rewrite = source => source
  .replaceAll("new URL('account.html',window.location.href)", "new URL('account/',document.baseURI)")
  .replace(/\b(?:index|about|accessories|account|admin|fashion|other|perfumes|phones|services|shoes|shop)\.html\b/g, match => routes[match]);
const sdkUrl = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1';
const sdkIntegrity = 'sha384-V+KTTH5qFQ2FKXkwDJbJkd5KhuoOBeWMCGwL6IS/ahG129RyLqS6OGJVfo2DPCyJ';
const render = source => {
  let html = rewrite(source).replaceAll('src="' + sdkUrl + '"', 'src="' + sdkUrl + '" integrity="' + sdkIntegrity + '" crossorigin="anonymous"');
  html = html.replace(/src="([a-zA-Z0-9_-]+\.js)"/g, (_, file) => {
    const revision = createHash('sha256').update(readFileSync(path.join(root, file))).digest('hex').slice(0, 12);
    return 'src="' + file + '?v=' + revision + '"';
  });
  const hashes = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => !/\bsrc\s*=/i.test(match[1]) && match[2].trim())
    .map(match => "'sha256-" + createHash('sha256').update(match[2].replace(/\r\n?/g, '\n')).digest('base64') + "'");
  const policy = ["default-src 'self'", "script-src 'self' " + sdkUrl + ' ' + [...new Set(hashes)].join(' '), "script-src-attr 'none'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com data:", "img-src 'self' https: data: blob:", "connect-src 'self' https://dqxycplbpalxghendvmj.supabase.co wss://dqxycplbpalxghendvmj.supabase.co", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
  const mobileRevision = createHash('sha256').update(readFileSync(path.join(root, 'mobile.css'))).digest('hex').slice(0, 12);
  html = html.replace(/<\/head>/i, '  <link rel="stylesheet" href="mobile.css?v=' + mobileRevision + '">\n</head>');
  return html.replace(/<head>/i, '<head>\n  <meta http-equiv="Content-Security-Policy" content="' + policy + '">\n  <base href="' + base + '">');
};
const redirect = target => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=' + target + '"><title>Opening Euplexy</title><script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash)</script></head><body><a href="' + target + '">Continue to Euplexy</a></body></html>';

// Fail safely if the destination already exists.
await fs.mkdir(out);
for (const entry of await fs.readdir(root, { withFileTypes: true })) {
  if (!entry.isFile() || !/\.(css|js)$/.test(entry.name)) continue;
  const source = await fs.readFile(path.join(root, entry.name), 'utf8');
  await fs.writeFile(path.join(out, entry.name), entry.name.endsWith('.js') ? rewrite(source) : source);
}
await fs.cp(path.join(root, 'public'), path.join(out, 'public'), { recursive: true });
const shop = await fs.readFile(path.join(root, 'shop.html'), 'utf8');
await fs.writeFile(path.join(out, 'index.html'), render(shop));
for (const name of pages) {
  if (name !== 'shop') {
    await fs.mkdir(path.join(out, name));
    const source = await fs.readFile(path.join(root, name + '.html'), 'utf8');
    await fs.writeFile(path.join(out, name, 'index.html'), render(source));
  }
  await fs.writeFile(path.join(out, name + '.html'), redirect(routes[name + '.html']));
}
await fs.writeFile(path.join(out, '.nojekyll'), '');
console.log('Built clean URLs under ' + base + ' in ' + out);
