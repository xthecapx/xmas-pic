<script>
  import { getPhotoRect, renderFramedPhoto } from '../lib/frames.js';

  let { open = false, frameId = 'clasica', logoImage = null, caption = '', onCapture, onClose, onFallback } = $props();

  let videoEl = $state(null);
  let overlayEl = $state(null);
  let facingMode = $state('environment');
  let stream = null;

  function stopStream() {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
  }

  function drawOverlay() {
    if (!overlayEl) return;
    const off = document.createElement('canvas');
    renderFramedPhoto({
      canvas: off,
      frameId,
      userImage: null,
      logoImage,
      transform: null,
      caption,
      aspectRatio: 'portrait',
    });

    overlayEl.width = off.width;
    overlayEl.height = off.height;
    const ctx = overlayEl.getContext('2d');
    ctx.clearRect(0, 0, off.width, off.height);
    ctx.drawImage(off, 0, 0);

    ctx.globalCompositeOperation = 'destination-out';
    const rect = getPhotoRect(frameId, off.width, off.height);
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, rect.r);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }

  async function startCamera() {
    stopStream();
    if (!navigator.mediaDevices?.getUserMedia) {
      onClose?.();
      onFallback?.();
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1280 },
          height: { ideal: 1600 },
        },
        audio: false,
      });
      if (videoEl) {
        videoEl.srcObject = stream;
        await videoEl.play();
      }
      drawOverlay();
    } catch {
      stopStream();
      onClose?.();
      onFallback?.();
    }
  }

  $effect(() => {
    if (open) {
      startCamera();
    } else {
      stopStream();
    }
    return () => stopStream();
  });

  function flipCamera() {
    facingMode = facingMode === 'environment' ? 'user' : 'environment';
    startCamera();
  }

  function capture() {
    if (!videoEl || !videoEl.videoWidth) return;
    const snap = document.createElement('canvas');
    snap.width = videoEl.videoWidth;
    snap.height = videoEl.videoHeight;
    snap.getContext('2d').drawImage(videoEl, 0, 0);
    snap.toBlob(
      (blob) => {
        stopStream();
        if (blob) onCapture?.(blob);
      },
      'image/jpeg',
      0.95
    );
  }
</script>

{#if open}
  <div class="modal" role="dialog" aria-modal="true" aria-label="Cámara en vivo">
    <div class="modal-box">
      <div class="modal-head">
        <span>Cámara con marco</span>
        <button type="button" class="close-btn" aria-label="Cerrar cámara" onclick={() => onClose?.()}>✕</button>
      </div>

      <div class="viewport">
        <video bind:this={videoEl} autoplay playsinline muted></video>
        <canvas bind:this={overlayEl} class="overlay"></canvas>
      </div>

      <div class="controls">
        <button type="button" class="chip" onclick={flipCamera}>⇄ Voltear</button>
        <button type="button" class="shutter" aria-label="Tomar foto" onclick={capture}></button>
        <button type="button" class="chip" onclick={() => onClose?.()}>Cancelar</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal {
    position: fixed;
    inset: 0;
    z-index: 60;
    background: rgba(4, 12, 14, 0.94);
    backdrop-filter: blur(8px);
    display: grid;
    place-items: center;
    padding: 12px;
  }

  .modal-box {
    width: 100%;
    max-width: 420px;
    background: #10272c;
    border: 1px solid var(--border-soft);
    border-radius: 20px;
    padding: 12px;
  }

  .modal-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 0.92rem;
    font-weight: 700;
    color: #fff6dc;
  }

  .close-btn {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 0;
    background: rgba(255, 255, 255, 0.14);
    color: #fff;
    cursor: pointer;
  }

  .viewport {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 5;
    border-radius: 14px;
    overflow: hidden;
    background: #000;
  }

  video,
  .overlay {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .overlay {
    pointer-events: none;
  }

  .controls {
    margin-top: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .chip {
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
    padding: 8px 13px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 600;
    cursor: pointer;
  }

  .shutter {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: 4px solid #fff;
    background: radial-gradient(circle, #f6dc8d 0%, #c0242e 100%);
    cursor: pointer;
    box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.2);
  }
</style>
