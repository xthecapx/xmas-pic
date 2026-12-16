<script>
  import { renderFrameThumbnail } from '../lib/frames.js';

  let { frame, selected = false, logoImage = null, userImage = null, transform = null, fontsReady = false, onSelect } = $props();
  let thumbCanvas = $state(null);

  $effect(() => {
    void fontsReady;
    if (!thumbCanvas) return;
    renderFrameThumbnail(thumbCanvas, frame.id, logoImage, userImage, transform);
  });
</script>

<button
  type="button"
  class="thumb-card"
  class:is-selected={selected}
  role="radio"
  aria-checked={selected}
  onclick={() => onSelect(frame.id)}
>
  <canvas bind:this={thumbCanvas} width="240" height="300"></canvas>
  <span class="check" aria-hidden="true">✓</span>
  <span class="name">{frame.name}</span>
</button>

<style>
  .thumb-card {
    position: relative;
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
    max-height: 92px;
    aspect-ratio: 4 / 5;
    object-fit: contain;
    border-radius: 8px;
    display: block;
    background: #0b1c20;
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
</style>
