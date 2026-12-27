// Alt text for images that bake scripts regenerate (LinkedIn and Substack posts,
// Sonder letters). Keyed by the exact img src; fills only empty alt="" attributes.
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const MAP_PATH = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'content', 'image-alt.json');
const MAP = existsSync(MAP_PATH) ? JSON.parse(readFileSync(MAP_PATH, 'utf8')) : {};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const unesc = (s) => s.replace(/&amp;/g, '&');

export function applyAlt(html) {
  return html.replace(/<img\b[^>]*>/g, (tag) => {
    if (!/\balt=""/.test(tag)) return tag;
    const m = tag.match(/\ssrc="([^"]+)"/);
    const alt = m && (MAP[m[1]] || MAP[unesc(m[1])]);
    return alt ? tag.replace(/\balt=""/, `alt="${esc(alt)}"`) : tag;
  });
}
