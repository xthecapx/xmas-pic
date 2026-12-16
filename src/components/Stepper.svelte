<script>
  let { currentStep = 1, hasPhoto = false, onSelect } = $props();

  const steps = [
    { id: 1, label: 'Foto' },
    { id: 2, label: 'Marco' },
    { id: 3, label: 'Enviar' },
  ];
</script>

<nav class="stepper" aria-label="Pasos para crear tu foto">
  {#each steps as step, i}
    {@const isActive = currentStep === step.id}
    {@const isDone = (step.id === 1 && hasPhoto && !isActive) || (step.id === 2 && currentStep > 2)}
    <button
      type="button"
      class="step-pill"
      class:is-active={isActive}
      class:is-done={isDone}
      aria-current={isActive ? 'step' : undefined}
      onclick={() => onSelect(step.id)}
    >
      <span class="step-num">{isDone ? '✓' : step.id}</span>
      <span class="step-label">{step.label}</span>
    </button>

    {#if i < steps.length - 1}
      <span class="step-line" class:is-filled={currentStep > step.id} aria-hidden="true"></span>
    {/if}
  {/each}
</nav>

<style>
  .stepper {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 6px 14px 8px;
    flex-shrink: 0;
  }

  .step-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-muted);
    padding: 5px 11px 5px 6px;
    border-radius: 999px;
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.18s ease;
  }

  .step-num {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 0.72rem;
    font-weight: 800;
    background: rgba(255, 255, 255, 0.12);
    color: var(--text-main);
  }

  .step-pill.is-active {
    background: rgba(236, 200, 108, 0.18);
    border-color: var(--border-active);
    color: #fffaf0;
  }

  .step-pill.is-active .step-num {
    background: var(--gold);
    color: #1c1303;
  }

  .step-pill.is-done {
    border-color: rgba(120, 163, 68, 0.55);
    color: #e4f2d8;
  }

  .step-pill.is-done .step-num {
    background: #6da344;
    color: #0b1f09;
  }

  .step-line {
    width: 18px;
    height: 2px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.15);
    transition: background 0.2s ease;
  }

  .step-line.is-filled {
    background: rgba(236, 200, 108, 0.7);
  }
</style>
