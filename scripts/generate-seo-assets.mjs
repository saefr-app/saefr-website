// Generates favicon PNGs and 1200x630 OG cards for apps/web and apps/docs.
// Run from repo root: node scripts/generate-seo-assets.mjs
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <rect width="64" height="64" rx="14" fill="#0F172A"/>
  <rect x="4" y="4" width="56" height="56" rx="11" fill="#2563EB"/>
  <text x="32" y="45" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-size="38" font-weight="700" fill="#FFFFFF">S</text>
</svg>
`;

function tiles() {
  const cols = ['#7DD3FC', '#38BDF8', '#93F414', '#FBBF24', '#F472B6', '#A5B4FC'];
  let out = '';
  const w = 118, h = 86, gap = 10;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const x = 688 + c * (w + gap);
      const y = 150 + r * (h + gap);
      const fill = cols[(r * 3 + c) % cols.length];
      out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${fill}"/>`;
      out += `<circle cx="${x + 30}" cy="${y + 26}" r="11" fill="#FFFFFF" opacity="0.85"/>`;
      out += `<path d="M${x} ${y + h} L${x + 42} ${y + 44} L${x + 74} ${y + h} Z" fill="#0F172A" opacity="0.28"/>`;
    }
  }
  return out;
}

export function webOgSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0F172A"/><stop offset="1" stop-color="#1E3A8A"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2563EB"/><stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1080" cy="40" r="260" fill="#2563EB" opacity="0.18"/>
  <circle cx="80" cy="600" r="200" fill="#2563EB" opacity="0.14"/>
  <rect x="72" y="72" width="64" height="64" rx="16" fill="#2563EB"/>
  <text x="104" y="118" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">S</text>
  <text x="156" y="102" font-family="Liberation Sans, Arial, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">Saefr Photos</text>
  <text x="156" y="130" font-family="Liberation Sans, Arial, sans-serif" font-size="17" fill="#93C5FD">saefr.app</text>
  <text x="72" y="248" font-family="Liberation Sans, Arial, sans-serif" font-size="66" font-weight="700" fill="#FFFFFF">Self-hosted,</text>
  <text x="72" y="322" font-family="Liberation Sans, Arial, sans-serif" font-size="66" font-weight="700" fill="#FFFFFF">privacy-first</text>
  <text x="72" y="396" font-family="Liberation Sans, Arial, sans-serif" font-size="52" font-weight="700" fill="#7DD3FC">photo management</text>
  <rect x="72" y="432" width="120" height="8" rx="4" fill="url(#accent)"/>
  <text x="72" y="486" font-family="Liberation Sans, Arial, sans-serif" font-size="24" fill="#CBD5E1">Own your library on your own hardware.</text>
  <text x="72" y="522" font-family="Liberation Sans, Arial, sans-serif" font-size="24" fill="#CBD5E1">Open source &#183; Docker Compose &#183; Live demo</text>
  <g>
    <rect x="672" y="116" width="456" height="392" rx="20" fill="#F8FAFC"/>
    <rect x="672" y="116" width="456" height="48" rx="20" fill="#E2E8F0"/>
    <rect x="672" y="144" width="456" height="20" fill="#E2E8F0"/>
    <circle cx="700" cy="140" r="7" fill="#F87171"/><circle cx="724" cy="140" r="7" fill="#FBBF24"/><circle cx="748" cy="140" r="7" fill="#34D399"/>
    <text x="770" y="146" font-family="Liberation Sans, Arial, sans-serif" font-size="16" fill="#334155">Your library</text>
    ${tiles()}
    <rect x="688" y="438" width="424" height="44" rx="10" fill="#EFF6FF"/>
    <text x="704" y="466" font-family="Liberation Sans, Arial, sans-serif" font-size="17" fill="#1D4ED8">Timeline &#183; Albums &#183; Trash-safe delete</text>
  </g>
  <text x="72" y="592" font-family="Liberation Sans, Arial, sans-serif" font-size="19" fill="#94A3B8">saefr.app</text>
