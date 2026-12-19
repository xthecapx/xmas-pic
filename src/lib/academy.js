// Artwork coordinates are on a 216-unit grid. Only the photo window changes
// height between formats. Anchor the decorations to either the top or footer.
const gold = '#ffcf6a';
const red = '#ed3038';
const blue = '#1042d5';
const lime = '#dafc65';

export const academyFrames = [
  { id: 'tatami', draw: tatami, name: 'Tatami', sport: 'JIU JITSU', pad: 9, footer: 55, color: '#09162c' },
  { id: 'esquina', draw: esquina, name: 'Esquina', sport: 'THAI BOXING', pad: 4, footer: 55, color: '#101116' },
  { id: 'impulso', draw: impulso, name: 'Impulso', sport: 'TAEKWONDO', pad: 8, footer: 61, color: '#fff' },
  { id: 'pulso', draw: pulso, name: 'Pulso', sport: 'FITNESS', pad: 0, footer: 58, color: '#133bbc' },
];

export function academyRect(frame, width, height) {
  const scale = width / 216;
  const x = frame.pad * scale;
  return { x, y: x, w: width - x * 2, h: height - x - frame.footer * scale, r: 0 };
}

function line(ctx, color, width, x, y, x2, y2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function polygon(ctx, color, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function star(ctx, x, y, r, color = gold, count = 4) {
  const points = [];
  for (let i = 0; i < count * 2; i++) {
    const angle = (Math.PI * i) / count;
    const radius = i % 2 ? r * (count === 5 ? 0.45 : 0.28) : r;
    points.push([x + Math.sin(angle) * radius, y - Math.cos(angle) * radius]);
  }
  polygon(ctx, color, points);
}

function bulb(ctx, x, y, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = ctx.getTransform().a * 4;
  circle(ctx, x, y, 1.7, color);
  circle(ctx, x - 0.25, y - 0.35, 0.82, '#fff8d9');
  ctx.restore();
}

function ornament(ctx, x, y, r, color) {
  line(ctx, gold, 0.6, x, 0, x, y - r);
  line(ctx, gold, r * 0.55, x, y - 1.22 * r, x, y - 0.85 * r);
  circle(ctx, x, y, r, color);
  circle(ctx, x - r * 0.18, y - r * 0.22, r * 0.72, '#ffffff32');
  circle(ctx, x - r * 0.33, y - r * 0.43, r * 0.14, 'white');
  star(ctx, x + r * 0.18, y + r * 0.26, r * 0.37, 'white');
}

function sprig(ctx, x, y, angle, length) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  line(ctx, '#653d22', 1, 0, 0, length, 0);
  const greens = ['#074f43', '#177158', '#329775', '#78b99b'];
  for (let i = 0; i < 22; i++) {
    const t = i / 22;
    const u = length * t;
    const r = length * (0.14 - 0.08 * t);
    for (const side of [-1, 1]) {
      line(ctx, greens[(i + side + 1) % 4], 1, u, 0, Math.min(length, u + r * 1.6), r * side);
    }
  }
  ctx.restore();
}

function holly(ctx, x, y, rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  for (let i = 0; i < 3; i++) {
    polygon(ctx, '#0a8659', [
      [0, 0],
      [4, -5],
      [8, -3],
      [13, -4],
      [17, 0],
      [12, 3],
      [7, 3],
      [4, 5],
    ]);
    line(ctx, '#79d490', 0.6, 0, 0, 14, 0);
    ctx.rotate(-1.15);
  }
  for (const [a, b] of [
    [-2, -1],
    [3, -2],
    [1, 2],
  ]) {
    circle(ctx, a, b, 2.7, '#ce1233');
    circle(ctx, a - 0.8, b - 1, 0.7, 'white');
  }
  ctx.restore();
}

function lights(ctx, x, width, depth, count, colors) {
  const y = (t) => 1 + depth * (1 - (2 * t - 1) ** 2);
  ctx.beginPath();
  ctx.moveTo(x, 1);
  ctx.quadraticCurveTo(x + width / 2, 1 + 2 * depth, x + width, 1);
  ctx.strokeStyle = '#122539';
  ctx.lineWidth = 0.9;
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const a = x + width * t;
    const b = y(t) + (i % 2 ? 2 : 3);
    line(ctx, '#102739', 0.75, a, y(t), a, b);
    bulb(ctx, a, b, colors[i % colors.length]);
  }
}

export function drawGarland(ctx) {
  lights(ctx, 0, 216, 8, 16, [gold, '#ffe8a6', '#ff6654', gold]);
  ornament(ctx, 188, 26, 7, red);
  ornament(ctx, 174, 18, 4.8, '#e1a336');
  for (const side of [1, -1]) {
    ctx.save();
    if (side < 0) {
      ctx.translate(216, 0);
      ctx.scale(-1, 1);
    }
    for (const [angle, length] of [
      [0, 44],
      [0.32, 31],
      [0.7, 25],
      [1.1, 29],
      [1.48, 36],
    ]) {
      sprig(ctx, 0, 0, angle, length);
    }
    holly(ctx, 10, 10, 1.95);
    ctx.restore();
  }
}

