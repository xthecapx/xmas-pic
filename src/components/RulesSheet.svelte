<script>
  let { open = false, countdownText = '', onClose } = $props();
</script>

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="backdrop" onclick={() => onClose?.()}>
    <div
      class="sheet"
      role="dialog"
      tabindex="-1"
      aria-modal="true"
      aria-label="Reglas del concurso navideño"
      onclick={(e) => e.stopPropagation()}
    >
      <div class="handle" aria-hidden="true"></div>
      <div class="sheet-head">
        <h2>Concurso Navideño · Pradera del Hato</h2>
        <button type="button" class="close-btn" aria-label="Cerrar" onclick={() => onClose?.()}>✕</button>
      </div>

      <div class="countdown-pill">
        <span class="dot" aria-hidden="true"></span>
        <span>{countdownText}</span>
      </div>

      <ol class="steps">
        <li><strong>1. Toma o elige tu foto:</strong> tu casa, el árbol, el pesebre o en familia.</li>
        <li><strong>2. Escoge un marco:</strong> 3 diseños de Pradera del Hato + firma opcional.</li>
        <li><strong>3. Envía al WhatsApp:</strong> descárgala y compártela en el grupo del conjunto.</li>
        <li><strong>4. Votaciones:</strong> recogemos los votos en WhatsApp al día siguiente.</li>
      </ol>

      <div class="dates-box">
        <div>
          <span class="label">📸 Cierre de fotos</span>
          <strong>24 de diciembre · Medianoche (11:59 p. m.)</strong>
        </div>
        <div>
          <span class="label">🗳️ Votaciones en WhatsApp</span>
          <strong>25 de diciembre · Hasta la medianoche</strong>
        </div>
        <div>
          <span class="label">🏆 Premio al ganador</span>
          <strong>Por definir entre las familias</strong>
        </div>
      </div>

      <p class="privacy">🔒 Tus fotos se procesan solo en tu celular y nunca se suben a servidores.</p>

      <button type="button" class="done-btn" onclick={() => onClose?.()}>¡Entendido!</button>
    </div>
  </div>
{/if}

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 55;
    background: rgba(3, 12, 14, 0.78);
    backdrop-filter: blur(6px);
    display: flex;
    align-items: flex-end;
    justify-content: center;
  }

  @media (min-width: 640px) {
    .backdrop {
      align-items: center;
      padding: 16px;
    }
  }

  .sheet {
    width: 100%;
    max-width: 460px;
    max-height: 88dvh;
    overflow-y: auto;
    background: #102a2f;
    border: 1px solid var(--border-soft);
    border-radius: 22px 22px 0 0;
    padding: 10px 18px calc(18px + env(safe-area-inset-bottom));
    box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.5);
  }

  @media (min-width: 640px) {
    .sheet {
      border-radius: 22px;
      padding: 18px 22px 20px;
    }
  }

  .handle {
    width: 40px;
    height: 4px;
    border-radius: 99px;
    background: rgba(255, 255, 255, 0.25);
    margin: 0 auto 10px;
  }

  .sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 10px;
  }

  h2 {
    margin: 0;
    font-size: 1.02rem;
    color: #fff6dc;
  }

  .close-btn {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 0;
    background: rgba(255, 255, 255, 0.12);
    color: #fff;
    cursor: pointer;
    flex-shrink: 0;
  }

  .countdown-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 12px;
    border-radius: 12px;
    background: rgba(192, 36, 46, 0.25);
    border: 1px solid rgba(236, 200, 108, 0.4);
    font-size: 0.82rem;
    font-weight: 600;
    color: #fff6dc;
    margin-bottom: 12px;
  }

  .dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #ffd166;
    flex-shrink: 0;
  }

  .steps {
    list-style: none;
    margin: 0 0 12px;
    padding: 0;
    display: grid;
    gap: 7px;
    font-size: 0.84rem;
    color: var(--text-muted);
    line-height: 1.38;
  }

  .steps strong {
    color: #fffdf7;
  }

  .dates-box {
    display: grid;
    gap: 8px;
    padding: 11px 13px;
    border-radius: 14px;
    background: rgba(8, 22, 25, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.1);
    margin-bottom: 11px;
  }

  .label {
    display: block;
    font-size: 0.72rem;
    font-weight: 700;
    text-transform: uppercase;
    color: var(--gold);
  }

  .dates-box strong {
    font-size: 0.85rem;
    color: #fffdf7;
  }

  .privacy {
    margin: 0 0 12px;
    font-size: 0.78rem;
    color: #c5dde2;
  }

  .done-btn {
    width: 100%;
    border: 0;
    border-radius: 13px;
    padding: 11px;
    background: linear-gradient(135deg, #f6dc8d 0%, var(--gold-dark) 100%);
    color: #1c1303;
    font-size: 0.92rem;
    font-weight: 800;
    cursor: pointer;
  }
</style>
