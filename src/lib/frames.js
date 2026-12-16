/**
 * Marcos navideños oficiales para Pradera del Hato (Piedecuesta).
 * Renderizado vectorial en HTML5 Canvas de alta resolución (1080x1350 o 1080x1080).
 */

export const CURRENT_YEAR = new Date().getFullYear();

export const ASPECT_RATIOS = {
  portrait: { id: 'portrait', label: 'Vertical 4:5', width: 1080, height: 1350 },
  square: { id: 'square', label: 'Cuadrado 1:1', width: 1080, height: 1080 },
};

export const FRAMES = [
  {
    id: 'clasica',
    name: 'Navidad Clásica',
    tagline: 'Pino, rojo y luces cálidas',
    badge: 'Tradicional',
    swatches: ['#8B1E24', '#174A34', '#E6C267'],
  },
  {
    id: 'pradera',
    name: 'Noche en la Pradera',
    tagline: 'Azul Pradera, nieve y oro',
    badge: 'Identidad',
    swatches: ['#5B8D9B', '#173642', '#F0D388'],
  },
  {
    id: 'postal',
    name: 'Postal Dorada',
    tagline: 'Estilo tarjeta botánica',
    badge: 'Elegante',
    swatches: ['#F9F4E8', '#23533A', '#C89B3C'],
  },
];

/* -------------------------------------------------------------------------- */
/* Helpers geométricos y de dibujo                                            */
/* -------------------------------------------------------------------------- */

function roundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFourPointStar(ctx, cx, cy, outerR, innerR, fillStyle) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
}

function drawFivePointStar(ctx, cx, cy, outerR, innerR, fillStyle) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
  ctx.restore();
}

function drawSnowflake(ctx, cx, cy, radius, color, alpha = 0.85) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(1.5, radius * 0.085);

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();

    // Dos niveles de ramas cristalinas
    const b1 = radius * 0.48;
    const b2 = radius * 0.74;
    const w1 = radius * 0.24;
    const w2 = radius * 0.16;

    ctx.beginPath();
    ctx.moveTo(0, -b1);
    ctx.lineTo(-w1, -b1 - w1 * 0.85);
    ctx.moveTo(0, -b1);
    ctx.lineTo(w1, -b1 - w1 * 0.85);

    ctx.moveTo(0, -b2);
    ctx.lineTo(-w2, -b2 - w2 * 0.85);
    ctx.moveTo(0, -b2);
    ctx.lineTo(w2, -b2 - w2 * 0.85);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawPineCluster(ctx, x, y, angle, length, scale = 1, palette = ['#0F3D26', '#1C623D', '#2E7D50']) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = 'round';

  // Tallo central
  ctx.strokeStyle = '#3B2818';
  ctx.lineWidth = 3 * scale;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.stroke();

  const steps = Math.floor(length / (6.5 * scale));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = t * length;
    const needleLen = (24 - t * 10) * scale;
    const color = palette[i % palette.length];
    ctx.strokeStyle = color;
    ctx.lineWidth = (2.6 - t * 0.8) * scale;

    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px + needleLen * 0.55, -needleLen);
    ctx.moveTo(px, 0);
    ctx.lineTo(px + needleLen * 0.55, needleLen);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHollyCluster(ctx, x, y, scale = 1, angle = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const leafAngles = [-0.55, 0.55, 2.55];
  leafAngles.forEach((a, idx) => {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18, -16, 36, -12);
    ctx.quadraticCurveTo(32, -4, 48, 0);
    ctx.quadraticCurveTo(32, 4, 36, 12);
    ctx.quadraticCurveTo(18, 16, 0, 0);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, -14, 48, 14);
    grad.addColorStop(0, idx === 1 ? '#1E6B42' : '#144D2F');
    grad.addColorStop(1, '#2D8A56');
    ctx.fillStyle = grad;
    ctx.fill();

    // Nervadura central
    ctx.strokeStyle = 'rgba(245, 232, 180, 0.35)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(4, 0);
    ctx.lineTo(40, 0);
    ctx.stroke();
    ctx.restore();
  });

  // 3 bayas rojas brillantes
  const berries = [
    { bx: -5, by: -4, r: 7.5 },
    { bx: 6, by: -3, r: 7.5 },
    { bx: 0, by: 6, r: 8 },
  ];
  berries.forEach(({ bx, by, r }) => {
    const g = ctx.createRadialGradient(bx - 2.5, by - 2.5, 1, bx, by, r);
    g.addColorStop(0, '#FF7A7A');
    g.addColorStop(0.4, '#C81D25');
    g.addColorStop(1, '#6E0C11');
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  });

  ctx.restore();
}