function snowflake(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    line(ctx, 'white', 0.65, 0, 0, r, 0);
    for (const s of [-1, 1]) line(ctx, 'white', 0.6, r * 0.5, 0, r * 0.76, s * r * 0.23);
  }
  ctx.restore();
}

function tatami(ctx, h) {
  ctx.save();
  ctx.setLineDash([1.65, 1.25]);
  ctx.lineWidth = 0.45;
  ctx.strokeStyle = '#8495b2';
  for (const i of [2, 5]) ctx.strokeRect(i, i, 216 - 2 * i, h - 55);
  ctx.restore();
  drawGarland(ctx);
  ornament(ctx, 29, 30, 8, red);
  ornament(ctx, 45, 23, 5, '#e5a844');
  for (const [x, y] of [
    [20, 49],
    [55, 24],
    [197, 40],
    [179, 36],
  ])
    star(ctx, x, y, 3, 'white');
  ctx.translate(0, h - 55);
  line(ctx, blue, 3, 0, 1.5, 216, 1.5);
  polygon(ctx, '#173382', [
    [0, -17],
    [44, -54],
    [49, -45],
    [0, 0],
  ]);
  polygon(ctx, blue, [
    [0, 0],
    [49, -45],
    [55, -38],
    [13, 0],
  ]);
  for (let i = 0; i < 3; i++) line(ctx, 'white', 1.4, 18 + i * 4, -19 - i * 3.6, 24 + i * 4, -13 - i * 3.6);
  polygon(ctx, '#173382', [
    [181, -23],
    [186, -28],
    [216, -4],
    [216, 2],
    [212, 2],
  ]);
  polygon(ctx, blue, [
    [186, -28],
    [190, -33],
    [216, -13],
    [216, -4],
  ]);
}

function esquina(ctx, h) {
  for (let i = 0; i < 3; i++) {
    const u = 7 + i * 4;
    const color = i === 1 ? 'white' : red;
    line(ctx, color, 2, u, u, 44 - i * 4, u);
    line(ctx, color, 2, u, u, u, 44 - i * 4);
    line(ctx, color, 2, 216 - u, h - 68, 216 - u, h - 97 + i * 4);
  }
  for (let i = 0; i < 6; i++) {
    line(ctx, 'white', 1.4, 8 + i * 6, 6, 10 + i * 6, 8);
    line(ctx, 'white', 1.4, 6, 8 + i * 6, 8, 10 + i * 6);
  }
  holly(ctx, 14, 15, 0.6);
  sprig(ctx, 216, 1, 3.1, 49);
  sprig(ctx, 216, 0, 1.7, 35);
  holly(ctx, 205, 9, 2.85);
  ornament(ctx, 162, 14, 5, '#e2a541');
  polygon(ctx, '#911626', [
    [49, 0],
    [159, 0],
    [155, 8],
    [159, 14],
    [49, 14],
    [53, 8],
  ]);
  ctx.fillStyle = '#cf1028';
  ctx.fillRect(59, 0, 90, 20);
  line(ctx, gold, 0.6, 60, 18, 148, 18);
  for (const x of [68, 140]) star(ctx, x, 10, 3.3, gold, 5);
  ctx.fillStyle = 'white';
  ctx.textAlign = 'center';
  ctx.font = 'italic 900 10px "Barlow Condensed", sans-serif';
  ctx.fillText('FELIZ NAVIDAD', 104, 13, 62);
  ctx.translate(0, h - 55);
  polygon(ctx, '#101116', [
    [0, 0],
    [216, -23],
    [216, 1],
    [0, 1],
  ]);
  line(ctx, red, 6, -1, -3, 217, -26);
  line(ctx, red, 4, 0, 53, 216, 53);
  for (let i = 0; i < 5; i++) line(ctx, 'white', 3, 154 + 10 * i, -14 - i, 160 + 10 * i, -23 - i);
  holly(ctx, 146, -13, 0.15);
}

