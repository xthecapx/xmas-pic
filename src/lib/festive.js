export const gold = '#ffcf6a';
export const red = '#ed3038';

export function line(ctx, color, width, x, y, x2, y2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function polygon(ctx, color, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function star(ctx, x, y, r, color = gold, count = 4) {
  const points = [];
  for (let i = 0; i < count * 2; i++) {
    const angle = (Math.PI * i) / count;
    const radius = i % 2 ? r * (count === 5 ? 0.45 : 0.28) : r;
    points.push([x + Math.sin(angle) * radius, y - Math.cos(angle) * radius]);
  }
  polygon(ctx, color, points);
}

export function bulb(ctx, x, y, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = ctx.getTransform().a * 4;
  circle(ctx, x, y, 1.7, color);
  circle(ctx, x - 0.25, y - 0.35, 0.82, '#fff8d9');
  ctx.restore();
}

export function ornament(ctx, x, y, r, color) {
  line(ctx, gold, 0.6, x, 0, x, y - r);
  line(ctx, gold, r * 0.55, x, y - 1.22 * r, x, y - 0.85 * r);
  circle(ctx, x, y, r, color);
  circle(ctx, x - r * 0.18, y - r * 0.22, r * 0.72, '#ffffff32');
  circle(ctx, x - r * 0.33, y - r * 0.43, r * 0.14, 'white');
  star(ctx, x + r * 0.18, y + r * 0.26, r * 0.37, 'white');
}

export function sprig(ctx, x, y, angle, length) {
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

export function holly(ctx, x, y, rotation = 0) {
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

export function lights(ctx, x, width, depth, count, colors) {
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
