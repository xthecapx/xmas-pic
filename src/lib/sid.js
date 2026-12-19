import { sidInstagram } from '../events/index.js';
import { circle, drawGarland, gold, lights, line, ornament, polygon, star } from './festive.js';

const navy = '#083465';
const blue = '#06579b';
const frost = '#eefaff';
const sky = '#75ddff';
const ruby = '#b31b40';
const footer = 60;

// The same 216-unit grid is used for thumbnails, the camera and the exported card.
export const sidFrames = [
  {
    id: 'dr-cure',
    name: 'Dr. Cure',
    lead: 'Yo le creo al Dr. Cure',
    greeting: '¡Feliz Navidad!',
    color: navy,
    ink: 'white',
    accent: gold,
    decorate: garland,
  },
  {
    id: 'alivio',
    name: 'Alivio',
    lead: 'Por una Navidad',
    greeting: 'sin dolor',
    color: frost,
    ink: blue,
    accent: navy,
    decorate: snowfall,
  },
  {
    id: 'abrazo',
    name: 'Abrazo',
    lead: 'El mejor regalo de Navidad',
    greeting: 'Un abrazo tuyo',
    color: ruby,
    ink: 'white',
    accent: '#ffdf99',
    decorate: gift,
  },
  {
    id: 'ritmo',
    name: 'Ritmo',
    lead: 'Esta Navidad',
    greeting: '¡Que siga el baile!',
    color: '#073f50',
    ink: '#fff6d8',
    accent: '#90f4e4',
    decorate: party,
  },
].map((frame) => ({
  id: frame.id,
  name: frame.name,
  rect(width, height) {
    const s = width / 216;
    return { x: 8 * s, y: 10 * s, w: 200 * s, h: height - (10 + footer) * s, r: 6 * s };
  },
  background(ctx, width, height) {
    ctx.fillStyle = frame.color;
    ctx.fillRect(0, 0, width, height);
  },
  overlay(ctx, width, height, rect, logo, caption) {
    ctx.save();
    const scale = width / 216;
    ctx.scale(scale, scale);
    const base = height / scale - footer;
    ctx.strokeStyle = frame.id === 'alivio' ? '#46bde2' : gold;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.roundRect(7, 9, 202, base - 8, 7);
    ctx.stroke();
    frame.decorate(ctx, base);
    drawSeal(ctx, base, logo, frame);
    drawGreeting(ctx, base, frame, caption.trim());
    ctx.restore();
  },
}));

function drawSeal(ctx, base, logo, frame) {
  ctx.save();
  ctx.translate(30, base + 30);
  const trim = frame.id === 'alivio' ? blue : gold;
  if (frame.id === 'abrazo') {
    // The seal holds the two tails of the gift ribbon.
    for (const side of [-1, 1]) {
      polygon(ctx, '#e69f34', [
        [0, 10],
        [side * 15, 8],
        [side * 21, 29],
        [side * 13, 25],
        [side * 8, 30],
      ]);
    }
  } else {
    line(ctx, trim, 0.9, 0, -30, 0, -21);
    line(ctx, trim, 7, 0, -24, 0, -20);
  }
  circle(ctx, 0, 0, 22, trim);
  circle(ctx, 0, 0, 21, frame.color);
  circle(ctx, 0, 0, 19.8, 'white');
  ctx.clip();
  if (logo) ctx.drawImage(logo, -20, -20, 40, 40);
  ctx.restore();
  for (const [x, y, r] of [
    [10, 13, 2.7],
    [50, 47, 2],
    [53, 18, 1.6],
  ])
    star(ctx, x, base + y, r, trim);
}

function drawGreeting(ctx, base, frame, caption) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = frame.ink;
  ctx.font = '700 8.3px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(frame.lead, 132, base + (caption ? 11 : 14), 139);
  ctx.font = caption ? '400 19px "Great Vibes", cursive' : '400 23px "Great Vibes", cursive';
  ctx.fillText(frame.greeting, 132, base + (caption ? 29 : 37), 145);
  if (caption) {
    ctx.font = '700 8px "Playfair Display", serif';
    ctx.fillText(caption, 132, base + 42.5, 145);
  }
  ctx.fillStyle = frame.accent;
  ctx.font = '700 7px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('@' + sidInstagram, 132, base + (caption ? 54 : 51), 122);
}

