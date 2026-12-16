<script>
  import { onMount } from 'svelte';
  import { ASPECT_RATIOS, CURRENT_YEAR, FRAMES, fitPhoto, getPhotoRect } from './lib/frames.js';
  import Stepper from './components/Stepper.svelte';
  import PhotoCanvas from './components/PhotoCanvas.svelte';
  import FrameThumb from './components/FrameThumb.svelte';
  import CameraModal from './components/CameraModal.svelte';
  import RulesSheet from './components/RulesSheet.svelte';
  import Icon from './components/Icon.svelte';
  import SharePanel from './components/SharePanel.svelte';

  let currentStep = $state(1);
  let frameId = $state('clasica');
  let aspectRatio = $state('portrait');
  let userImage = $state(null);
  let sampleImage = $state(null);
  let loading = $state(false);
  let changingPhoto = $state(false);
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
    const submitDeadline = new Date(year, 11, 24, 23, 59, 59, 999);
    const voteDeadline = new Date(year, 11, 25, 23, 59, 59, 999);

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

    const sample = new Image();
    sample.onload = () => (sampleImage = sample);
    sample.src = './images/navidad.webp';

    // La fuente de los marcos caligráficos solo se usa en el canvas.
    if (document.fonts) {
      Promise.allSettled([
        document.fonts.load('400 80px "Great Vibes"'),
        document.fonts.ready,
      ]).then(() => (fontsReady = true));
    }

    return () => {
      clearInterval(timer);
      clearTimeout(toastTimer);
    };
  });

  function loadPhotoFromBlob(blob) {
    toastText = '';
    loading = true;
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      loading = false;
      changingPhoto = false;
      currentStep = 1;
      userImage = img;
      resetTransform();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      loading = false;
      showToast('No pudimos abrir esa foto. Prueba con una imagen JPG o PNG.');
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
    if (loading || (step === 3 && !userImage)) return;
    changingPhoto = false;
    currentStep = step;
    toastText = '';
  }

  function adjust(next) {
    const { width, height } = ASPECT_RATIOS[aspectRatio];
    transform = fitPhoto(userImage, getPhotoRect(frameId, width, height), next).transform;
  }

  function changeRatio() {
    aspectRatio = aspectRatio === 'portrait' ? 'square' : 'portrait';
    if (userImage) adjust(transform);
  }

  function changeFrame(id) {
    frameId = id;
    if (userImage) adjust(transform);
  }

  function resetTransform(rotation = 0) {
    transform = { zoom: 1, offsetX: 0, offsetY: 0, rotation };
  }

  function startOver() {
    userImage = null;
    caption = '';
    resetTransform();
    goToStep(1);
  }

  const choosing = $derived(!userImage || changingPhoto);
  const title = $derived(currentStep === 3 ? 'Tu foto está lista'
    : currentStep === 2 ? 'Elige tu marco'
    : changingPhoto ? 'Cambia tu foto'
    : userImage ? 'Ajusta tu foto' : 'Crea tu foto navideña');
</script>

