<script>
  import { ASPECT_RATIOS, getPhotoRect, renderFrame } from '../lib/frames.js';
  import Icon from './Icon.svelte';

  let { fontsReady, frameId, logoImage, caption, aspectRatio, onCapture, onClose, onFallback } = $props();

  let dialog;
  let videoEl = $state(null);
  let overlayEl = $state(null);
  let facingMode = $state('environment');
  let status = $state('loading');
  const dims = $derived(ASPECT_RATIOS[aspectRatio]);
  const rect = $derived(getPhotoRect(frameId, dims.width, dims.height));

  $effect(() => {
    dialog.showModal();
    return () => dialog?.close();
  });

  $effect(() => {
    void fontsReady;
    if (overlayEl) renderFrame({ canvas: overlayEl, frameId, logoImage, caption, aspectRatio });
  });

  $effect(() => {
    const video = videoEl;
    if (!video) return;
    const facing = facingMode;
    let cancelled = false;
    let stream;

    function stop() {
      stream?.getTracks().forEach((track) => track.stop());
      if (video.srcObject === stream) video.srcObject = null;
    }

    async function start() {
      status = 'loading';
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1440 } },
          audio: false,
        });
        if (cancelled) return stop();
        video.srcObject = stream;
        await video.play();
        if (!cancelled) status = 'ready';
      } catch {
        stop();
        if (!cancelled) status = 'error';
      }
    }

    start();
    return () => {
      cancelled = true;
      stop();
    };
  });

  function capture() {
    if (status !== 'ready' || !videoEl.videoWidth) return;
    status = 'saving';
    const snap = document.createElement('canvas');
    snap.width = videoEl.videoWidth;
    snap.height = videoEl.videoHeight;
    snap.getContext('2d').drawImage(videoEl, 0, 0);
    snap.toBlob((blob) => {
      if (!dialog?.open) return;
      if (blob) onCapture(blob);
      else status = 'error';
    }, 'image/jpeg', 0.95);
  }
</script>

<dialog bind:this={dialog} aria-label="Cámara en vivo" oncancel={onClose}>
  <header>
    Cámara con marco
    <button aria-label="Cerrar cámara" onclick={onClose}><Icon name="close" /></button>
  </header>

  {#if status === 'error'}
    <p role="alert">No se pudo usar la cámara en vivo. Revisa los permisos o usa la cámara del celular.</p>
    <button class="fallback" onclick={onFallback}>Usar cámara del celular</button>
  {:else}
    <div class="viewport" style:aspect-ratio={dims.width / dims.height}>
      <video bind:this={videoEl} autoplay playsinline muted
        style:left={100 * rect.x / dims.width + '%'}
        style:top={100 * rect.y / dims.height + '%'}
        style:width={100 * rect.w / dims.width + '%'}
        style:height={100 * rect.h / dims.height + '%'}></video>
      <canvas bind:this={overlayEl}></canvas>
      {#if status === 'loading'}<span role="status">Abriendo cámara…</span>{/if}
    </div>

    <div class="controls">
      <button aria-label="Cambiar cámara" disabled={status !== 'ready'}
        onclick={() => (facingMode = facingMode === 'environment' ? 'user' : 'environment')}>
        <Icon name="flip" size={24} />
      </button>
      <button class="shutter" aria-label="Tomar foto" disabled={status !== 'ready'} onclick={capture}></button>
      <button onclick={onClose}>Cancelar</button>
    </div>
  {/if}
</dialog>

<style>
  dialog {
    width: min(94vw, 460px, max(280px, calc((100dvh - 165px) * 0.8)));
    max-height: calc(100dvh - 20px);
    background: var(--surface);
    color: var(--text-main);
    border: 1px solid var(--border-soft);
    border-radius: 20px;
    padding: 8px 12px 16px;
  }

  dialog::backdrop { background: #03100ef0; }
  header, .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 700;
  }

  button {
    display: grid;
    place-items: center;
    background: transparent;
    border: 0;
    color: inherit;
    font-weight: 700;
  }

  .viewport {
    position: relative;
    background: #000;
    border-radius: 12px;
    overflow: hidden;
    display: grid;
    place-items: center;
  }

  video, canvas { position: absolute; object-fit: cover; }
  canvas { inset: 0; width: 100%; height: 100%; }
  span { z-index: 1; }

  .fallback {
    width: 100%;
    background: var(--gold);
    color: #152d25;
    border-radius: 12px;
  }

  .controls {
    margin-top: 12px;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
  }

  .shutter {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: 4px solid #fff;
    background: #fff;
    box-shadow: inset 0 0 0 4px var(--surface);
  }

  @media (orientation: landscape) and (max-height: 520px) {
    dialog:has(.viewport) {
      width: min(94vw, 640px);
      display: grid;
      grid-template-columns: 1fr 180px;
      gap: 6px;
      padding: 6px;
    }

    .viewport { grid-area: 1 / 1 / 3; height: calc(100dvh - 48px); justify-self: center; }
    header { font-size: 0.87rem; }
    .controls { margin: 0; grid-template-columns: 1fr; justify-items: center; }
  }
</style>
