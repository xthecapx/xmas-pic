export const site = 'https://xthecapx.github.io/xmas-pic/';
export const twitter = 'https://x.com/thecap_anonimo';
export const github = 'https://github.com/xthecapx/xmas-pic';
export const nativaInstagram = 'nativasaboresdeorigen';
export const sidInstagram = 'solucionesdeldolor';

export const events = [
  {
    slug: 'pradera-del-hato',
    brand: 'Pradera del Hato',
    title: 'Navidad en Pradera del Hato',
    subtitle: 'Navidad',
    prompt: 'Crea tu foto navideña',
    filename: 'navidad-',
    description: 'Concurso navideño',
    theme: 'pradera',
    color: '#074939',
    icon: 'images/pradera-del-hato-logo.png',
    logo: 'images/pradera-del-hato-logo.png',
    cover: 'images/navidad.webp',
    frames: ['clasica', 'pradera', 'postal'],
    signature: 'Firma opcional · Familia o casa',
    whatsapp: 'Elige WhatsApp y luego el grupo de Pradera del Hato.',
    message: (name) =>
      `🎄✨ ¡Nuestra foto navideña${name ? ' de ' + name : ''} en Pradera del Hato! 🏡🎁\n#NavidadPraderaDelHato`,
    rules: {
      title: 'Concurso Navideño · Pradera del Hato',
      steps: [
        ['Toma o elige una foto', 'de tu familia, tu casa, el árbol o el pesebre.'],
        ['Escoge un marco', 'y añade una firma si quieres.'],
        ['Comparte la foto', 'en el grupo de WhatsApp del conjunto. Si la descargas, recuerda adjuntarla.'],
        ['Vota en el grupo', 'el 25 de diciembre.'],
      ],
      details: [
        ['📸 Cierre de fotos', '24 de diciembre · 11:59 p. m.'],
        ['🗳️ Votaciones en WhatsApp', '25 de diciembre · 11:59 p. m.'],
        ['🏆 Premio al ganador', 'Por definir entre las familias'],
      ],
      countdown: christmasCountdown,
    },
  },
  {
    slug: 'colombia-academy',
    brand: 'Colombia Academy',
    title: 'Navidad en Colombia Academy',
    subtitle: 'Navidad',
    prompt: 'Crea tu foto navideña',
    filename: 'navidad-',
    description: 'Artes marciales y fitness',
    theme: 'academy',
    color: '#111d40',
    icon: 'images/academy/mark.jpg',
    logo: 'images/academy/logo.png',
    cover: 'images/academy/impulso.jpg',
    frames: ['tatami', 'esquina', 'impulso', 'pulso'],
    sampleOffsets: {
      tatami: { offsetX: -500 },
      esquina: { offsetX: 240 },
      impulso: { offsetX: 340 },
      pulso: { offsetX: 320 },
    },
    samples: {
      tatami: 'images/academy/tatami.jpg',
      esquina: 'images/academy/esquina.jpg',
      impulso: 'images/academy/impulso.jpg',
      pulso: 'images/academy/pulso.jpg',
    },
    signature: 'Firma opcional · Nombre o equipo',
    message: (name) =>
      `🎄 ¡Feliz Navidad en Colombia Academy!${name ? ' · ' + name : ''}\n@colombia.academy #NavidadColombiaAcademy`,
  },
  {
    slug: 'nativa-chimichurri',
    brand: 'Nativa Chimichurri',
    title: 'Navidad con Nativa',
    subtitle: 'Navidad',
    prompt: 'Navidad con sabor',
    filename: 'navidad-',
    description: 'Chimichurri artesanal',
    theme: 'nativa',
    color: '#893620',
    icon: 'images/nativa/logo.png',
    logo: 'images/nativa/logo.png',
    cover: 'images/nativa/navidad.webp',
    frames: ['tradicional', 'picante', 'ahumado', 'origen'],
    samples: {
      tradicional: 'images/nativa/tradicional.jpg',
      picante: 'images/nativa/picante.jpg',
      ahumado: 'images/nativa/ahumado.jpg',
      origen: 'images/nativa/origen.jpg',
    },
    sampleOffsets: {
      tradicional: { offsetY: 215 },
      picante: { offsetY: 100 },
      ahumado: { offsetY: 245 },
      origen: { offsetY: 110 },
    },
    signature: 'Firma opcional · Nombre o familia',
    instagram: nativaInstagram,
    message: (name) =>
      `🎄 ¡Feliz Navidad${name ? ' de parte de ' + name : ''}! Nativa pega con todo.\n@${nativaInstagram} #NavidadConNativa`,
  },
  {
    slug: 'soluciones-del-dolor',
    brand: 'SID · Dr. Nelson Cure',
    title: 'Navidad con el Dr. Cure',
    subtitle: 'Navidad',
    prompt: 'Tu postal de Navidad',
    filename: 'navidad-',
    description: 'Soluciones Integrales del Dolor',
    theme: 'sid',
    color: '#095593',
    icon: 'images/sid/navidad.jpg',
    logo: 'images/sid/logo.png',
    cover: 'images/sid/baile.webp',
    frames: ['dr-cure', 'alivio', 'abrazo', 'ritmo'],
    samples: {
      'dr-cure': 'images/sid/selfie.webp',
      alivio: 'images/sid/parque.webp',
      abrazo: 'images/sid/abrazo.webp',
      ritmo: 'images/sid/baile.webp',
    },
    sampleOffsets: {
      'dr-cure': { offsetY: 125 },
      abrazo: { offsetY: -90 },
    },
    signature: 'Firma opcional · Nombre o familia',
    instagram: sidInstagram,
    message: (name) =>
      `🎄 ¡Feliz Navidad${name ? ' de parte de ' + name : ''}! Por más abrazos y menos dolor.\n@${sidInstagram} #NavidadConSID`,
  },
];

export const eventPath = (event) => `e/${event.slug}/`;
export const eventUrl = (event) => new URL(eventPath(event), site).href;
export const asset = (path) => import.meta.env.BASE_URL + path;

export function resolvePage(path) {
  const normalized = path.replace(/(^|\/)index\.html$/, '').replace(/\/$/, '');
  if (!normalized) return { home: true };
  return { event: events.find((item) => normalized + '/' === eventPath(item)) };
}

function christmasCountdown(now) {
  const year = now.getFullYear();
  const diff = new Date(year, 11, 24, 23, 59, 59, 999) - now;
  if (diff < 0) {
    return now <= new Date(year, 11, 25, 23, 59, 59, 999)
      ? '🗳️ ¡Hoy 25 dic votaciones en WhatsApp hasta medianoche!'
      : `🎄 ¡Feliz Navidad ${year}, Pradera del Hato!`;
  }
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor(diff / 3_600_000) % 24;
  const mins = Math.floor(diff / 60_000) % 60;
  if (days) return `Cierre fotos 24 dic · Faltan ${days} d y ${hours} h`;
  if (hours) return `¡Último día! Faltan ${hours} h y ${mins} min`;
  return `¡Últimos ${Math.max(1, mins)} min para enviar tu foto!`;
}
