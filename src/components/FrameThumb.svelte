<script>
  import { renderFrame } from '../lib/frames.js';

  let { frame, caption, selected = false, logoImage = null, userImage = null, transform, aspectRatio, fontsReady = false, onSelect } = $props();
  let thumbCanvas = $state(null);

  $effect(() => {
    void fontsReady;
    if (!thumbCanvas) return;
    renderFrame({ canvas: thumbCanvas, frameId: frame.id, caption, logoImage, userImage, transform, aspectRatio, width: 216 });
  });
</script>

<button
  type="button"
  class="thumb-card"
  class:is-selected={selected}
  aria-pressed={selected}
  onclick={() => onSelect(frame.id)}
>
  <canvas bind:this={thumbCanvas} width="216" height="270"></canvas>
  <span class="check" aria-hidden="true">✓</span>
  <span class="name">{frame.name}</span>
</button>

<style>
  .thumb-card {
    position: relative;
    min-width: 0;
    justify-content: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 5px 5px 6px;
    border-radius: 13px;
    border: 2px solid rgba(255, 255, 255, 0.14);
    background: rgba(8, 22, 25, 0.72);
    color: var(--text-main);
    cursor: pointer;
    transition: border-color 0.15s ease, transform 0.14s ease, box-shadow 0.15s ease;
  }

  .thumb-card:active {
    transform: scale(0.97);
  }

  .thumb-card.is-selected {
    border-color: var(--border-active);
    background: rgba(236, 200, 108, 0.15);
    box-shadow: 0 0 0 2px rgba(236, 200, 108, 0.25);
  }

  canvas {
    width: 100%;
    height: clamp(52px, 10dvh, 96px);
    object-fit: contain;
    border-radius: 8px;
    display: block;
  }

  .name {
    margin-top: 5px;
    font-size: 0.72rem;
    font-weight: 700;
    line-height: 1.15;
    text-align: center;
    color: #fffdf7;
  }

  .check {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 19px;
    height: 19px;
    border-radius: 50%;
    background: var(--gold);
    color: #1c1303;
    font-size: 0.7rem;
    font-weight: 800;
    display: grid;
    place-items: center;
    opacity: 0;
    transform: scale(0.75);
    transition: opacity 0.14s ease, transform 0.14s ease;
  }

  .thumb-card.is-selected .check {
    opacity: 1;
    transform: scale(1);
  }
  @media (max-height: 630px) {
    canvas { height: 44px; }
    .check { top: 3px; right: 3px; }
  }

  @media (max-height: 470px) {
    canvas, .check { display: none; }
    .thumb-card { min-height: 46px; }
    .name { margin: 0; }
  }
</style>
