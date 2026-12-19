<script>
  import { tick } from 'svelte';
  import Icon from './Icon.svelte';

  let { canvasEl, frameId, caption, event, showToast, onBack, onReset } = $props();

  let file = $state(null);
  let canShare = $state(false);
  let sharing = $state(false);
  let exportFailed = $state(false);
  let retry = $state(0);
  let copyDialog = $state(null);

  const message = $derived(event.message(caption.trim()));

  // Preparar el archivo al entrar a Enviar para compartir en el mismo gesto del usuario.
  $effect(() => {
    void retry;
    const canvas = canvasEl;
    const name = `${event.filename ?? ''}${event.slug}-${frameId}.jpg`;
    let cancelled = false;
    file = null;
    canShare = false;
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
        try {
          canShare = Boolean(navigator.share && navigator.canShare?.({ files: [file] }));
        } catch {
          canShare = false;
        }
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
    ? event.whatsapp ?? 'Elige Instagram, Facebook u otra app disponible en tu dispositivo.'
    : event.whatsapp ? 'Descarga la foto y adjúntala en el grupo de WhatsApp.'
    : 'Descarga la foto y súbela a tu red social favorita.'}
    {#if event.instagram}
      Etiqueta a <a href={'https://www.instagram.com/' + event.instagram + '/'} target="_blank" rel="noreferrer">@{event.instagram}</a>.
    {/if}
  </p>
  {#if canShare}
    <button class="btn" class:btn-whatsapp={event.whatsapp} class:btn-gold={!event.whatsapp} disabled={sharing} onclick={sharePhoto}>
      <Icon name="share" />
      {event.whatsapp ? 'Compartir por WhatsApp u otra app' : 'Compartir foto'}
    </button>
  {:else}
    <button class="btn btn-gold" onclick={downloadPhoto}><Icon name="download" /> Descargar foto</button>
  {/if}
  <div class:btn-row={canShare || event.whatsapp}>
    {#if canShare}
      <button class="btn btn-ghost" onclick={downloadPhoto}><Icon name="download" /> Descargar</button>
    {:else if event.whatsapp}
      <a class="btn btn-ghost" href={'https://wa.me/?text=' + encodeURIComponent(message)}
        target="_blank" rel="noopener noreferrer">WhatsApp (solo texto)</a>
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
  .btn { width: 100%; }
  .hint a { color: var(--gold); text-underline-offset: 2px; }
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