function drawOrnament(ctx, x, topY, dropLen, radius, colorTheme = 'red') {
  ctx.save();

  // Hilo dorado
  ctx.strokeStyle = 'rgba(243, 217, 139, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, topY);
  ctx.lineTo(x, topY + dropLen - radius);
  ctx.stroke();

  const cy = topY + dropLen;

  // Casquillo dorado
  ctx.fillStyle = '#D9B14C';
  roundedRectPath(ctx, x - radius * 0.28, cy - radius - radius * 0.24, radius * 0.56, radius * 0.32, 3);
  ctx.fill();
  ctx.strokeStyle = '#F8E5A2';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Esfera con sombra suave
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  const grad = ctx.createRadialGradient(
    x - radius * 0.35,
    cy - radius * 0.35,
    radius * 0.12,
    x,
    cy,
    radius
  );

  if (colorTheme === 'red') {
    grad.addColorStop(0, '#FF9E9E');
    grad.addColorStop(0.28, '#D92630');
    grad.addColorStop(0.75, '#8E1118');
    grad.addColorStop(1, '#4C060B');
  } else if (colorTheme === 'gold') {
    grad.addColorStop(0, '#FFF8D6');
    grad.addColorStop(0.3, '#F2CE6D');
    grad.addColorStop(0.75, '#B98727');
    grad.addColorStop(1, '#6E4C0E');
  } else {
    // teal Pradera
    grad.addColorStop(0, '#D4F2FA');
    grad.addColorStop(0.3, '#6DA9B8');
    grad.addColorStop(0.75, '#336270');
    grad.addColorStop(1, '#193742');
  }

  ctx.beginPath();
  ctx.arc(x, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Banda decorativa sutil en la esfera
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 240, 190, 0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, cy - radius * 0.1, radius * 0.85, 0.25 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ctx.restore();

  // Brillo especular
  ctx.beginPath();
  ctx.ellipse(x - radius * 0.32, cy - radius * 0.34, radius * 0.2, radius * 0.11, -0.6, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.fill();

  ctx.restore();
}

function drawWarmFairyLights(ctx, points, bulbRadius = 6) {
  ctx.save();
  // Cable delgado
  ctx.strokeStyle = 'rgba(240, 215, 145, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p, idx) => {
    if (idx === 0) ctx.moveTo(p.x, p.y);
    else {
      const prev = points[idx - 1];
      const mx = (prev.x + p.x) / 2;
      const my = (prev.y + p.y) / 2 + 12;
      ctx.quadraticCurveTo(mx, my, p.x, p.y);
    }
  });
  ctx.stroke();

  // Halos cálidos y bombillos
  points.forEach((p, idx) => {
    const glowR = bulbRadius * (idx % 2 === 0 ? 4.4 : 3.6);
    const halo = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, glowR);
    halo.addColorStop(0, 'rgba(255, 245, 200, 0.95)');
    halo.addColorStop(0.35, 'rgba(255, 214, 102, 0.48)');
    halo.addColorStop(1, 'rgba(255, 195, 65, 0)');
    ctx.beginPath();
    ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
    ctx.fillStyle = halo;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(p.x, p.y, bulbRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFCE6';
    ctx.fill();
  });
  ctx.restore();
}