function impulso(ctx, h) {
  polygon(ctx, blue, [
    [8, 8],
    [55, 8],
    [8, 26],
  ]);
  polygon(ctx, red, [
    [8, 27],
    [45, 14],
    [8, 32],
  ]);
  for (const args of [
    [21, 17, 8],
    [183, 18, 5],
    [198, 36, 8],
    [195, 82, 3.4],
    [19, 105, 4],
    [29, h - 104, 7],
    [192, h - 117, 5],
  ]) {
    snowflake(ctx, ...args);
  }
  for (const [x, y] of [
    [40, 33],
    [25, 42],
    [32, 93],
    [189, 24],
    [168, 20],
    [201, 113],
    [20, h - 116],
  ])
    star(ctx, x, y, 2.7, 'white');
  ctx.translate(0, h - 61);
  polygon(ctx, blue, [
    [8, -4],
    [208, -20],
    [208, 0],
    [8, 0],
  ]);
  polygon(ctx, red, [
    [8, -10],
    [208, -5],
    [208, 4],
    [8, 1],
  ]);
  polygon(ctx, 'white', [
    [8, -6],
    [101, 2],
    [208, -11],
    [208, 6],
    [8, 6],
  ]);
  for (const [x, y, size] of [
    [178, -24, 13],
    [200, -42, 27],
    [189, -34, 21],
    [17, -28, 18],
    [26, -19, 10],
  ]) {
    for (let i = 0; i < 3; i++) {
      const w = size * (0.2 + i * 0.05);
      const top = y + i * size * 0.225;
      polygon(ctx, 'white', [
        [x, top],
        [x - w, top + size * 0.46],
        [x + w, top + size * 0.46],
      ]);
    }
    star(ctx, x, y, size * 0.115, gold, 5);
  }
}

function pulso(ctx, h) {
  line(ctx, lime, 3, 0, 1.5, 216, 1.5);
  lights(ctx, 0, 50, 5, 5, [lime, gold, red]);
  lights(ctx, 110, 105, 7, 8, [lime, gold, red]);
  ornament(ctx, 14, 32, 7.7, red);
  ornament(ctx, 29, 21, 5, '#e0a221');
  star(ctx, 26, 40, 4, lime);
  for (let i = 0; i < 25; i++) {
    const y = 12 + (i * (h - 85)) / 24;
    line(ctx, 'white', 0.75, 207, y, i % 4 ? 204 : 199, y);
    if (i % 3 === 2) bulb(ctx, 207, y, [lime, gold, red][Math.floor(i / 3) % 3]);
  }
  ctx.translate(0, h - 58);
  polygon(ctx, '#133bbc', [
    [140, 0],
    [149, -9],
    [216, -9],
    [216, 1],
    [140, 1],
  ]);
  for (let i = 0; i < 6; i++) line(ctx, lime, 3, 151 + i * 9, -2, 156 + i * 9, -2);
  for (let j = 0; j < 5; j++) {
    for (let k = 0; k <= j; k++)
      bulb(ctx, 185 + (k - j / 2) * 6.6, -41 + j * 6, [lime, gold, red, lime, 'white'][(j + k) % 5]);
  }
  line(ctx, gold, 2.6, 185, -14, 185, -10);
  star(ctx, 185, -49, 5, gold, 5);
}

export function drawAcademy(ctx, frame, width, height, logo, caption) {
  ctx.save();
  ctx.scale(width / 216, width / 216);
  const h = (height * 216) / width;
  ctx.save();
  frame.draw(ctx, h);
  ctx.restore();
  ctx.translate(0, h);
  const light = frame.id === 'impulso';
  const boxing = frame.id === 'esquina';
  const fitness = frame.id === 'pulso';
  const left = boxing || fitness ? 12 : 55;
  const ink = light ? '#09162c' : 'white';
  if (logo) {
    ctx.save();
    if (light) circle(ctx, 27.5, -28.5, 22, ink);
    ctx.drawImage(logo, boxing || fitness ? 164 : 8, -48, 39, 39);
    ctx.restore();
  }
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = '800 7px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COLOMBIA ACADEMY', left, -41, 86);
  ctx.fillStyle = fitness ? lime : ink;
  ctx.font = fitness
    ? '900 21px Montserrat, sans-serif'
    : (light || boxing ? 'italic ' : '') + '900 22px "Barlow Condensed", sans-serif';
  ctx.fillText(frame.sport, left, -21, boxing ? 142 : 94);
  ctx.fillStyle = light ? blue : 'white';
  ctx.font = '600 8px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('@colombia.academy', left, -10, 85);
  if (!boxing) {
    ctx.translate(fitness ? 130 : 181, -27);
    ctx.rotate(-0.1);
    ctx.textAlign = 'center';
    ctx.font = '400 15px "Great Vibes", cursive';
    if (frame.id === 'tatami') ctx.fillStyle = gold;
    ctx.fillText('Feliz', 0, -4, 40);
    if (light) ctx.fillStyle = '#cc1a32';
    ctx.fillText('Navidad', 0, 11, 52);
    star(ctx, -17, -13, 2.6, fitness ? lime : gold);
    star(ctx, 20, -5, 2.4, fitness ? lime : gold);
  }
  ctx.restore();

  if (caption.trim()) {
    ctx.save();
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    const w = Math.min(ctx.measureText(caption.trim()).width + 66, 768);
    const y = height - (frame.footer + (boxing ? 25 : light ? 18 : 9)) * 5;
    ctx.fillStyle = '#08142dea';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect((width - w) / 2, y - 32, w, 60, 30);
    else ctx.rect((width - w) / 2, y - 32, w, 60);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'white';
    ctx.fillText(caption.trim(), width / 2, y + 9, w - 56);
    ctx.restore();
  }
}