function garland(ctx, base) {
  drawGarland(ctx);
  ornament(ctx, 33, 23, 6, blue);
  ornament(ctx, 48, 18, 4, '#cf9227');
  for (const x of [4, 212]) {
    for (let y = 45; y < base - 5; y += 14) star(ctx, x, y, 2.1, y % 3 ? gold : sky);
  }
  line(ctx, gold, 0.9, 0, base + 58, 216, base + 58);
}

function crystal(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r / 10, r / 10);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    line(ctx, color, 1, 0, 0, 0, 10);
    for (const s of [-1, 1]) line(ctx, color, 1, 0, 5, s * 3, 8);
  }
  circle(ctx, 0, 0, 1.7, 'white');
  ctx.restore();
}

function snowfall(ctx, base) {
  for (const x of [4, 212]) {
    for (let y = 41; y < base - 10; y += 12) circle(ctx, x, y, 1.2, '#54bae0');
  }
  for (const [x, y, r] of [
    [16, 20, 12],
    [41, 12, 6],
    [175, 12, 6],
    [200, 20, 12],
  ]) {
    line(ctx, blue, 0.5, x, 0, x, y);
    circle(ctx, x, y, r + 1, '#ffffffc9');
    crystal(ctx, x, y, r, blue);
  }
  for (let x = 59; x < 164; x += 14) star(ctx, x, 5, x % 4 === 3 ? 3 : 1.8, blue);
  // Two overlapping drifts along the lower edge of the photo.
  for (const [offset, color] of [
    [0, '#8cddf6'],
    [5, frost],
  ]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, base - 12 + offset);
    ctx.bezierCurveTo(65, base + 10 + offset, 161, base - 23 + offset, 216, base - 9 + offset);
    ctx.lineTo(216, base + 3);
    ctx.lineTo(0, base + 3);
    ctx.fill();
  }
  for (const x of [18, 195]) crystal(ctx, x, base - 12, 7, 'white');
}

function gift(ctx, base) {
  for (const x of [3.5, 212.5]) line(ctx, gold, 1.3, x, 0, x, base);
  line(ctx, gold, 2, 0, 4, 216, 4);
  line(ctx, gold, 1, 0, base + 1, 216, base + 1);
  for (const x of [18, 198]) ornament(ctx, x, 25, 6.5, '#c58c26');
  ctx.save();
  ctx.translate(108, 10);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    polygon(ctx, '#e1a337', [
      [0, 0],
      [10, 0],
      [22, 18],
      [14, 16],
      [10, 21],
    ]);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(19, -19, 30, -7, 23, 2);
    ctx.quadraticCurveTo(20, 10, 0, 0);
    ctx.fillStyle = '#ffdb83';
    ctx.fill();
    ctx.fillStyle = '#b96d1a';
    ctx.beginPath();
    ctx.ellipse(13, 0, 9, 2.5, -0.11, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
  }
  circle(ctx, 0, 0, 5.2, '#ffc856');
  star(ctx, -1, -1, 2.4, 'white');
  ctx.restore();
}

function party(ctx, base) {
  for (const x of [0, 108]) lights(ctx, x, 108, 14, 10, [gold, '#f66450', '#35e1d4', '#ffefb7']);
  for (const x of [4, 212]) {
    for (let y = 28; y < base - 5; y += 16) {
      star(ctx, x, y, 2.7, gold);
      circle(ctx, x, y + 8, 0.9, sky);
    }
  }
  // Folded paper lanterns for a Caribbean Christmas evening.
  for (const [x, y, color] of [
    [18, 32, '#f64936'],
    [37, 26, '#04a7ad'],
    [179, 26, '#f64936'],
    [198, 32, '#04a7ad'],
  ]) {
    line(ctx, gold, 0.6, x, 0, x, y);
    ctx.save();
    ctx.translate(x, y);
    polygon(ctx, color, [
      [0, -10],
      [8, -4],
      [5, 6],
      [0, 10],
      [-5, 6],
      [-8, -4],
    ]);
    polygon(ctx, '#ffed9f', [
      [0, -10],
      [3, -4],
      [2, 6],
      [0, 10],
      [-2, 6],
      [-3, -4],
    ]);
    line(ctx, gold, 1, -8, -4, 8, -4);
    line(ctx, gold, 1, -5, 6, 5, 6);
    line(ctx, gold, 1, 0, 10, 0, 15);
    ctx.restore();
  }
  for (let i = 0; i < 32; i++) {
    star(ctx, 9 + i * 6.4, base - ((i * 7) % 12), i % 3 ? 1 : 2.6, i % 2 ? gold : '#fff5db');
  }
}
