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
      disabled={step.id === 3 && !hasPhoto}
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
  .stepper, button {
    display: flex;
    align-items: center;
    gap: 7px;
  }

  .stepper { justify-content: space-between; }
  button {
    background: none;
    border: 0;
    color: var(--text-muted);
    font-size: 0.84rem;
    font-weight: 600;
    padding: 0 3px;
  }

  .step-num {
    width: 25px;
    height: 25px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-weight: 800;
    font-size: 0.78rem;
    border: 1px solid #accfc56e;
  }

  .is-active, .is-done { color: var(--gold); }
  .is-active .step-num {
    background: var(--gold);
    color: #172b22;
    box-shadow: 0 0 0 4px #edcd7a19;
  }

  .is-done .step-num { border-color: var(--gold); }
  .step-line { flex: 1; height: 1px; background: #c1e1d440; }
  .is-filled { background: var(--gold); }
</style>
