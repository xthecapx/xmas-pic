<script>
  import { onMount } from 'svelte';
  import { CURRENT_YEAR, FRAMES } from './lib/frames.js';
  import Stepper from './components/Stepper.svelte';
  import PhotoCanvas from './components/PhotoCanvas.svelte';
  import FrameThumb from './components/FrameThumb.svelte';
  import CameraModal from './components/CameraModal.svelte';
  import RulesSheet from './components/RulesSheet.svelte';

  let currentStep = $state(1);
  let frameId = $state('clasica');
  let aspectRatio = $state('portrait');
  let userImage = $state(null);
  let logoImage = $state(null);
  let caption = $state('');
  let transform = $state({ zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 });

  let canvasEl = $state(null);
  let cameraInputEl = $state(null);
  let galleryInputEl = $state(null);

  let liveCameraOpen = $state(false);
  let rulesOpen = $state(false);
  let fontsReady = $state(false);
  let toastText = $state('');
  let countdownText = $state('Envía hasta el 24 dic medianoche');

  let toastTimer = null;

  function showToast(msg) {
    toastText = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastText = '';
    }, 3400);
  }

  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();
    const submitDeadline = new Date(year, 11, 24, 23, 59, 59);
    const voteDeadline = new Date(year, 11, 25, 23, 59, 59);

    if (now <= submitDeadline) {
      const diff = submitDeadline - now;
      const days = Math.floor(diff / 86_400_000);
      const hours = Math.floor((diff % 86_400_000) / 3_600_000);
      const mins = Math.floor((diff % 3_600_000) / 60_000);
      if (days > 0) {
        countdownText = `Cierre fotos 24 dic · Faltan ${days} d y ${hours} h`;
      } else if (hours > 0) {
        countdownText = `¡Último día! Faltan ${hours} h y ${mins} min`;
      } else {
        countdownText = `¡Últimos ${Math.max(1, mins)} min para enviar tu foto!`;
      }
    } else if (now <= voteDeadline) {
      countdownText = '🗳️ ¡Hoy 25 dic votaciones en WhatsApp hasta medianoche!';
    } else {
      countdownText = `🎄 ¡Feliz Navidad ${year}, Pradera del Hato!`;
    }
  }

  onMount(() => {
    updateCountdown();
    const timer = setInterval(updateCountdown, 60_000);

    const img = new Image();
    img.onload = () => {
      logoImage = img;
    };
    img.src = './images/pradera-del-hato-logo.png';

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        fontsReady = true;
      });
    }

    return () => clearInterval(timer);
  });

  function loadPhotoFromBlob(blob) {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      userImage = img;
      transform = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };
      showToast('¡Foto lista! Ajústala o pasa a elegir tu marco.');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('No pudimos abrir esa foto. Intenta con otra.');
    };
    img.src = url;
  }

  function handleFileChange(e) {
    const file = e.currentTarget.files?.[0];
    if (!file) return;
    loadPhotoFromBlob(file);
    e.currentTarget.value = '';
  }

  function goToStep(step) {
    if (step === 3 && !userImage) {
      showToast('Primero toma o elige tu foto en el paso 1 📸');
      currentStep = 1;
      return;
    }
    currentStep = step;
  }

  function rotatePhoto() {
    transform = { ...transform, rotation: (transform.rotation + 90) % 360 };
  }

  function resetTransform() {
    transform = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };
  }

  function startOver() {
    userImage = null;
    transform = { zoom: 1, offsetX: 0, offsetY: 0, rotation: 0 };
    currentStep = 1;
  }

  function getWhatsAppCaption() {
    const family = caption.trim();
    const base = family
      ? `🎄✨ ¡Nuestra foto navideña de ${family} en Pradera del Hato! 🏡🎁`
      : `🎄✨ ¡Nuestra foto navideña de Pradera del Hato! 🏡🎁`;
    return `${base}\n#NavidadPraderaDelHato`;
  }

  function getFilename() {
    return `navidad-pradera-del-hato-${frameId}.jpg`;
  }

  function exportCanvasBlob() {
    return new Promise((resolve) => {
      if (!canvasEl) return resolve(null);
      canvasEl.toBlob((blob) => resolve(blob), 'image/jpeg', 0.94);
    });
  }

  async function downloadPhoto() {
    if (!userImage) {
      showToast('Primero toma o elige una foto 📸');
      currentStep = 1;
      return;
    }
    const blob = await exportCanvasBlob();
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = getFilename();
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('¡Foto descargada! Envíala al grupo de WhatsApp 🎄');
  }

  async function shareWhatsApp() {
    if (!userImage) {
      showToast('Primero toma o elige una foto 📸');
      currentStep = 1;
      return;
    }
    const blob = await exportCanvasBlob();
    if (!blob) return;

    const file = new File([blob], getFilename(), { type: 'image/jpeg' });
    const text = getWhatsAppCaption();

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file],
          title: 'Navidad en Pradera del Hato',
          text,
        });
        showToast('¡Elige el grupo de WhatsApp de Pradera del Hato! 🎄');
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    await downloadPhoto();
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    showToast('Foto descargada. Adjúntala en el grupo de WhatsApp 📲');
  }

  async function copyMessage() {
    const msg = getWhatsAppCaption();
    try {
      await navigator.clipboard.writeText(msg);
      showToast('Mensaje copiado 📋');
    } catch {
      showToast(msg);
    }
  }
