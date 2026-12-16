import assert from 'node:assert/strict';
import test from 'node:test';
import { ASPECT_RATIOS, FRAMES, fitPhoto, getPhotoRect } from '../src/lib/frames.js';

const landscape = { naturalWidth: 4000, naturalHeight: 3000 };

test('el zoom respeta los límites y mantiene un desplazamiento válido', () => {
  const rect = { w: 800, h: 600 };
  const fitted = fitPhoto(landscape, rect, { zoom: 5, offsetX: 37, offsetY: -24 });
  assert.equal(fitted.transform.zoom, 3);
  assert.equal(fitted.transform.offsetX, 37);
  assert.equal(fitted.transform.offsetY, -24);

  const reset = fitPhoto(landscape, rect, { zoom: 0.5, offsetX: 80, offsetY: 200 });
  assert.deepEqual(reset.transform, { rotation: 0, zoom: 1, offsetX: 0, offsetY: 0 });
});

for (const { id, name } of FRAMES) {
  for (const { width, height, label } of Object.values(ASPECT_RATIOS)) {
    test(`${name} · ${label} mantiene la foto dentro del marco al girar y arrastrar`, () => {
      const rect = getPhotoRect(id, width, height);
      for (const rotation of [0, 90, 180, 270]) {
        for (const zoom of [1, 1.5, 3]) {
          for (const direction of [-1, 1]) {
            const offset = 10000 * direction;
            const { scale, transform } = fitPhoto(landscape, rect, {
              rotation, zoom, offsetX: offset, offsetY: offset,
            });
            const [w, h] = rotation % 180 ? [3000, 4000] : [4000, 3000];
            // Al arrastrar hasta el límite, los bordes deben coincidir.
            assert.ok(Math.abs((w * scale - rect.w) / 2 - direction * transform.offsetX) < 1e-6);
            assert.ok(Math.abs((h * scale - rect.h) / 2 - direction * transform.offsetY) < 1e-6);
          }
        }
      }
    });
  }
}
