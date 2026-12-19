import assert from 'node:assert/strict';
import test from 'node:test';
import { events, eventPath, eventUrl, resolvePage } from '../src/events/index.js';
import { validateEvents } from '../src/events/build.js';
import { frameById, getPhotoRect } from '../src/lib/frames.js';

const [pradera, academy] = events;

test('la portada y las rutas directas son distintas', () => {
  assert.ok(resolvePage('').home);
  assert.ok(resolvePage('index.html').home);
  for (const event of events) {
    const path = eventPath(event);
    assert.equal(resolvePage(path).event, event);
    assert.equal(resolvePage(path + 'index.html').event, event);
    assert.equal(resolvePage(path.slice(0, -1)).event, event);
    assert.equal(eventUrl(event), 'https://xthecapx.github.io/xmas-pic/' + path);
  }
  for (const path of ['404.html', 'e/desconocido/', 'e/pradera-del-hatoindex.html']) {
    const page = resolvePage(path);
    assert.ok(!page.home && !page.event);
  }
});

test('la configuración exige rutas únicas, marcos conocidos y recursos locales', () => {
  validateEvents(events);
  assert.throws(() => validateEvents([...events, pradera]));
  for (const invalid of [
    { slug: '../' },
    { frames: [] },
    { frames: ['fake'] },
    { frames: ['postal', 'postal'] },
    { logo: 'missing.png' },
  ]) {
    assert.throws(() => validateEvents([{ ...academy, ...invalid }]));
  }
  assert.throws(() => frameById('fake'));
  assert.throws(() => getPhotoRect('fake', 1080, 1080));
});

test('los eventos conservan sus marcos y mensajes propios', () => {
  assert.deepEqual(pradera.frames, ['clasica', 'pradera', 'postal']);
  assert.deepEqual(academy.frames, ['tatami', 'esquina', 'impulso', 'pulso']);
  assert.ok(!academy.rules && !academy.whatsapp);
  assert.match(academy.message('Juan'), /Juan.*\n@colombia.academy/);
  assert.doesNotMatch(academy.message(''), /Pradera/);
  assert.match(pradera.message('Familia Díaz'), /Familia Díaz en Pradera del Hato/);
});

test('el concurso anual distingue recepción, votación y cierre', () => {
  const { countdown } = pradera.rules;
  assert.match(countdown(new Date(2026, 11, 24, 23, 59)), /enviar/);
  assert.match(countdown(new Date(2026, 11, 25)), /votaciones/);
  assert.match(countdown(new Date(2026, 11, 26)), /Feliz Navidad 2026/);
  assert.match(countdown(new Date(2027, 11, 20)), /Cierre fotos/);
});

test('cada marco de Nativa tiene una foto de muestra propia, distinta de la portada', () => {
  const { event } = resolvePage('e/nativa-chimichurri/');
  const samples = event.frames.map(id => event.samples[id]);
  assert.ok(samples.every(path => path && path !== event.cover));
  assert.equal(new Set(samples).size, event.frames.length);
});

test('Nativa permite compartir una foto con o sin firma y sin concurso', () => {
  const { event } = resolvePage('e/nativa-chimichurri/');
  assert.deepEqual(event.frames, ['tradicional', 'picante', 'ahumado', 'origen']);
  assert.ok(!event.rules && !event.whatsapp);
  assert.equal(event.instagram, 'nativasaboresdeorigen');
  assert.match(event.message('Familia Díaz'), /de parte de Familia Díaz!/);
  assert.match(event.message(''), /¡Feliz Navidad!.*\n@nativasaboresdeorigen #NavidadConNativa/);
  assert.equal(eventUrl(event), 'https://xthecapx.github.io/xmas-pic/e/nativa-chimichurri/');
});

test('SID ofrece cuatro postales con firma opcional y fotos de muestra distintas', () => {
  const { event } = resolvePage('e/soluciones-del-dolor/');
  assert.equal(eventUrl(event), 'https://xthecapx.github.io/xmas-pic/e/soluciones-del-dolor/');
  assert.deepEqual(event.frames, ['dr-cure', 'alivio', 'abrazo', 'ritmo']);
  const samples = event.frames.map(id => event.samples[id]);
  assert.ok(samples.every(Boolean));
  assert.equal(new Set(samples).size, 4);
  assert.ok(!event.rules && !event.whatsapp);
  assert.equal(event.instagram, 'solucionesdeldolor');
  assert.match(event.message('Familia Pérez'), /de parte de Familia Pérez!/);
  assert.match(event.message(''), /¡Feliz Navidad!.*\n@solucionesdeldolor #NavidadConSID/);
});
