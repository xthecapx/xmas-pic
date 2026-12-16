<script>
  import { getPhotoRect, renderFrame, composePhoto } from '../lib/frames.js';

  let {
    frameId = 'clasica',
    userImage = null,
    sampleImage,
    logoImage = null,
    transform = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 },
    caption = '',
    aspectRatio = 'portrait',
    fontsReady = false,
    interactive = true,
    canvasEl = $bindable(null),
    onTransformChange,
  } = $props();

  const activePointers = new Map();

  // Los adornos no cambian al arrastrar o acercar la imagen.
  const overlay = document.createElement('canvas');
  $effect(() => {
    void fontsReady;
    renderFrame({ canvas: overlay, frameId, logoImage, caption, aspectRatio });
    $effect(() => {
      if (canvasEl) composePhoto(canvasEl, overlay, frameId, userImage ?? sampleImage, transform);
    });
  });

  function handlePointerDown(e) {
    if (!interactive || !userImage || activePointers.size >= 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }

  function gesture() {
    const [a, b = a] = activePointers.values();
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.hypot(a.x - b.x, a.y - b.y),
    };
  }

  function handlePointerMove(e) {
    if (!activePointers.has(e.pointerId) || !interactive || !userImage) return;
    const prev = gesture();
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const next = gesture();
    const box = canvasEl.getBoundingClientRect();
    const scale = canvasEl.width / box.width;
    const rect = getPhotoRect(frameId, canvasEl.width, canvasEl.height);
    const zoom = prev.distance
      ? Math.min(3, Math.max(1, transform.zoom * next.distance / prev.distance))
      : transform.zoom;
    // Mantener el punto entre los dedos al acercar o alejar la foto.
    const change = 1 - zoom / transform.zoom;
    const x = (prev.x - box.left) * scale - rect.x - rect.w / 2 - transform.offsetX;
    const y = (prev.y - box.top) * scale - rect.y - rect.h / 2 - transform.offsetY;
    onTransformChange({
      ...transform, zoom,
      offsetX: transform.offsetX + (next.x - prev.x) * scale + x * change,
      offsetY: transform.offsetY + (next.y - prev.y) * scale + y * change,
    });
  }

  function handlePointerUp(e) {
    activePointers.delete(e.pointerId);
  }

  function handleWheel(e) {
    if (!interactive || !userImage) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    const nextZoom = Math.min(3, Math.max(1, transform.zoom + delta));
    onTransformChange?.({ ...transform, zoom: nextZoom });
  }
</script>

<div class="stage-outer">
  <div
    class="canvas-box"
    role="application"
    aria-label="Área interactiva de encuadre de foto"
    class:is-square={aspectRatio === 'square'}
    class:is-draggable={interactive && Boolean(userImage)}
    onpointerdown={handlePointerDown}
    onpointermove={handlePointerMove}
    onpointerup={handlePointerUp}
    onpointercancel={handlePointerUp}
    onwheel={handleWheel}
  >
    <canvas
      bind:this={canvasEl}
      width="1080"
      height={aspectRatio === 'square' ? 1080 : 1350}
      aria-label={userImage ? 'Vista previa de tu foto navideña' : 'Ejemplo de marco con un árbol de Navidad'}
    ></canvas>
  </div>
</div>

<style>
  .stage-outer {
    flex: 1;
    min-height: 125px;
    min-width: 0;
    display: grid;
    place-items: center;
    container-type: size;
  }

  .canvas-box {
    width: min(100cqw, 80cqh, 435px);
    aspect-ratio: 4 / 5;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 0 0 1px #efd38d77, 0 14px 32px #0005;
    user-select: none;
  }

  .canvas-box.is-square {
    width: min(100cqw, 100cqh, 435px);
    aspect-ratio: 1;
  }

  .is-draggable {
    cursor: grab;
    touch-action: none;
  }

  .is-draggable:active { cursor: grabbing; }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
