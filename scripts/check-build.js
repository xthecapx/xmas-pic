import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { site, events, eventPath, eventUrl } from '../src/events/index.js';
import { qrFile } from '../src/events/build.js';

const html = (file) => readFileSync('dist/' + file, 'utf8');
const base = new URL(site).pathname;
assert.match(html('index.html'), /Thecap/);
assert.match(html('404.html'), /Evento no encontrado/);

for (const event of events) {
  const path = eventPath(event);
  const page = html(path + 'index.html');
  assert.ok(page.includes(`<title>${event.title}</title>`));
  assert.ok(page.includes(`src="${base}assets/`));
  assert.ok(page.includes(`content="${eventUrl(event)}"`));
  assert.equal(html(path + 'qr.svg'), await qrFile(event, 'svg'));
  const { width, height, data } = PNG.sync.read(readFileSync('dist/' + path + 'qr.png'));
  const result = jsQR(new Uint8ClampedArray(data), width, height);
  assert.equal(result?.data, eventUrl(event));
  console.log('QR verificado', result.data);
}
