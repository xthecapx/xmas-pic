import { existsSync } from 'node:fs';
import QRCode from 'qrcode';
import { eventUrl, site } from './index.js';
import { FRAMES } from '../lib/frames.js';

export function validateEvents(events) {
  const slugs = new Set();
  for (const event of events) {
    const { slug, frames, icon, logo, cover, samples } = event;
    if (typeof slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slugs.has(slug)) {
      throw new Error(`Identificador de evento inválido o duplicado: ${slug}`);
    }
    slugs.add(slug);
    if (
      !Array.isArray(frames) ||
      !frames.length ||
      new Set(frames).size !== frames.length ||
      frames.some((id) => !FRAMES.some((frame) => frame.id === id))
    ) {
      throw new Error(`Marcos inválidos: ${slug}`);
    }
    for (const file of [icon, logo, cover, ...Object.values(samples ?? {})]) {
      if (!existsSync('public/' + file)) throw new Error(`Falta el archivo ${file} para ${slug}`);
    }
  }
}

export function qrFile(event, format) {
  const url = eventUrl(event);
  return format === 'svg'
    ? QRCode.toString(url, { type: 'svg', margin: 4 })
    : QRCode.toBuffer(url, { width: 1024, margin: 4 });
}

export function pageHtml(template, { event, home }, base) {
  const title = event?.title ?? (home ? 'Xmas Pic · Fotos con marco por Thecap' : 'Evento no encontrado');
  const description = event
    ? `${event.description} · Crea y comparte tu foto con los marcos de ${event.brand}.`
    : 'Elige un evento, toma o sube una foto y compártela con su marco.';
  const escape = (str) => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  return template.replace(
    '<!--page-meta-->',
    () => `
    <title>${escape(title)}</title>
    <meta name="theme-color" content="${event?.color ?? '#fcf9f1'}">
    <meta name="description" content="${escape(description)}">
    <link rel="icon" href="${base}${event?.icon ?? 'images/camera.svg'}">
    <link rel="apple-touch-icon" href="${base}${event?.icon ?? 'images/camera.svg'}">
    <meta property="og:title" content="${escape(title)}">
    <meta property="og:description" content="${escape(description)}">
    <meta property="og:url" content="${event ? eventUrl(event) : site}">
    ${event ? `<meta property="og:image" content="${site}${event.cover}">` : ''}`,
  );
}
