import * as fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const root = path.dirname(fileURLToPath(import.meta.url));
// Every published change gets a new version, including changes to HTML and scripts.
const versionHash = createHash('sha256');
const sourceFiles = (await fs.readdir(root, { withFileTypes: true }))
  .filter(entry => entry.isFile() && /\.(?:html|css|js|mjs|webmanifest)$/.test(entry.name))
  .map(entry => entry.name);
const publicFiles = (await fs.readdir(path.join(root, 'public'), { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => path.relative(root, path.join(entry.parentPath || entry.path, entry.name)));
for (const file of [...sourceFiles, ...publicFiles, 'ghana-places.json'].sort()) {
  versionHash.update(file).update(readFileSync(path.join(root, file)));
}
const buildVersion = versionHash.digest('hex').slice(0, 16);
const out = path.resolve(root, process.argv[2] || '_site');
if (out === root || path.relative(root, out).startsWith('..')) throw new Error('Choose an output folder inside the project.');
const rawBase = process.env.PAGES_BASE_PATH ?? '/euplexy-store';
const base = '/' + rawBase.split('/').filter(Boolean).join('/') + (rawBase.split('/').filter(Boolean).length ? '/' : '');
if (!/^\/(?:[a-zA-Z0-9_.-]+\/)*$/.test(base)) throw new Error('Invalid Pages base path.');
const pages = ['about','accessories','account','admin','fashion','other','perfumes','phones','product','services','shoes','shop'];
const routes = Object.fromEntries(['index', ...pages].map(name => [name + '.html', name === 'index' || name === 'shop' ? './' : name + '/']));
const rewrite = source => source
  .replaceAll("new URL('account.html',window.location.href)", "new URL('account/',document.baseURI)")
  .replace(/\b(?:index|about|accessories|account|admin|fashion|other|perfumes|phones|product|services|shoes|shop)\.html\b/g, match => routes[match]);
const sdkUrl = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1';
const sdkIntegrity = 'sha384-V+KTTH5qFQ2FKXkwDJbJkd5KhuoOBeWMCGwL6IS/ahG129RyLqS6OGJVfo2DPCyJ';
const brandColors = {
  '#f3a847':'#fcba8a','#df8f25':'#efa675','#e99528':'#efa675',
  '#e98e2f':'#efa675','#ffb95d':'#ffcca9','#ffb78f':'#fcba8a',
  '#d89169':'#ad6840','#b65b25':'#874b2b','#975311':'#874b2b',
  '#92500c':'#874b2b','#854714':'#874b2b'
};
const brandStyles = source => source.replace(/#[0-9a-f]{6}(?:[0-9a-f]{2})?\b/gi, color => {
  const replacement = brandColors[color.slice(0, 7).toLowerCase()];
  return replacement ? replacement + color.slice(7) : color;
});
const render = source => {
  let html = rewrite(source).replaceAll('src="' + sdkUrl + '"', 'src="' + sdkUrl + '" integrity="' + sdkIntegrity + '" crossorigin="anonymous"');
  html = html.replace(/<link\s+rel="icon"[^>]*>/gi, '')
    .replace(/<meta\s+name="theme-color"[^>]*>/gi, '<meta name="theme-color" content="#fcba8a">')
    .replace(/width=device-width,\s*initial-scale=1(?:\.0)?/gi, 'width=device-width, initial-scale=1, viewport-fit=cover');
  if (html.includes('src="store.js"') || html.includes('src="admin.js"')) {
    const scripts = '<script src="product-options.js" defer></script><script src="product-description.js" defer></script>' +
      (html.includes('src="admin.js"') ? '<script src="admin-product-options.js" defer></script><script src="visual-description.js" defer></script><script src="admin-description.js" defer></script>' : '');
    html = html.replace('</head>', scripts + '\n</head>');
  }
  if (html.includes('src="store.js"'))
    html = html.replace(/<\/head>/i, '<script src="paystack-client.js" defer></script>\n<script src="ghana-address.js" defer></script>\n</head>');
  html = html.replace(/src="([a-zA-Z0-9_-]+\.js)"/g, (_, file) => {
    const revision = createHash('sha256').update(readFileSync(path.join(root, file))).digest('hex').slice(0, 12);
    return 'src="' + file + '?v=' + revision + '"';
  });
  const extrasRevision = createHash('sha256').update(readFileSync(path.join(root, 'storefront-extras.css'))).digest('hex').slice(0, 12);
  html = html.replaceAll('href="storefront-extras.css"', 'href="storefront-extras.css?v=' + extrasRevision + '"');
  const hashes = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(match => !/\bsrc\s*=/i.test(match[1]) && match[2].trim())
    .map(match => "'sha256-" + createHash('sha256').update(match[2].replace(/\r\n?/g, '\n')).digest('base64') + "'");
  const policy = ["default-src 'self'", "script-src 'self' " + sdkUrl + ' https://js.paystack.co ' + [...new Set(hashes)].join(' '), "script-src-attr 'none'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com data:", "img-src 'self' https: data: blob:", "connect-src 'self' https://dqxycplbpalxghendvmj.supabase.co wss://dqxycplbpalxghendvmj.supabase.co https://*.paystack.co https://*.paystack.com", "frame-src 'self' https://*.paystack.co https://*.paystack.com", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join('; ');
  const mobileRevision = createHash('sha256').update(readFileSync(path.join(root, 'mobile.css'))).digest('hex').slice(0, 12);
  const brandRevision = createHash('sha256').update(readFileSync(path.join(root, 'brand.css'))).digest('hex').slice(0, 12);
  const appRevision = createHash('sha256').update(readFileSync(path.join(root, 'app-shell.js'))).digest('hex').slice(0, 12);
  html = html.replace(/<\/head>/i,
    '  <link rel="stylesheet" href="mobile.css?v=' + mobileRevision + '">\n' +
    '  <link rel="stylesheet" href="brand.css?v=' + brandRevision + '">\n' +
    '  <link rel="icon" type="image/png" href="public/euplexy-app-64.png">\n' +
    '  <link rel="apple-touch-icon" href="public/euplexy-app-180.png">\n' +
    '  <link rel="manifest" href="manifest.webmanifest">\n' +
    '  <meta name="apple-mobile-web-app-capable" content="yes">\n' +
    '  <meta name="apple-mobile-web-app-title" content="Euplexy">\n' +
    '  <script src="app-shell.js?v=' + appRevision + '" defer></script>\n</head>');
  const installRevision = createHash('sha256').update(readFileSync(path.join(root, 'install-capture.js'))).digest('hex').slice(0, 12);
  html = html.replace(/((?:href|src)=")([a-zA-Z0-9_-]+\.(?:css|js))(?:\?v=[^"]*)?(")/g,
    (_, prefix, file, suffix) => prefix + file + '?v=' + buildVersion + suffix);
  return html.replace(/<head>/i, '<head>\n  <meta name="euplexy-build" content="' + buildVersion + '">\n  <meta http-equiv="Content-Security-Policy" content="' + policy + '">\n  <base href="' + base + '">\n  <script src="install-capture.js?v=' + buildVersion + '"></script>');
};
const redirect = target => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=' + target + '"><title>Opening Euplexy</title><script>location.replace(' + JSON.stringify(target) + '+location.search+location.hash)</script></head><body><a href="' + target + '">Continue to Euplexy</a></body></html>';

// Fail safely if the destination already exists.
await fs.mkdir(out);
for (const entry of await fs.readdir(root, { withFileTypes: true })) {
  if (!entry.isFile() || !/\.(css|js)$/.test(entry.name)) continue;
  const source = await fs.readFile(path.join(root, entry.name), 'utf8');
  await fs.writeFile(path.join(out, entry.name), entry.name.endsWith('.js') ? rewrite(source) : brandStyles(source));
}
await fs.cp(path.join(root, 'public'), path.join(out, 'public'), { recursive: true });
await fs.copyFile(path.join(root, 'manifest.webmanifest'), path.join(out, 'manifest.webmanifest'));
await fs.copyFile(path.join(root, 'ghana-places.json'), path.join(out, 'ghana-places.json'));
const offline = await fs.readFile(path.join(root, 'offline.html'), 'utf8');
await fs.writeFile(path.join(out, 'offline.html'), offline.replace('src="public/', 'src="' + base + 'public/').replace('href="./"', 'href="' + base + '"'));
const worker = await fs.readFile(path.join(root, 'sw.js'), 'utf8');
await fs.writeFile(path.join(out, 'sw.js'), worker.replace('__BUILD_REVISION__', buildVersion));
await fs.writeFile(path.join(out, 'version.json'), JSON.stringify({ version: buildVersion }));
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
