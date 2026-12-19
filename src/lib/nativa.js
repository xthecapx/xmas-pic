import { nativaInstagram } from '../events/index.js';
import { circle, line, star, lights, ornament, sprig, holly } from './festive.js';

const gold = '#f5c571';
const cream = '#fff1d5';
const olive = '#596120';
const chili = '#b41e13';
const footer = 54;

// All artwork uses the same 216-unit width as the thumbnail. Only the photo grows in portrait.
export const nativaFrames = [
  { id: 'tradicional', name: 'Tradición', color: '#164633', greeting: '¡Feliz Navidad!', draw: tradicional },
  { id: 'picante', name: 'Picante', color: '#971f19', greeting: 'Navidad con sabor', draw: picante },
  { id: 'ahumado', name: 'Ahumado', color: '#1e1c1a', greeting: 'Navidad a la brasa', draw: ahumado },
  { id: 'origen', name: 'Origen', color: '#fff2d8', greeting: '¡Felices fiestas!', draw: origen },
].map((frame) => ({
  id: frame.id,
  name: frame.name,
  rect(width, height) {
    const scale = width / 216;
    return { x: 8 * scale, y: 11 * scale, w: 200 * scale, h: height - (11 + footer) * scale, r: 5 * scale };
  },
  background(ctx, w, h) {
    ctx.fillStyle = frame.color;
    ctx.fillRect(0, 0, w, h);
  },
  overlay(ctx, w, h, rect, logo, caption) {
    ctx.save();
    const scale = w / 216;
    ctx.scale(scale, scale);
    const bottom = (rect.y + rect.h) / scale;
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = frame.id === 'origen' ? olive : gold;
    ctx.beginPath();
    ctx.roundRect(7, 10, 202, bottom - 9, 6);
    ctx.stroke();
    frame.draw(ctx, bottom);
    drawSignature(ctx, frame, bottom, logo, caption.trim());
    ctx.restore();
  },
}));

function drawSignature(ctx, frame, bottom, logo, caption) {
  const paper = frame.id === 'origen';
  const accent = paper ? olive : gold;
  ctx.save();
  ctx.translate(30, bottom + 26);
  circle(ctx, 0, 0, 22, accent);
  circle(ctx, 0, 0, 21, frame.color);
  if (logo) {
    ctx.save();
    circle(ctx, 0, 0, 20, cream);
    ctx.clip();
    // Trim the white margin around the round logo.
    ctx.drawImage(logo, -22.4, -22.4, 44.8, 44.8);
    ctx.restore();
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = paper ? '#912719' : cream;
  ctx.font = caption ? '400 17px "Great Vibes", cursive' : '400 22px "Great Vibes", cursive';
  ctx.fillText(frame.greeting, 131, bottom + (caption ? 19.5 : 28), 143);
  if (caption) {
    ctx.font = '700 8px "Playfair Display", serif';
    ctx.fillStyle = paper ? '#342411' : cream;
    ctx.fillText(caption, 131, bottom + 34, 143);
  }
  ctx.font = '700 7.6px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = accent;
  const y = bottom + (caption ? 45 : 41);
  ctx.fillText('@' + nativaInstagram, 131, y, 114);
  for (const x of [66, 196]) star(ctx, x, y - 2.5, 2.5, accent);
}

function tradicional(ctx, bottom) {
  lights(ctx, 0, 216, 13, 17, [gold, '#ff7d41', cream]);
  ornament(ctx, 182, 29, 8, chili);
  ornament(ctx, 165, 23, 5, '#dd9321');
  for (const [angle, length] of [
    [0.1, 55],
    [0.4, 43],
    [0.85, 29],
    [1.26, 39],
    [1.5, 54],
  ]) {
    sprig(ctx, 0, 0, angle, length);
  }
  holly(ctx, 15, 14, 1.9);
  holly(ctx, 205, bottom - 3, -1.6);
  for (const x of [4, 212]) {
    for (let y = 58; y < bottom - 20; y += 18) star(ctx, x, y, 2.4, gold);
  }
  line(ctx, gold, 1, 0, bottom + 52, 216, bottom + 52);
}

// Red peppers hang from the light cord like Christmas ornaments.
function pepper(ctx, x, y, direction) {
  line(ctx, gold, 0.65, x, 0, x, y);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  ctx.beginPath();
  ctx.moveTo(-5, 4);
  ctx.bezierCurveTo(-6, 16, 4, 24, 16, 23);
  ctx.bezierCurveTo(3, 17, 9, 6, 4, 2);
  ctx.bezierCurveTo(2, -1, -4, 0, -5, 4);
  ctx.fillStyle = '#e73014';
  ctx.fill();
  ctx.lineWidth = 0.6;
  ctx.strokeStyle = '#811608';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, 6);
  ctx.quadraticCurveTo(-2, 13, 4, 17);
  ctx.strokeStyle = '#ffae60';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  line(ctx, olive, 2, 0, 2, -1, -4);
  for (const dx of [-4, 0, 4]) line(ctx, '#51722b', 2.7, 0, 0, dx, 4);
  ctx.restore();
}