function drawLogoBadge(ctx, logoImage, x, y, maxHeight, options = {}) {
  if (!logoImage || !logoImage.complete || !logoImage.naturalWidth) return { width: 0, height: 0 };
  const ratio = logoImage.naturalWidth / logoImage.naturalHeight;
  const h = maxHeight;
  const w = h * ratio;

  ctx.save();
  if (options.softBackdrop) {
    const pad = options.backdropPad ?? 12;
    roundedRectPath(ctx, x - pad, y - pad, w + pad * 2, h + pad * 2, 18);
    ctx.fillStyle = options.softBackdrop;
    ctx.fill();
  }
  if (options.shadow !== false) {
    ctx.shadowColor = options.shadowColor || 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
  ctx.drawImage(logoImage, x, y, w, h);
  ctx.restore();

  return { width: w, height: h };
}

function drawBotanicalSprig(ctx, x, y, angle, scale = 1, flipY = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, flipY ? -scale : scale);

  // Rama principal curva
  ctx.strokeStyle = '#3B5E38';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(65, -22, 145, -8);
  ctx.stroke();

  // Hojas de eucalipto y oliva (colores inspirados en el logo de Pradera del Hato)
  const leaves = [
    { t: 0.18, x: 26, y: -9, a: -0.95, rx: 17, ry: 8, c: '#4E7A44' },
    { t: 0.24, x: 34, y: -11, a: 0.85, rx: 16, ry: 7.5, c: '#6B9952' },
    { t: 0.42, x: 60, y: -16, a: -0.85, rx: 19, ry: 9, c: '#33633D' },
    { t: 0.48, x: 68, y: -16, a: 0.8, rx: 18, ry: 8.5, c: '#587A3A' },
    { t: 0.66, x: 96, y: -15, a: -0.78, rx: 16, ry: 8, c: '#6B9952' },
    { t: 0.72, x: 105, y: -14, a: 0.78, rx: 15, ry: 7, c: '#4B7B42' },
    { t: 0.9, x: 132, y: -10, a: -0.45, rx: 14, ry: 6.5, c: '#78A344' },
    { t: 0.96, x: 144, y: -8, a: 0.1, rx: 13, ry: 6, c: '#587A3A' },
  ];

  leaves.forEach((l) => {
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.a);
    ctx.beginPath();
    ctx.ellipse(l.rx * 0.7, 0, l.rx, l.ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = l.c;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(l.rx * 1.4, 0);
    ctx.stroke();
    ctx.restore();
  });

  // Pequeños frutos rojos y dorados
  const accents = [
    { bx: 48, by: -2, r: 5.5, c: '#B81D24' },
    { bx: 55, by: 4, r: 4.5, c: '#D62828' },
    { bx: 88, by: -26, r: 4.5, c: '#D4A843' },
    { bx: 118, by: -3, r: 5, c: '#B81D24' },
  ];
  accents.forEach(({ bx, by, r, c }) => {
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fill();
  });

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Ventana de foto por marco                                                  */
/* -------------------------------------------------------------------------- */

export function getPhotoRect(frameId, W, H) {
  if (frameId === 'clasica') {
    const padX = Math.round(W * 0.056);
    const padTop = Math.round(H * 0.058);
    const footerH = Math.round(H * (H > W ? 0.205 : 0.235));
    return {
      x: padX,
      y: padTop,
      w: W - padX * 2,
      h: H - padTop - footerH,
      r: 26,
    };
  }
  if (frameId === 'pradera') {
    const padX = Math.round(W * 0.052);
    const padTop = Math.round(H * 0.052);
    const footerH = Math.round(H * (H > W ? 0.21 : 0.24));
    return {
      x: padX,
      y: padTop,
      w: W - padX * 2,
      h: H - padTop - footerH,
      r: 30,
    };
  }
  // 'postal'
  const padX = Math.round(W * 0.054);
  const padTop = Math.round(H * 0.05);
  const footerH = Math.round(H * (H > W ? 0.225 : 0.255));
  return {
    x: padX,
    y: padTop,
    w: W - padX * 2,
    h: H - padTop - footerH,
    r: 14,
  };
}

/* -------------------------------------------------------------------------- */
/* Escena festiva de demostración cuando aún no se carga foto                 */
/* -------------------------------------------------------------------------- */

function drawPlaceholderScene(ctx, rect) {
  ctx.save();
  const { x, y, w, h } = rect;
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#0D2230');
  bg.addColorStop(0.55, '#193C47');
  bg.addColorStop(1, '#122922');
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, w, h);

  // Luces bokeh cálidas
  const bokehs = [
    { rx: 0.18, ry: 0.22, r: 62, c: 'rgba(255, 214, 112, 0.16)' },
    { rx: 0.82, ry: 0.18, r: 78, c: 'rgba(255, 224, 140, 0.14)' },
    { rx: 0.74, ry: 0.42, r: 46, c: 'rgba(130, 200, 215, 0.15)' },
    { rx: 0.25, ry: 0.52, r: 52, c: 'rgba(235, 95, 95, 0.12)' },
    { rx: 0.52, ry: 0.28, r: 95, c: 'rgba(255, 232, 165, 0.11)' },
    { rx: 0.14, ry: 0.78, r: 40, c: 'rgba(255, 218, 120, 0.14)' },
    { rx: 0.88, ry: 0.72, r: 54, c: 'rgba(255, 218, 120, 0.13)' },
  ];
  bokehs.forEach((b) => {
    const bx = x + w * b.rx;
    const by = y + h * b.ry;
    const g = ctx.createRadialGradient(bx, by, 2, bx, by, b.r);
    g.addColorStop(0, b.c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(bx, by, b.r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
  });

  // Silueta sutil de árbol de Navidad iluminado
  const cx = x + w * 0.5;
  const treeBaseY = y + h * 0.76;
  const treeTopY = y + h * 0.26;
  const treeH = treeBaseY - treeTopY;

  ctx.fillStyle = 'rgba(19, 68, 49, 0.75)';
  const tiers = [
    { top: 0, bot: 0.38, hw: 0.12 },
    { top: 0.24, bot: 0.68, hw: 0.19 },
    { top: 0.52, bot: 1.0, hw: 0.25 },
  ];
  tiers.forEach((t) => {
    ctx.beginPath();
    ctx.moveTo(cx, treeTopY + treeH * t.top);
    ctx.lineTo(cx - w * t.hw, treeTopY + treeH * t.bot);
    ctx.lineTo(cx + w * t.hw, treeTopY + treeH * t.bot);
    ctx.closePath();
    ctx.fill();
  });

  // Tronco
  ctx.fillStyle = 'rgba(72, 46, 28, 0.85)';
  ctx.fillRect(cx - w * 0.03, treeBaseY, w * 0.06, h * 0.06);

  // Estrella en la punta
  const starGlow = ctx.createRadialGradient(cx, treeTopY, 2, cx, treeTopY, 55);
  starGlow.addColorStop(0, 'rgba(255, 240, 175, 0.95)');
  starGlow.addColorStop(1, 'rgba(255, 210, 90, 0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(cx, treeTopY, 55, 0, Math.PI * 2);
  ctx.fill();
  drawFivePointStar(ctx, cx, treeTopY, 24, 10, '#FFE799');

  // Lucecitas en el árbol
  const treeLights = [
    [0, 0.18], [-0.04, 0.28], [0.05, 0.31],
    [-0.08, 0.44], [0.01, 0.48], [0.09, 0.5],
    [-0.12, 0.64], [-0.02, 0.67], [0.08, 0.65], [0.14, 0.72],
    [-0.16, 0.82], [-0.06, 0.86], [0.05, 0.84], [0.16, 0.88],
  ];
  treeLights.forEach(([dx, dy], idx) => {
    const lx = cx + w * dx;
    const ly = treeTopY + treeH * dy;
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 18);
    g.addColorStop(0, idx % 3 === 0 ? '#FFE694' : idx % 3 === 1 ? '#FF8F8F' : '#BCEEFF');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, 18, 0, Math.PI * 2);
    ctx.fill();
  });

  // Texto guía suave
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255, 250, 238, 0.92)';
  ctx.font = `700 ${Math.round(w * 0.044)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('Tu mejor foto navideña irá aquí', cx, y + h * 0.89);

  ctx.fillStyle = 'rgba(235, 224, 198, 0.78)';
  ctx.font = `500 ${Math.round(w * 0.031)}px "Plus Jakarta Sans", system-ui, sans-serif`;
  ctx.fillText('Toca "Tomar foto" o "Galería" para empezar', cx, y + h * 0.94);
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* Dibujo de la foto del usuario con paneo, zoom y rotación                   */
/* -------------------------------------------------------------------------- */

function drawUserImage(ctx, img, rect, transform) {
  const { zoom = 1, offsetX = 0, offsetY = 0, rotation = 0 } = transform || {};
  const rad = (rotation * Math.PI) / 180;
  const swapped = Math.abs(rotation % 180) === 90;

  const imgW = swapped ? img.naturalHeight : img.naturalWidth;
  const imgH = swapped ? img.naturalWidth : img.naturalHeight;

  // Escala base cover-fit para llenar la ventana sin bordes vacíos
  const baseScale = Math.max(rect.w / imgW, rect.h / imgH);
  const finalScale = baseScale * zoom;

  const cx = rect.x + rect.w / 2 + offsetX;
  const cy = rect.y + rect.h / 2 + offsetY;

  ctx.save();
  ctx.fillStyle = '#0F1B21';
  ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

  ctx.translate(cx, cy);
  ctx.rotate(rad);
  ctx.scale(finalScale, finalScale);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* MARCO 1: NAVIDAD CLÁSICA (Pino, Rojo Navidad y Dorado)                     */
/* -------------------------------------------------------------------------- */

function drawClasicaBackground(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#103524');
  bg.addColorStop(0.5, '#194B33');
  bg.addColorStop(1, '#0C261A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Franja inferior carmesí navideña
  const footerStart = H * (H > W ? 0.785 : 0.75);
  const redGrad = ctx.createLinearGradient(0, footerStart, 0, H);
  redGrad.addColorStop(0, '#8A1821');
  redGrad.addColorStop(0.55, '#6C1119');
  redGrad.addColorStop(1, '#4C0A10');
  ctx.fillStyle = redGrad;
  ctx.fillRect(0, footerStart, W, H - footerStart);

  // Línea dorada divisoria en la franja
  ctx.fillStyle = '#E5C267';
  ctx.fillRect(0, footerStart, W, 5);
}

function drawClasicaOverlay(ctx, W, H, rect, logoImage, caption) {
  ctx.save();

  // Marco doble dorado alrededor de la foto
  const goldGrad = ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h);
  goldGrad.addColorStop(0, '#F5DE93');
  goldGrad.addColorStop(0.35, '#C89632');
  goldGrad.addColorStop(0.68, '#F9E7A8');
  goldGrad.addColorStop(1, '#B88322');

  roundedRectPath(ctx, rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12, rect.r + 5);
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 7;
  ctx.stroke();

  roundedRectPath(ctx, rect.x - 16, rect.y - 16, rect.w + 32, rect.h + 32, rect.r + 12);
  ctx.strokeStyle = 'rgba(243, 217, 139, 0.48)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Guirnalda superior de pino
  const topClusters = [
    { x: 18, y: 26, a: 0.25, len: 180 },
    { x: 145, y: 18, a: 0.16, len: 170 },
    { x: 280, y: 12, a: 0.1, len: 170 },
    { x: 420, y: 10, a: 0.04, len: 170 },
    { x: W - 18, y: 26, a: Math.PI - 0.25, len: 180 },
    { x: W - 145, y: 18, a: Math.PI - 0.16, len: 170 },
    { x: W - 280, y: 12, a: Math.PI - 0.1, len: 170 },
    { x: W - 420, y: 10, a: Math.PI - 0.04, len: 170 },
    // Ramas laterales descendiendo en esquinas
    { x: 24, y: 42, a: 1.32, len: 175 },
    { x: W - 24, y: 42, a: Math.PI - 1.32, len: 175 },
  ];
  topClusters.forEach((c) => drawPineCluster(ctx, c.x, c.y, c.a, c.len, 1.05));

  // Lucecitas cálidas cruzando el arco superior
  const lightPoints = [];
  const lightCount = 11;
  for (let i = 0; i < lightCount; i++) {
    const t = i / (lightCount - 1);
    const lx = W * (0.08 + t * 0.84);
    const arch = Math.sin(t * Math.PI) * 28;
    const ly = 36 + arch;
    lightPoints.push({ x: lx, y: ly });
  }
  drawWarmFairyLights(ctx, lightPoints, 5.5);

  // Esferas colgantes en las esquinas superiores
  drawOrnament(ctx, W * 0.125, 26, 98, 28, 'red');
  drawOrnament(ctx, W * 0.205, 22, 62, 20, 'gold');
  drawOrnament(ctx, W * 0.875, 26, 98, 28, 'red');
  drawOrnament(ctx, W * 0.795, 22, 62, 20, 'gold');

  // Acebo en esquinas superiores e inferiores del marco
  drawHollyCluster(ctx, rect.x + 8, rect.y + 8, 0.92, 0.4);
  drawHollyCluster(ctx, rect.x + rect.w - 8, rect.y + 8, 0.92, 2.75);
  drawHollyCluster(ctx, rect.x + 12, rect.y + rect.h - 4, 0.72, -0.7);
  drawHollyCluster(ctx, rect.x + rect.w - 12, rect.y + rect.h - 4, 0.72, -2.4);

  // Estrellitas doradas en el borde exterior
  const stars = [
    [34, H * 0.34, 12], [W - 34, H * 0.34, 12],
    [34, H * 0.58, 9], [W - 34, H * 0.58, 9],
    [W * 0.5, 24, 15],
  ];
  stars.forEach(([sx, sy, sr]) => drawFourPointStar(ctx, sx, sy, sr, sr * 0.32, '#F7E19C'));

  // Footer: Logo oficial Pradera del Hato + Tipografía navideña
  const footerTop = rect.y + rect.h + 18;
  const footerH = H - footerTop;
  const logoMaxH = Math.min(footerH * 0.82, 195);
  const logoX = rect.x + 12;
  const logoY = footerTop + (footerH - logoMaxH) / 2 - 4;

  const badgeSize = drawLogoBadge(ctx, logoImage, logoX, logoY, logoMaxH, {
    shadowColor: 'rgba(0, 0, 0, 0.5)',
  });

  // Zona de texto a la derecha del logo
  const textAreaX = logoX + badgeSize.width + 26;
  const textAreaW = rect.x + rect.w - textAreaX - 8;
  const textCenterX = textAreaX + textAreaW / 2;
  const textMidY = footerTop + footerH / 2;

  // Línea sutil dorada vertical separadora
  ctx.strokeStyle = 'rgba(243, 217, 139, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(textAreaX - 10, footerTop + footerH * 0.18);
  ctx.lineTo(textAreaX - 10, footerTop + footerH * 0.82);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Título "Feliz Navidad" con gradiente dorado
  const titleGrad = ctx.createLinearGradient(textCenterX - 180, textMidY - 50, textCenterX + 180, textMidY);
  titleGrad.addColorStop(0, '#FFF5CC');
  titleGrad.addColorStop(0.5, '#F2CE6D');
  titleGrad.addColorStop(1, '#FFF1BA');

  const trimmedCaption = (caption || '').trim();
  const titleSize = Math.round(W * (trimmedCaption ? 0.064 : 0.07));
  ctx.font = `700 ${titleSize}px "Playfair Display", Georgia, serif`;
  ctx.fillStyle = titleGrad;
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 10;
  ctx.fillText('¡Feliz Navidad!', textCenterX, textMidY - (trimmedCaption ? 42 : 24));
  ctx.shadowColor = 'transparent';

  if (trimmedCaption) {
    ctx.font = `600 ${Math.round(W * 0.032)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#FFF7E4';
    ctx.fillText(truncateText(ctx, trimmedCaption, textAreaW - 12), textCenterX, textMidY + 12);

    ctx.font = `600 ${Math.round(W * 0.022)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(246, 224, 158, 0.9)';
    ctx.fillText(`PRADERA DEL HATO  ·  ${CURRENT_YEAR}`, textCenterX, textMidY + 52);
  } else {
    ctx.font = `600 ${Math.round(W * 0.026)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#FFF2D2';
    ctx.fillText(`PRADERA DEL HATO  ·  NAVIDAD ${CURRENT_YEAR}`, textCenterX, textMidY + 34);
  }

  // Estrellas decorativas alrededor del subtítulo
  drawFourPointStar(ctx, textAreaX + 20, textMidY - 40, 10, 3.2, '#F7DF92');
  drawFourPointStar(ctx, textAreaX + textAreaW - 20, textMidY - 40, 10, 3.2, '#F7DF92');

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* MARCO 2: NOCHE EN LA PRADERA (Azul Petróleo Oficial, Nieve y Oro)          */
/* -------------------------------------------------------------------------- */

function drawPraderaBackground(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#142F3A');
  bg.addColorStop(0.45, '#3E7280');
  bg.addColorStop(0.75, '#264E5B');
  bg.addColorStop(1, '#122B34');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Halo celeste suave en la zona inferior para destacar la identidad Pradera del Hato
  const glow = ctx.createRadialGradient(W * 0.5, H * 0.88, 20, W * 0.5, H * 0.88, W * 0.65);
  glow.addColorStop(0, 'rgba(112, 164, 178, 0.35)');
  glow.addColorStop(1, 'rgba(18, 43, 52, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, H * 0.65, W, H * 0.35);

  // Silueta de colinas de la pradera en la base (guiño al logo oficial)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.91);
  ctx.quadraticCurveTo(W * 0.32, H * 0.85, W * 0.68, H * 0.92);
  ctx.quadraticCurveTo(W * 0.86, H * 0.95, W, H * 0.89);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(242, 217, 140, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, H * 0.915);
  ctx.quadraticCurveTo(W * 0.38, H * 0.865, W, H * 0.92);
  ctx.stroke();
  ctx.restore();
}

function drawPraderaOverlay(ctx, W, H, rect, logoImage, caption) {
  ctx.save();

  // Marco cristal + oro champaña
  roundedRectPath(ctx, rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, rect.r + 4);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.lineWidth = 4;
  ctx.stroke();

  roundedRectPath(ctx, rect.x - 14, rect.y - 14, rect.w + 28, rect.h + 28, rect.r + 11);
  ctx.strokeStyle = 'rgba(244, 217, 140, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Guirnalda superior de estrellas doradas y copos de nieve
  ctx.strokeStyle = 'rgba(244, 217, 140, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 38);
  ctx.quadraticCurveTo(W * 0.25, 86, W * 0.5, 30);
  ctx.quadraticCurveTo(W * 0.75, 86, W, 38);
  ctx.stroke();

  // Esferas azul petróleo y dorado colgando
  drawOrnament(ctx, W * 0.11, 20, 86, 24, 'teal');
  drawOrnament(ctx, W * 0.19, 32, 52, 16, 'gold');
  drawOrnament(ctx, W * 0.89, 20, 86, 24, 'teal');
  drawOrnament(ctx, W * 0.81, 32, 52, 16, 'gold');

  // Copos de nieve geométricos en los bordes
  const flakes = [
    [36, 170, 22, 0.82],
    [W - 36, 170, 22, 0.82],
    [32, H * 0.46, 16, 0.65],
    [W - 32, H * 0.46, 16, 0.65],
    [38, H * 0.71, 20, 0.75],
    [W - 38, H * 0.71, 20, 0.75],
    [W * 0.34, 34, 15, 0.78],
    [W * 0.66, 34, 15, 0.78],
    [W * 0.92, H * 0.88, 22, 0.45],
  ];
  flakes.forEach(([fx, fy, fr, fa]) => drawSnowflake(ctx, fx, fy, fr, '#EAF7FB', fa));

  // Puntitos de nieve suave y destellos dorados
  const sparkles = [
    [W * 0.5, 24, 16], [W * 0.27, 48, 9], [W * 0.73, 48, 9],
    [28, H * 0.32, 8], [W - 28, H * 0.32, 8],
    [28, H * 0.6, 10], [W - 28, H * 0.6, 10],
  ];
  sparkles.forEach(([sx, sy, sr]) => drawFourPointStar(ctx, sx, sy, sr, sr * 0.3, '#F9E6A6'));

  // Copos pequeños flotando dentro de las esquinas superiores de la foto (muy sutiles)
  const softDots = [
    [rect.x + 28, rect.y + 30, 4], [rect.x + 62, rect.y + 52, 2.5],
    [rect.x + rect.w - 30, rect.y + 34, 4], [rect.x + rect.w - 64, rect.y + 54, 2.5],
    [rect.x + 36, rect.y + rect.h - 28, 3], [rect.x + rect.w - 36, rect.y + rect.h - 28, 3],
  ];
  softDots.forEach(([dx, dy, dr]) => {
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fill();
  });

  // Footer: Logo Pradera del Hato con aura suave + texto elegante
  const footerTop = rect.y + rect.h + 18;
  const footerH = H - footerTop;
  const logoMaxH = Math.min(footerH * 0.82, 198);
  const logoX = rect.x + 16;
  const logoY = footerTop + (footerH - logoMaxH) / 2 - 4;

  const badgeSize = drawLogoBadge(ctx, logoImage, logoX, logoY, logoMaxH, {
    shadowColor: 'rgba(6, 22, 28, 0.55)',
  });

  const textAreaX = logoX + badgeSize.width + 26;
  const textAreaW = rect.x + rect.w - textAreaX - 10;
  const textCenterX = textAreaX + textAreaW / 2;
  const textMidY = footerTop + footerH / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const trimmedCaption = (caption || '').trim();

  // Encabezado script festivo
  const scriptSize = Math.round(W * (trimmedCaption ? 0.068 : 0.076));
  ctx.font = `400 ${scriptSize}px "Great Vibes", "Playfair Display", Georgia, serif`;
  ctx.fillStyle = '#F9E5A5';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 10;
  ctx.fillText('Navidad en la Pradera', textCenterX, textMidY - (trimmedCaption ? 40 : 20));
  ctx.shadowColor = 'transparent';

  if (trimmedCaption) {
    ctx.font = `700 ${Math.round(W * 0.031)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(truncateText(ctx, trimmedCaption, textAreaW - 12), textCenterX, textMidY + 16);

    ctx.font = `500 ${Math.round(W * 0.021)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(218, 240, 246, 0.88)';
    ctx.fillText(`PRADERA DEL HATO  ·  ${CURRENT_YEAR}`, textCenterX, textMidY + 54);
  } else {
    ctx.font = `600 ${Math.round(W * 0.025)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#E8F6FA';
    ctx.fillText(`CONCURSO NAVIDEÑO  ·  ${CURRENT_YEAR}`, textCenterX, textMidY + 34);
  }

  // Adorno pequeño de hojitas verde Pradera (#78A344) debajo
  const lineY = textMidY + (trimmedCaption ? 74 : 58);
  ctx.strokeStyle = 'rgba(244, 217, 140, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(textCenterX - 110, lineY);
  ctx.lineTo(textCenterX - 18, lineY);
  ctx.moveTo(textCenterX + 18, lineY);
  ctx.lineTo(textCenterX + 110, lineY);
  ctx.stroke();
  drawFourPointStar(ctx, textCenterX, lineY, 8, 2.8, '#95C95B');

  ctx.restore();
}

/* -------------------------------------------------------------------------- */
/* MARCO 3: POSTAL DORADA (Crema Editorial, Botánica Verde y Oro)             */
/* -------------------------------------------------------------------------- */

function drawPostalBackground(ctx, W, H) {
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FDFBF5');
  bg.addColorStop(0.5, '#F7F1E3');
  bg.addColorStop(1, '#EFE7D4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Marco sutil exterior dorado fino
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.42)';
  ctx.lineWidth = 2.5;
  roundedRectPath(ctx, 20, 20, W - 40, H - 40, 18);
  ctx.stroke();
}

function drawPostalOverlay(ctx, W, H, rect, logoImage, caption) {
  ctx.save();

  // Sombra sutil y filete dorado alrededor de la foto
  roundedRectPath(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, rect.r + 2);
  ctx.strokeStyle = '#C99B3B';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Ramas botánicas (eucalipto, oliva y bayas) abrazando las esquinas superiores
  drawBotanicalSprig(ctx, 22, 34, 0.14, 1.25, false);
  drawBotanicalSprig(ctx, 26, 40, 1.28, 1.05, true);
  drawBotanicalSprig(ctx, W - 22, 34, Math.PI - 0.14, 1.25, true);
  drawBotanicalSprig(ctx, W - 26, 40, Math.PI - 1.28, 1.05, false);

  // Pequeños acentos botánicos inferiores en el borde
  drawBotanicalSprig(ctx, W - 30, H - 30, -2.55, 0.85, false);

  // Estrellitas doradas minimalistas
  const stars = [
    [W * 0.5, 24, 13],
    [W * 0.44, 24, 7],
    [W * 0.56, 24, 7],
    [rect.x + rect.w - 30, rect.y + rect.h - 24, 10],
  ];
  stars.forEach(([sx, sy, sr]) => drawFourPointStar(ctx, sx, sy, sr, sr * 0.3, '#C99B3B'));

  // Footer estilo tarjeta postal de lujo
  const footerTop = rect.y + rect.h + 16;
  const footerH = H - footerTop - 16;
  const logoMaxH = Math.min(footerH * 0.86, 205);
  const logoX = rect.x + 14;
  const logoY = footerTop + (footerH - logoMaxH) / 2;

  const badgeSize = drawLogoBadge(ctx, logoImage, logoX, logoY, logoMaxH, {
    shadowColor: 'rgba(55, 45, 28, 0.22)',
  });

  // Separador vertical dorado fino
  const dividerX = logoX + badgeSize.width + 26;
  ctx.strokeStyle = 'rgba(201, 155, 59, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(dividerX, footerTop + footerH * 0.18);
  ctx.lineTo(dividerX, footerTop + footerH * 0.82);
  ctx.stroke();

  const textStartX = dividerX + 28;
  const textAreaW = rect.x + rect.w - textStartX - 18;
  const textCenterX = textStartX + textAreaW / 2;
  const textMidY = footerTop + footerH / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const trimmedCaption = (caption || '').trim();

  // Título caligráfico verde pino
  const scriptSize = Math.round(W * (trimmedCaption ? 0.072 : 0.08));
  ctx.font = `400 ${scriptSize}px "Great Vibes", "Playfair Display", Georgia, serif`;
  ctx.fillStyle = '#1B4B36';
  ctx.fillText('¡Felices Fiestas!', textCenterX, textMidY - (trimmedCaption ? 42 : 20));

  if (trimmedCaption) {
    ctx.font = `700 ${Math.round(W * 0.032)}px "Playfair Display", Georgia, serif`;
    ctx.fillStyle = '#2F3633';
    ctx.fillText(truncateText(ctx, trimmedCaption, textAreaW - 10), textCenterX, textMidY + 14);

    ctx.font = `700 ${Math.round(W * 0.021)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#8A6924';
    ctx.fillText(`PRADERA DEL HATO  ·  NAVIDAD ${CURRENT_YEAR}`, textCenterX, textMidY + 54);
  } else {
    ctx.font = `700 ${Math.round(W * 0.025)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#8A6924';
    ctx.fillText(`PRADERA DEL HATO  ·  NAVIDAD ${CURRENT_YEAR}`, textCenterX, textMidY + 34);

    ctx.font = `500 ${Math.round(W * 0.021)}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.fillStyle = '#556B5E';
    ctx.fillText('Una ciudad en armonía con la naturaleza', textCenterX, textMidY + 66);
  }

  ctx.restore();
}

function truncateText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}

/* -------------------------------------------------------------------------- */
/* Render principal y miniaturas de la galería                                */
/* -------------------------------------------------------------------------- */

export function renderFramedPhoto({
  canvas,
  frameId,
  userImage,
  logoImage,
  transform,
  caption = '',
  aspectRatio = 'portrait',
}) {
  const dims = ASPECT_RATIOS[aspectRatio] || ASPECT_RATIOS.portrait;
  if (canvas.width !== dims.width || canvas.height !== dims.height) {
    canvas.width = dims.width;
    canvas.height = dims.height;
  }

  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const rect = getPhotoRect(frameId, W, H);

  ctx.clearRect(0, 0, W, H);

  // 1. Fondo del marco
  if (frameId === 'clasica') drawClasicaBackground(ctx, W, H);
  else if (frameId === 'pradera') drawPraderaBackground(ctx, W, H);
  else drawPostalBackground(ctx, W, H);

  // 2. Foto del usuario (o escena navideña demo) dentro de la ventana recortada
  ctx.save();
  roundedRectPath(ctx, rect.x, rect.y, rect.w, rect.h, rect.r);
  ctx.clip();
  if (userImage) {
    drawUserImage(ctx, userImage, rect, transform);
  } else {
    drawPlaceholderScene(ctx, rect);
  }
  ctx.restore();

  // 3. Decoración, bordes, logo oficial y tipografía
  if (frameId === 'clasica') drawClasicaOverlay(ctx, W, H, rect, logoImage, caption);
  else if (frameId === 'pradera') drawPraderaOverlay(ctx, W, H, rect, logoImage, caption);
  else drawPostalOverlay(ctx, W, H, rect, logoImage, caption);
}

/**
 * Renderiza una miniatura nítida para la galería de marcos.
 */
export function renderFrameThumbnail(thumbCanvas, frameId, logoImage, userImage = null, transform = null) {
  const offscreen = document.createElement('canvas');
  renderFramedPhoto({
    canvas: offscreen,
    frameId,
    userImage,
    logoImage,
    transform: transform || { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 },
    caption: '',
    aspectRatio: 'portrait',
  });

  const tw = 240;
  const th = 300;
  thumbCanvas.width = tw;
  thumbCanvas.height = th;
  const tctx = thumbCanvas.getContext('2d');
  tctx.clearRect(0, 0, tw, th);
  tctx.drawImage(offscreen, 0, 0, tw, th);
}