</svg>`;
}

export function docsOgSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0F172A"/><stop offset="1" stop-color="#1E3A8A"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2563EB"/><stop offset="1" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <circle cx="1080" cy="40" r="260" fill="#2563EB" opacity="0.18"/>
  <rect x="72" y="72" width="64" height="64" rx="16" fill="#2563EB"/>
  <text x="104" y="118" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-size="40" font-weight="700" fill="#FFFFFF">S</text>
  <text x="156" y="102" font-family="Liberation Sans, Arial, sans-serif" font-size="30" font-weight="700" fill="#FFFFFF">Saefr Photos Docs</text>
  <text x="156" y="130" font-family="Liberation Sans, Arial, sans-serif" font-size="17" fill="#93C5FD">docs.saefr.app</text>
  <text x="72" y="248" font-family="Liberation Sans, Arial, sans-serif" font-size="62" font-weight="700" fill="#FFFFFF">Self-hosting,</text>
  <text x="72" y="320" font-family="Liberation Sans, Arial, sans-serif" font-size="62" font-weight="700" fill="#FFFFFF">architecture &amp;</text>
  <text x="72" y="392" font-family="Liberation Sans, Arial, sans-serif" font-size="62" font-weight="700" fill="#7DD3FC">setup</text>
  <rect x="72" y="420" width="120" height="8" rx="4" fill="url(#accent)"/>
  <text x="72" y="474" font-family="Liberation Sans, Arial, sans-serif" font-size="24" fill="#CBD5E1">Docker Compose install, storage</text>
  <text x="72" y="510" font-family="Liberation Sans, Arial, sans-serif" font-size="24" fill="#CBD5E1">operations, migrations &amp; roadmap.</text>
  <g>
    <rect x="684" y="132" width="444" height="360" rx="20" fill="#020617"/>
    <rect x="684" y="132" width="444" height="48" rx="20" fill="#1E293B"/>
    <rect x="684" y="160" width="444" height="20" fill="#1E293B"/>
    <circle cx="712" cy="156" r="7" fill="#F87171"/><circle cx="736" cy="156" r="7" fill="#FBBF24"/><circle cx="760" cy="156" r="7" fill="#34D399"/>
    <text x="782" y="162" font-family="Liberation Sans, Arial, sans-serif" font-size="16" fill="#CBD5E1">terminal</text>
    <text x="712" y="226" font-family="Liberation Mono, monospace" font-size="21" fill="#7DD3FC">$ docker compose up -d</text>
    <text x="712" y="266" font-family="Liberation Mono, monospace" font-size="19" fill="#E2E8F0">&#10003; PostgreSQL  &#10003; Redis</text>
    <text x="712" y="302" font-family="Liberation Mono, monospace" font-size="19" fill="#E2E8F0">&#10003; API  &#10003; Web UI</text>
    <rect x="712" y="332" width="388" height="2" fill="#1E293B"/>
    <text x="712" y="372" font-family="Liberation Mono, monospace" font-size="19" fill="#94A3B8"># Your photos stay on</text>
    <text x="712" y="404" font-family="Liberation Mono, monospace" font-size="19" fill="#94A3B8"># your own hardware.</text>
    <rect x="712" y="430" width="180" height="34" rx="17" fill="#2563EB"/>
    <text x="802" y="453" text-anchor="middle" font-family="Liberation Sans, Arial, sans-serif" font-size="16" font-weight="700" fill="#FFFFFF">Read the docs</text>
  </g>
  <text x="72" y="592" font-family="Liberation Sans, Arial, sans-serif" font-size="19" fill="#94A3B8">docs.saefr.app</text>
</svg>`;
}

async function pngFromSvg(svg, out, width, height) {
  await mkdir(path.dirname(out), { recursive: true });
  await sharp(Buffer.from(svg)).resize(width, height).png({ compressionLevel: 9 }).toFile(out);
  const meta = await sharp(out).metadata();
  console.log(path.relative(root, out), meta.width, meta.height, meta.format);
}

for (const app of ['apps/web', 'apps/docs']) {
  const pub = path.join(root, app, 'public');
  await mkdir(pub, { recursive: true });
  await writeFile(path.join(pub, 'favicon.svg'), faviconSvg);
  await pngFromSvg(faviconSvg, path.join(pub, 'favicon-48x48.png'), 48, 48);
  await pngFromSvg(faviconSvg, path.join(pub, 'icon-192x192.png'), 192, 192);
  await pngFromSvg(faviconSvg, path.join(pub, 'apple-touch-icon.png'), 180, 180);
}
await pngFromSvg(webOgSvg(), path.join(root, 'apps/web/public/og-image.png'), 1200, 630);
await pngFromSvg(docsOgSvg(), path.join(root, 'apps/docs/public/og-image.png'), 1200, 630);