<main class="app-shell">
  <header class="topbar">
    <div class="brand">
      <img src="./images/pradera-del-hato-logo.png" alt="" width="34" height="44" />
      <div>
        <h1>Pradera del Hato</h1>
        <span>Navidad {CURRENT_YEAR}</span>
      </div>
    </div>
    <button class="rules-btn" onclick={() => (rulesOpen = true)}>
      <Icon name="calendar" size={17} /> Reglas y fechas
    </button>
  </header>

  <Stepper {currentStep} hasPhoto={Boolean(userImage)} onSelect={goToStep} />
  <h2 aria-live="polite">{title}</h2>

  <PhotoCanvas
    bind:canvasEl
    {frameId}
    {userImage}
    {sampleImage}
    {logoImage}
    {transform}
    {caption}
    {aspectRatio}
    {fontsReady}
    interactive={currentStep !== 3 && !changingPhoto}
    onTransformChange={adjust}
  />

  <input bind:this={cameraInputEl} id="cameraFileInput" type="file" accept="image/*"
    capture="environment" hidden onchange={handleFileChange} />
  <input bind:this={galleryInputEl} id="galleryFileInput" type="file" accept="image/*"
    hidden onchange={handleFileChange} />

  <section class="dock" aria-label="Controles del paso actual">
    {#if loading}
      <p role="status">Preparando tu foto…</p>
    {:else if currentStep === 1}
      {#if choosing}
        <div class="btn-row">
          <button class="btn btn-red" onclick={() => cameraInputEl.click()}>
            <Icon name="camera" size={22} /> Tomar foto
          </button>
          <button class="btn btn-ghost" onclick={() => galleryInputEl.click()}>
            <Icon name="gallery" size={22} /> Galería
          </button>
        </div>
        <div class="micro-row">
          <button onclick={() => (liveCameraOpen = true)}>
            <Icon name="video" size={18} /> Cámara en vivo
          </button>
          <button onclick={changeRatio} aria-label={ASPECT_RATIOS[aspectRatio].label + '. Cambiar formato'}>
            <Icon name="ratio" size={17} /> {aspectRatio === 'portrait' ? '4:5' : '1:1'}
          </button>
          {#if changingPhoto}
            <button onclick={() => (changingPhoto = false)}>Cancelar</button>
          {:else}
            <button onclick={() => goToStep(2)}><Icon name="frame" size={16} /> Ver marcos</button>
          {/if}
        </div>
      {:else}
        <p class="hint">Arrastra la foto o pellizca para ajustar el zoom.</p>
        <div class="adjust-bar">
          <Icon name="zoom" />
          <input id="zoomSlider" name="zoom" type="range" min="1" max="3" step="0.02"
            value={transform.zoom} aria-label="Acercar foto"
            oninput={(e) => adjust({ ...transform, zoom: e.currentTarget.valueAsNumber })} />
          <button onclick={changeRatio} aria-label={ASPECT_RATIOS[aspectRatio].label + '. Cambiar formato'}>
            {aspectRatio === 'portrait' ? '4:5' : '1:1'}
          </button>
          <button aria-label="Girar 90 grados" onclick={() => resetTransform((transform.rotation + 90) % 360)}>
            <Icon name="rotate" />
          </button>
          <button aria-label="Restablecer encuadre" onclick={() => resetTransform()}><Icon name="center" /></button>
        </div>
        <div class="nav-row">
          <button class="btn btn-ghost" onclick={() => (changingPhoto = true)}>Cambiar foto</button>
          <button class="btn btn-gold" onclick={() => goToStep(2)}>Elegir marco <Icon name="next" /></button>
        </div>
      {/if}
    {:else if currentStep === 2}
      <div class="frames-grid" role="group" aria-label="Elige un marco navideño">
        {#each FRAMES as frame (frame.id)}
          <FrameThumb {frame} selected={frameId === frame.id} {logoImage} userImage={userImage ?? sampleImage}
            {transform} {aspectRatio} {fontsReady} onSelect={changeFrame} />
        {/each}
      </div>

      <div class="caption-wrap">
        <input id="familyCaption" name="familyCaption" type="text" maxlength="34" bind:value={caption}
          placeholder="Firma opcional · Familia o casa" autocomplete="off" enterkeyhint="done"
          onkeydown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          aria-label="Nombre de familia o casa opcional" />
        <span class="counter">{caption.length}/34</span>
      </div>

      {#if userImage}
        <div class="nav-row">
          <button class="btn btn-ghost" onclick={() => goToStep(1)}><Icon name="back" /> Foto</button>
          <button class="btn btn-gold" onclick={() => goToStep(3)}>Enviar <Icon name="next" /></button>
        </div>
      {:else}
        <button class="btn btn-gold" onclick={() => goToStep(1)}><Icon name="camera" /> Añadir foto</button>
      {/if}
    {:else}
      <SharePanel {canvasEl} {frameId} {caption} {fontsReady} {logoImage} {showToast}
        onBack={() => goToStep(2)} onReset={startOver} />
    {/if}
  </section>
</main>

{#if liveCameraOpen}
  <CameraModal {frameId} {logoImage} {caption} {aspectRatio}
    onCapture={(blob) => {
      liveCameraOpen = false;
      loadPhotoFromBlob(blob);
    }}
    onClose={() => (liveCameraOpen = false)}
    onFallback={() => {
      liveCameraOpen = false;
      cameraInputEl.click();
    }}
  />
{/if}

<RulesSheet open={rulesOpen} {countdownText} onClose={() => (rulesOpen = false)} />

{#if toastText}
  <div class="toast" role="status">{toastText}</div>
{/if}