</script>

<div class="app-shell">
  <!-- Barra superior ultracompacta -->
  <header class="topbar">
    <div class="brand">
      <img src="./images/pradera-del-hato-logo.png" alt="Pradera del Hato" class="brand-logo" />
      <div class="brand-text">
        <h1>Pradera del Hato</h1>
        <span>Navidad {CURRENT_YEAR}</span>
      </div>
    </div>

    <button type="button" class="rules-btn" onclick={() => (rulesOpen = true)}>
      <span class="rules-dot" aria-hidden="true"></span>
      <span>Reglas y fechas</span>
    </button>
  </header>

  <!-- Stepper compacto de 3 pasos -->
  <Stepper {currentStep} hasPhoto={Boolean(userImage)} onSelect={goToStep} />

  <!-- Vista previa central (se adapta automáticamente al alto disponible) -->
  <PhotoCanvas
    bind:canvasEl
    {frameId}
    {userImage}
    {logoImage}
    {transform}
    {caption}
    {aspectRatio}
    {fontsReady}
    interactive={currentStep !== 3}
    onTransformChange={(t) => (transform = t)}
  />

  <!-- Inputs ocultos para cámara nativa y galería -->
  <input
    bind:this={cameraInputEl}
    id="cameraFileInput"
    name="cameraFile"
    type="file"
    accept="image/*"
    capture="environment"
    hidden
    onchange={handleFileChange}
  />
  <input
    bind:this={galleryInputEl}
    id="galleryFileInput"
    name="galleryFile"
    type="file"
    accept="image/*"
    hidden
    onchange={handleFileChange}
  />

  <!-- Panel inferior contextual por paso (sin scroll) -->
  <section class="dock" aria-label="Controles del paso actual">
    {#if currentStep === 1}
      {#if !userImage}
        <div class="btn-row">
          <button type="button" class="btn btn-red" onclick={() => cameraInputEl?.click()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h3l2-2h6l2 2h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />
            </svg>
            <span>Tomar foto</span>
          </button>

          <button type="button" class="btn btn-teal" onclick={() => galleryInputEl?.click()}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5zm3 11 3.5-4.5 2.5 3 3.5-4.5L19 16H7zm2.5-7a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
            </svg>
            <span>Galería</span>
          </button>
        </div>

        <div class="micro-row">
          <button type="button" class="link-btn" onclick={() => (liveCameraOpen = true)}>
            🎥 Cámara en vivo
          </button>
          <span class="sep" aria-hidden="true">·</span>
          <button
            type="button"
            class="link-btn"
            onclick={() => (aspectRatio = aspectRatio === 'portrait' ? 'square' : 'portrait')}
          >
            📐 {aspectRatio === 'portrait' ? '4:5' : '1:1'}
          </button>
          <span class="sep" aria-hidden="true">·</span>
          <button type="button" class="link-btn" onclick={() => (currentStep = 2)}>
            Ver marcos →
          </button>
        </div>
      {:else}
        <div class="adjust-bar">
          <span class="zoom-label">Zoom</span>
          <input
            id="zoomSlider"
            name="zoom"
            type="range"
            min="1"
            max="3"
            step="0.02"
            value={transform.zoom}
            aria-label="Acercar foto"
            oninput={(e) => (transform = { ...transform, zoom: parseFloat(e.currentTarget.value) })}
          />
          <button
            type="button"
            class="icon-chip ratio-chip"
            title="Cambiar formato 4:5 o 1:1"
            onclick={() => (aspectRatio = aspectRatio === 'portrait' ? 'square' : 'portrait')}
          >
            {aspectRatio === 'portrait' ? '4:5' : '1:1'}
          </button>
          <button type="button" class="icon-chip" title="Girar 90°" aria-label="Girar 90 grados" onclick={rotatePhoto}>↻</button>
          <button type="button" class="icon-chip" title="Centrar" aria-label="Centrar foto" onclick={resetTransform}>⌖</button>
          <button type="button" class="icon-chip" title="Cambiar foto" aria-label="Cambiar foto" onclick={() => galleryInputEl?.click()}>📷</button>
        </div>

        <div class="nav-row">
          <button type="button" class="btn btn-ghost" onclick={() => cameraInputEl?.click()}>
            Repetir
          </button>
          <button type="button" class="btn btn-gold" onclick={() => (currentStep = 2)}>
            Siguiente: Marco →
          </button>
        </div>
      {/if}
    {:else if currentStep === 2}
      <div class="frames-grid" role="radiogroup" aria-label="Elige un marco navideño">
        {#each FRAMES as frame (frame.id)}
          <FrameThumb
            {frame}
            selected={frameId === frame.id}
            {logoImage}
            {userImage}
            {transform}
            {fontsReady}
            onSelect={(id) => (frameId = id)}
          />
        {/each}
      </div>

      <div class="caption-wrap">
        <input
          id="familyCaption"
          name="familyCaption"
          type="text"
          maxlength="34"
          bind:value={caption}
          placeholder="Firma opcional · Ej: Familia Márquez · Casa 14"
          autocomplete="off"
          aria-label="Nombre de familia o casa opcional"
        />
        <span class="counter">{caption.length}/34</span>
      </div>

      <div class="nav-row">
        <button type="button" class="btn btn-ghost" onclick={() => (currentStep = 1)}>
          ← Foto
        </button>
        <button type="button" class="btn btn-gold" onclick={() => goToStep(3)}>
          {userImage ? 'Siguiente: Enviar →' : 'Tomar foto primero'}
        </button>
      </div>
    {:else}
      <p class="deadline-strip">
        📅 Envía hasta el <strong>24 dic medianoche</strong> · Votación en WhatsApp el <strong>25 dic</strong>
      </p>

      <button type="button" class="btn btn-whatsapp btn-full" onclick={shareWhatsApp}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.08c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.14.1-1.84-.12-.42-.13-.97-.32-1.67-.62-2.94-1.27-4.86-4.24-5.01-4.44-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.26 1.63 2.04 1.12 1 2.07 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.08.13.08.74-.16 1.42z" />
        </svg>
        <span>Compartir por WhatsApp</span>
      </button>

      <div class="nav-row share-secondary">
        <button type="button" class="btn btn-gold" onclick={downloadPhoto}>
          ⬇ Descargar
        </button>
        <button type="button" class="btn btn-ghost" onclick={copyMessage}>
          📋 Copiar texto
        </button>
      </div>

      <div class="micro-row">
        <button type="button" class="link-btn" onclick={() => (currentStep = 2)}>← Cambiar marco</button>
        <span class="sep" aria-hidden="true">·</span>
        <button type="button" class="link-btn" onclick={startOver}>🔄 Nueva foto</button>
      </div>
    {/if}
  </section>
</div>

<CameraModal
  open={liveCameraOpen}
  {frameId}
  {logoImage}
  {caption}
  onCapture={(blob) => {
    liveCameraOpen = false;
    loadPhotoFromBlob(blob);
  }}
  onClose={() => (liveCameraOpen = false)}
  onFallback={() => {
    showToast('Usando la cámara nativa del celular…');
    cameraInputEl?.click();
  }}
/>

<RulesSheet open={rulesOpen} {countdownText} onClose={() => (rulesOpen = false)} />

{#if toastText}
  <div class="toast" role="status" aria-live="polite">{toastText}</div>
{/if}

<style>
  .app-shell {
    height: 100dvh;
    width: 100%;
    max-width: 520px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  /* Barra superior compacta */
  .topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: calc(8px + env(safe-area-inset-top)) 14px 4px;
    flex-shrink: 0;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .brand-logo {
    height: 30px;
    width: auto;
    display: block;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));
    flex-shrink: 0;
  }

  .brand-text {
    display: flex;
    flex-direction: column;
    line-height: 1.08;
  }

  .brand-text h1 {
    margin: 0;
    font-family: "Playfair Display", Georgia, serif;
    font-size: 1.02rem;
    font-weight: 700;
    color: #fff6dc;
    white-space: nowrap;
  }

  .brand-text span {
    font-size: 0.7rem;
    font-weight: 600;
    color: var(--gold);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .rules-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid rgba(236, 200, 108, 0.36);
    background: rgba(255, 255, 255, 0.08);
    color: #fff5d6;
    padding: 6px 11px;
    border-radius: 999px;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    flex-shrink: 0;
  }

  .rules-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #ffd166;
    box-shadow: 0 0 8px #ffd166;
  }

  /* Dock inferior sin scroll */
  .dock {
    flex-shrink: 0;
    background: var(--surface);
    border-top: 1px solid var(--border-soft);
    border-radius: 20px 20px 0 0;
    padding: 12px 14px calc(12px + env(safe-area-inset-bottom));
    backdrop-filter: blur(14px);
    display: flex;
    flex-direction: column;
    gap: 9px;
    box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.35);
  }

  @media (min-width: 560px) {
    .app-shell {
      padding: 8px 0 12px;
    }

    .dock {
      border: 1px solid var(--border-soft);
      border-radius: 20px;
      margin: 0 12px;
    }
  }

  .btn-row,
  .nav-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .nav-row {
    grid-template-columns: 0.78fr 1.22fr;
  }

  .share-secondary {
    grid-template-columns: 1fr 1fr;
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    border: 0;
    border-radius: 13px;
    padding: 11px 12px;
    font-size: 0.88rem;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
    transition: transform 0.12s ease, filter 0.15s ease;
  }

  .btn:active {
    transform: scale(0.98);
  }

  .btn svg {
    width: 18px;
    height: 18px;
    fill: currentColor;
    flex-shrink: 0;
  }

  .btn-full {
    width: 100%;
    padding: 12px 14px;
    font-size: 0.94rem;
  }

  .btn-red {
    background: linear-gradient(135deg, var(--xmas-red) 0%, #d8323c 100%);
    color: #fff;
    box-shadow: 0 6px 18px rgba(192, 36, 46, 0.35);
  }

  .btn-teal {
    background: rgba(91, 141, 155, 0.28);
    border: 1px solid rgba(145, 200, 214, 0.45);
    color: #f3fbfe;
  }

  .btn-gold {
    background: linear-gradient(135deg, #f6dc8d 0%, var(--gold-dark) 100%);
    color: #1c1303;
  }

  .btn-whatsapp {
    background: linear-gradient(135deg, #25d366 0%, var(--whatsapp) 100%);
    color: #062813;
    box-shadow: 0 6px 18px rgba(32, 180, 90, 0.32);
  }

  .btn-ghost {
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.18);
    color: #edf5f7;
  }

  .micro-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }

  .link-btn {
    border: 0;
    background: transparent;
    color: #cde3e8;
    font-size: 0.78rem;
    font-weight: 600;
    padding: 3px 6px;
    cursor: pointer;
  }

  .sep {
    color: rgba(255, 255, 255, 0.28);
  }

  /* Barra de ajuste compacta (Paso 1 con foto) */
  .adjust-bar {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .zoom-label {
    font-size: 0.74rem;
    font-weight: 700;
    color: var(--text-muted);
  }

  .adjust-bar input[type='range'] {
    flex: 1;
    accent-color: var(--gold);
    margin: 0;
  }

  .icon-chip {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.08);
    color: #fff;
    font-size: 0.95rem;
    cursor: pointer;
    display: grid;
    place-items: center;
    flex-shrink: 0;
  }

  .ratio-chip {
    width: auto;
    padding: 0 8px;
    font-size: 0.72rem;
    font-weight: 800;
    color: var(--gold);
  }

  /* Galería 3 marcos + firma (Paso 2) */
  .frames-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }

  .caption-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }

  .caption-wrap input {
    width: 100%;
    padding: 8px 46px 8px 12px;
    border-radius: 11px;
    border: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(6, 18, 20, 0.75);
    color: #fff;
    font-size: 16px;
    outline: none;
  }

  .caption-wrap input:focus {
    border-color: var(--gold);
  }

  .caption-wrap input::placeholder {
    color: rgba(183, 204, 208, 0.62);
  }

  .counter {
    position: absolute;
    right: 10px;
    font-size: 0.7rem;
    color: var(--text-muted);
    pointer-events: none;
  }

  /* Paso 3 */
  .deadline-strip {
    margin: 0;
    text-align: center;
    font-size: 0.76rem;
    color: #e6d7b0;
  }

  .deadline-strip strong {
    color: #fff5d4;
  }

  /* Toast */
  .toast {
    position: fixed;
    left: 50%;
    top: calc(56px + env(safe-area-inset-top));
    transform: translateX(-50%);
    z-index: 70;
    max-width: calc(100vw - 28px);
    padding: 9px 15px;
    border-radius: 12px;
    background: rgba(13, 39, 34, 0.96);
    border: 1px solid var(--gold);
    color: #fffaf0;
    font-size: 0.8rem;
    font-weight: 600;
    text-align: center;
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.45);
  }
</style>
