<script>
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';

  let { canvasEl, frameId, caption, fontsReady, logoImage, showToast, onBack, onReset } = $props();

  let file = $state(null);
  let canShare = $state(false);
  let sharing = $state(false);
  let exportFailed = $state(false);
  let retry = $state(0);
  let copyDialog = $state(null);

  const family = $derived(caption.trim());
  const message = $derived(`🎄✨ ¡Nuestra foto navideña${family ? ' de ' + family : ''} en Pradera del Hato! 🏡🎁\n#NavidadPraderaDelHato`);

  // Preparar el archivo al entrar a Enviar para compartir en el mismo gesto del usuario.
  $effect(() => {
    void fontsReady;
    void logoImage;
    void retry;
    const canvas = canvasEl;
    const name = `navidad-pradera-del-hato-${frameId}.jpg`;
    let cancelled = false;
    file = null;
    exportFailed = false;
    tick().then(() => {
      if (cancelled) return;
      canvas.toBlob((blob) => {
        if (cancelled) return;
        if (!blob) {
          exportFailed = true;
          return;
        }
        file = new File([blob], name, { type: 'image/jpeg' });
        canShare = Boolean(navigator.share && navigator.canShare?.({ files: [file] }));
      }, 'image/jpeg', 0.94);
    }).catch(() => {
      if (!cancelled) exportFailed = true;
    });
    return () => { cancelled = true; };
  });

  function downloadPhoto() {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    showToast('Busca la foto en Descargas. Si se abre, mantén pulsada la imagen para guardarla.');
  }

  async function sharePhoto() {
    sharing = true;
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (error.name !== 'AbortError') {
        canShare = false;
        showToast('No se pudo compartir la foto. Descárgala para adjuntarla.');
      }
    } finally {
      sharing = false;
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      showToast('Mensaje copiado');
    } catch {
      copyDialog.showModal();
    }
  }
</script>

{#if exportFailed}
  <p role="alert">No pudimos preparar la foto.</p>
  <button class="btn btn-gold" onclick={() => retry++}>Volver a intentar</button>
{:else if !file}
  <p role="status">Preparando la imagen…</p>
{:else}
  <p class="hint">{canShare
    ? 'Elige WhatsApp y luego el grupo de Pradera del Hato.'
    : 'Descarga la foto y adjúntala en el grupo de WhatsApp.'}</p>
  {#if canShare}
    <button class="btn btn-whatsapp" disabled={sharing} onclick={sharePhoto}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.8 14.08c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.14.1-1.84-.12-.42-.13-.97-.32-1.67-.62-2.94-1.27-4.86-4.24-5.01-4.44-.15-.2-1.2-1.6-1.2-3.05 0-1.45.76-2.16 1.03-2.46.27-.3.59-.37.78-.37h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.26 1.63 2.04 1.12 1 2.07 1.31 2.36 1.46.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.34.08.13.08.74-.16 1.42z" />
        </svg>
      Compartir por WhatsApp
    </button>
  {:else}
    <button class="btn btn-gold" onclick={downloadPhoto}><Icon name="download" /> Descargar foto</button>
  {/if}
  <div class="btn-row">
    {#if canShare}
      <button class="btn btn-ghost" onclick={downloadPhoto}><Icon name="download" /> Descargar</button>
    {:else}
      <a class="btn btn-ghost" href={'https://wa.me/?text=' + encodeURIComponent(message)}
        target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>
    {/if}
    <button class="btn btn-ghost" onclick={copyMessage}><Icon name="copy" /> Copiar texto</button>
  </div>
  <dialog bind:this={copyDialog} aria-label="Copiar texto">
    <p>Mantén pulsado el mensaje para copiarlo.</p>
    <textarea readonly rows="4" aria-label="Mensaje para copiar" onfocus={(e) => e.currentTarget.select()} value={message}></textarea>
    <button class="btn btn-gold" onclick={() => copyDialog.close()}>Cerrar</button>
  </dialog>
{/if}

<div class="micro-row">
  <button onclick={onBack}><Icon name="back" size={16} /> Cambiar marco</button>
  <button onclick={onReset}><Icon name="plus" size={16} /> Nueva foto</button>
</div>

<style>
  svg { width: 22px; fill: currentColor; }
  dialog {
    width: min(92vw, 380px);
    max-height: 95dvh;
    color: var(--text-main);
    background: var(--surface);
    border: 1px solid var(--border-soft);
    border-radius: 16px;
  }
  dialog::backdrop { background: #03100ecd; }
  dialog button { width: 100%; }
  textarea { width: 100%; margin: 10px 0; font: inherit; font-size: 16px; border-radius: 8px; padding: 6px; }
</style>