function picante(ctx, bottom) {
  for (const x of [0, 108]) lights(ctx, x, 108, 8, 9, [gold, cream]);
  for (const x of [4, 212]) {
    for (let y = 15; y < bottom - 2; y += 8) line(ctx, cream, 2.6, x - 2, y + 2, x + 2, y - 2);
  }
  pepper(ctx, 22, 19, 1);
  pepper(ctx, 194, 19, -1);
  ornament(ctx, 40, 21, 6, '#d99124');
  ornament(ctx, 176, 21, 6, '#d99124');
  for (let x = 4; x < 216; x += 8) circle(ctx, x, bottom + 51, 0.9, gold);
}

function ahumado(ctx, bottom) {
  for (const [x, y, r] of [
    [17, 32, 8],
    [37, 20, 5],
    [60, 10, 3],
    [156, 10, 3],
    [179, 20, 5],
    [199, 32, 8],
  ]) {
    line(ctx, gold, 0.5, x, 0, x, y);
    star(ctx, x, y, r, gold, 5);
    star(ctx, x, y, r * 0.55, cream, 5);
  }
  for (const x of [3, 213]) {
    line(ctx, '#bc7848', 0.6, x, 3, x, bottom);
    for (let y = 40; y < bottom; y += 28) star(ctx, x, y, 2.8, gold);
  }
  const embers = ctx.createLinearGradient(0, bottom - 14, 0, bottom + 5);
  embers.addColorStop(0, '#ff672000');
  embers.addColorStop(1, '#ff62207d');
  ctx.fillStyle = embers;
  ctx.fillRect(8, bottom - 14, 200, 14);
  for (let i = 0; i < 68; i++) {
    const x = 9 + ((i * 37) % 198);
    const y = bottom - 2 - ((i * 7) % 13) ** 2 / 9;
    star(ctx, x, y, i % 5 === 0 ? 2.1 : 0.9, i % 3 ? '#ff873c' : gold);
  }
  line(ctx, '#be814b', 0.7, 6, bottom + 51, 210, bottom + 51);
}

function origen(ctx, bottom) {
  // Botanical corners echo the sprout in the Nativa seal.
  for (const x of [0, 216]) {
    ctx.save();
    ctx.translate(x, 0);
    if (x) ctx.scale(-1, 1);
    for (const angle of [0.16, 0.82, 1.48]) {
      ctx.save();
      ctx.translate(5, 5);
      ctx.rotate(angle);
      const length = angle === 0.82 ? 32 : 53;
      line(ctx, olive, 0.8, 0, 0, length, 0);
      for (let i = 8; i < length - 4; i += 9) {
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(i, side * 3, 5.5, 2.1, side * 0.65, 0, 2 * Math.PI);
          ctx.fillStyle = side === 1 ? olive : '#88923c';
          ctx.fill();
        }
      }
      ctx.restore();
    }
    for (const [a, b] of [
      [13, 14],
      [18, 12],
      [17, 18],
      [36, 7],
      [8, 34],
    ]) {
      circle(ctx, a, b, 3, chili);
      circle(ctx, a - 1, b - 1, 0.8, cream);
    }
    ctx.restore();
  }
  for (let x = 68; x < 150; x += 10) star(ctx, x, 5, x % 20 === 8 ? 3.6 : 1.7, chili);
  for (const x of [4, 212]) {
    for (let y = 65; y < bottom; y += 9) circle(ctx, x, y, 1, olive);
  }
  line(ctx, chili, 2, 0, bottom + 53, 216, bottom + 53);
}
