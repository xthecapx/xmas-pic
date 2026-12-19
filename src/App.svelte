<script>
  import { onMount, untrack } from 'svelte';
  import { ASPECT_RATIOS, CURRENT_YEAR, frameById, fitPhoto, getPhotoRect } from './lib/frames.js';
  import Stepper from './components/Stepper.svelte';
  import PhotoCanvas from './components/PhotoCanvas.svelte';
  import FrameThumb from './components/FrameThumb.svelte';
  import CameraModal from './components/CameraModal.svelte';
  import RulesSheet from './components/RulesSheet.svelte';
  import Icon from './components/Icon.svelte';
  import SharePanel from './components/SharePanel.svelte';
  import { asset, twitter, github } from './events/index.js';
  import EventQr from './components/EventQr.svelte';

  let { event } = $props();
  const frames = $derived(event.frames.map(frameById));
  let currentStep = $state(1);
  let selected = $state(untrack(() => event.frames[0]));
  let aspectRatio = $state('portrait');
  let userImage = $state(null);
  let samples = $state({});
  let logoFailed = $state(false);
  const sampleFor = id => samples[event.samples?.[id] ?? event.cover];
  // Only the demonstration photos have preset focal points.
  const previewTransform = id => userImage ? transform : { offsetX: event.sampleOffsets?.[id] ?? 0 };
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

  let toastTimer = null;

  function showToast(msg) {
    toastText = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastText = '';
    }, 3400);
  }

  function loadLogo() {
    logoFailed = false;
    const img = new Image();
    img.onload = () => (logoImage = img);
    img.onerror = () => {
      logoFailed = true;
      showToast('No se pudo cargar el logo. Vuelve a intentarlo.');
    };
    img.src = asset(event.logo);
  }

  onMount(() => {
    loadLogo();
    for (const path of new Set(event.frames.map(id => event.samples?.[id] ?? event.cover))) {
      const img = new Image();
      img.onload = () => (samples[path] = img);
      img.src = asset(path);
    }

    const fonts = [
      '400 80px "Great Vibes"', '700 72px "Playfair Display"',
      '500 28px "Plus Jakarta Sans"', '600 28px "Plus Jakarta Sans"',
      '700 28px "Plus Jakarta Sans"', '800 28px "Plus Jakarta Sans"',
      '900 22px Montserrat', '900 22px "Barlow Condensed"', 'italic 900 22px "Barlow Condensed"',
    ];
    Promise.allSettled(fonts.map(font => document.fonts.load(font))).then(() => (fontsReady = true));
    return () => clearTimeout(toastTimer);
  });

  function openCamera() {
    if (logoFailed) loadLogo();
    liveCameraOpen = true;
  }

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
    transform = fitPhoto(userImage, getPhotoRect(selected, width, height), next).transform;
  }

  function changeRatio() {
    aspectRatio = aspectRatio === 'portrait' ? 'square' : 'portrait';
    if (userImage) adjust(transform);
  }

  function changeFrame(id) {
    selected = id;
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
    : userImage ? 'Ajusta tu foto' : event.prompt ?? 'Crea tu foto');
</script>

<main class="app-shell">
  <header class="topbar">
    <a href={asset('')} class="home-link" aria-label="Todos los eventos" title="Todos los eventos"><Icon name="back"/></a>
    <div class="brand">
      <img src={asset(event.icon)} alt="" width="34" height="44" />
      <div>
        <h1>{event.brand}</h1>
        <span>{event.subtitle} {CURRENT_YEAR}</span>
      </div>
    </div>
    {#if event.rules}
      <button class="rules-btn" aria-label="Reglas y fechas" onclick={() => (rulesOpen = true)}>
        <Icon name="calendar" size={17} /> Reglas
      </button>
    {/if}
    <EventQr {event} />
  </header>

  <Stepper {currentStep} hasPhoto={Boolean(userImage)} onSelect={goToStep} />
  <h2 aria-live="polite">{title}</h2>

  <PhotoCanvas
    bind:canvasEl
    frameId={selected}
    {userImage}
    sampleImage={sampleFor(selected)}
    {logoImage}
    transform={previewTransform(selected)}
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
          <button onclick={openCamera}>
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
      <div class="frames-grid" style:--count={Math.min(frames.length, 4)} role="group" aria-label="Elige un marco">
        {#each frames as frame (frame.id)}
          <FrameThumb {frame} selected={selected === frame.id} {logoImage} userImage={userImage ?? sampleFor(frame.id)}
            transform={previewTransform(frame.id)} {caption} {aspectRatio} {fontsReady} onSelect={changeFrame} />
        {/each}
      </div>

      <div class="caption-wrap">
        <input id="familyCaption" name="familyCaption" type="text" maxlength="34" bind:value={caption}
          placeholder={event.signature} autocomplete="off" enterkeyhint="done"
          onkeydown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
          aria-label={event.signature} />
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
    {:else if logoFailed}
      <p role="alert">No se pudo cargar el logo del evento.</p>
      <button class="btn btn-gold" onclick={loadLogo}>Volver a intentar</button>
    {:else if !fontsReady || !logoImage}
      <p role="status">Preparando el marco…</p>
    {:else}
      <SharePanel {event} {canvasEl} frameId={selected} {caption} {showToast}
        onBack={() => goToStep(2)} onReset={startOver} />
    {/if}
  </section>
  <footer class="event-credit">
    <span>Foto procesada en tu dispositivo.</span>
    <a href={twitter} target="_blank" rel="noreferrer">Por Thecap</a>
    <a href={github} target="_blank" rel="noreferrer">GitHub</a>
  </footer>
</main>

{#if liveCameraOpen}
  <CameraModal {fontsReady} frameId={selected} {logoImage} {caption} {aspectRatio}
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

{#if event.rules && rulesOpen}
  <RulesSheet rules={event.rules} onClose={() => (rulesOpen = false)} />
{/if}

{#if toastText}
  <div class="toast" role="status">{toastText}</div>
{/if}
