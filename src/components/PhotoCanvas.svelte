<script>
  import { renderFramedPhoto } from '../lib/frames.js';

  let {
    frameId = 'clasica',
    userImage = null,
    logoImage = null,
    transform = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 },
    caption = '',
    aspectRatio = 'portrait',
    fontsReady = false,
    interactive = true,
    canvasEl = $bindable(null),
    onTransformChange,
  } = $props();

  let hasInteracted = $state(false);
  const activePointers = new Map();
  let lastPinchDist = null;
  let dragStart = null;

  $effect(() => {
    void fontsReady;
    if (!canvasEl) return;
    renderFramedPhoto({
      canvas: canvasEl,
      frameId,
      userImage,
      logoImage,
      transform,
      caption,
      aspectRatio,
    });
  });

  // Reiniciar pista gestual al cargar una nueva foto
  $effect(() => {
    if (userImage) {
      hasInteracted = false;
    }
  });

  function getPinchDistance() {
    const pts = Array.from(activePointers.values());
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  }

  function handlePointerDown(e) {
    if (!interactive || !userImage || !canvasEl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    hasInteracted = true;

    if (activePointers.size === 1) {
      dragStart = {
        x: e.clientX,
        y: e.clientY,
        offsetX: transform.offsetX,
        offsetY: transform.offsetY,
      };
    } else if (activePointers.size === 2) {
      lastPinchDist = getPinchDistance();
    }
  }

  function handlePointerMove(e) {
    if (!interactive || !userImage || !canvasEl || !activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const rect = canvasEl.getBoundingClientRect();
    const scaleX = canvasEl.width / rect.width;
    const scaleY = canvasEl.height / rect.height;

    if (activePointers.size === 1 && dragStart) {
      const dx = (e.clientX - dragStart.x) * scaleX;
      const dy = (e.clientY - dragStart.y) * scaleY;
      onTransformChange?.({
        ...transform,
        offsetX: dragStart.offsetX + dx,
        offsetY: dragStart.offsetY + dy,
      });
    } else if (activePointers.size === 2) {
      const dist = getPinchDistance();
      if (lastPinchDist && dist > 0) {
        const nextZoom = Math.min(3, Math.max(1, transform.zoom * (dist / lastPinchDist)));
        onTransformChange?.({ ...transform, zoom: nextZoom });
      }
      lastPinchDist = dist;
    }
  }

  function handlePointerUp(e) {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (activePointers.size === 1) {
      const [remaining] = activePointers.values();
      dragStart = {
        x: remaining.x,
        y: remaining.y,
        offsetX: transform.offsetX,
        offsetY: transform.offsetY,
      };
    } else {
      dragStart = null;
    }
  }

  function handleWheel(e) {
    if (!interactive || !userImage) return;
    e.preventDefault();
    hasInteracted = true;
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
      width={aspectRatio === 'square' ? 1080 : 1080}
      height={aspectRatio === 'square' ? 1080 : 1350}
      aria-label="Vista previa de tu foto navideña de Pradera del Hato"
    ></canvas>

    {#if interactive && userImage && !hasInteracted}
      <div class="gesture-badge">Arrastra o pellizca para ajustar</div>
    {/if}
  </div>
</div>

<style>
  .stage-outer {
    flex: 1 1 auto;
    min-height: 0;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 4px 12px 8px;
  }

  .canvas-box {
    position: relative;
    height: min(100%, calc((min(100vw, 520px) - 24px) * 1.25));
    max-width: min(100%, 420px);
    aspect-ratio: 4 / 5;
    border-radius: 16px;
    overflow: hidden;
    background: transparent;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.48);
    touch-action: none;
    user-select: none;
  }

  .canvas-box.is-square {
    height: min(100%, calc(min(100vw, 520px) - 24px));
    aspect-ratio: 1 / 1;
  }

  .canvas-box.is-draggable {
    cursor: grab;
  }

  .canvas-box.is-draggable:active {
    cursor: grabbing;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }

  .gesture-badge {
    position: absolute;
    left: 50%;
    bottom: 12px;
    transform: translateX(-50%);
    padding: 5px 12px;
    border-radius: 999px;
    background: rgba(8, 22, 24, 0.84);
    border: 1px solid rgba(236, 200, 108, 0.45);
    color: #fff7df;
    font-size: 0.72rem;
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
  }
</style>
