<script>
  import { asset, eventPath, eventUrl } from '../events/index.js';
  import Icon from './Icon.svelte';

  let { event } = $props();
  let dialog;
  let link;
  let status = $state('');
  const url = $derived(eventUrl(event));
  const qr = $derived(asset(eventPath(event) + 'qr'));

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      status = 'Enlace copiado';
    } catch {
      link.focus();
      link.select();
      status = 'Mantén pulsado el enlace para copiarlo.';
    }
  }
</script>

<button class="rules-btn" aria-label="Código QR" title="Código QR" onclick={() => { status = ''; dialog.showModal(); }}>
  <Icon name="qr" size={21} /> QR
</button>
<dialog bind:this={dialog} aria-label="Código QR del evento">
  <header>
    <strong>{event.title}</strong>
    <button aria-label="Cerrar" onclick={() => dialog.close()}><Icon name="close"/></button>
  </header>
  <p>Escanea el código para crear tu foto.</p>
  <img alt={'Código QR para ' + event.title} src={qr + '.svg'} />
  <textarea aria-label="Enlace del evento" bind:this={link} readonly rows="3" value={url}></textarea>
  <button class="btn btn-gold" onclick={copyLink}><Icon name="copy"/> Copiar enlace</button>
  <div role="status">{status}</div>
  <div class="btn-row">
    {#each ['png', 'svg'] as format}
      <a class="btn btn-ghost" href={qr + '.' + format} download={event.slug + '-qr.' + format}>
        <Icon name="download" /> {format.toUpperCase()}
      </a>
    {/each}
  </div>
</dialog>

<style>
  .rules-btn { padding: 0 9px; gap: 4px; }
  dialog { background: var(--surface); color: inherit; border: 1px solid var(--border-soft); padding: 18px;
    width: min(92vw, 390px); text-align: center; border-radius: 20px; max-height: 92dvh; }
  dialog::backdrop { background: #050b1bd9; }
  header { display: flex; align-items: center; justify-content: space-between; text-align: left; }
  header button { background: none; color: inherit; border: 0; }
  p { margin: .3rem 0 1rem; font-size: .9rem; }
  img { width: min(90%, 37dvh); border-radius: 10px; }
  textarea { font-family: inherit; text-align: center; resize: none; overflow-wrap: anywhere; width: 100%; font-size: 16px; padding: 9px; border: 1px solid var(--border-soft); background: #0002; color: inherit; border-radius: 8px; margin: 12px 0; }
  .btn-gold { width: 100%; }
  [role=status] { font-size: .8rem; margin: 10px 0; }
</style>
