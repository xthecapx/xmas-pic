<script>
  import { asset, events, eventPath, twitter, github } from './events/index.js';
  import Icon from './components/Icon.svelte';
  import { drawGarland } from './lib/festive.js';

  let { missing } = $props();

  function decorate(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.scale(5, 5);
    drawGarland(ctx);
  }
</script>

<div class="home">
  <header>
    <a class="identity" href={asset('')}>
      <img src={asset('images/camera.svg')} alt="" width="48" height="44" />
      <span>Xmas Pic<small>Creado por Thecap</small></span>
    </a>
    <nav aria-label="Enlaces de Thecap">
      <a href={twitter} target="_blank" rel="noreferrer">@thecap_anonimo <Icon name="external" size={17}/></a>
      <a href={github} target="_blank" rel="noreferrer">GitHub <Icon name="external" size={17}/></a>
    </nav>
  </header>
  <main>
    <div class="intro">
      {#if missing}
        <h1>Evento no encontrado</h1>
        <p>Revisa el enlace o elige uno de estos eventos.</p>
      {:else}
        <h1>Tu foto, <em>tu marco.</em></h1>
        <p>Elige un evento, toma o sube una foto y compártela con su marco.</p>
      {/if}
    </div>
    <ul aria-label="Eventos disponibles">
      {#each events as event (event.slug)}
        <li>
          <a class="card" href={asset(eventPath(event))} style:background={event.color}>
            <div class="cover" class:nativa={event.theme === 'nativa'} class:sid={event.theme === 'sid'}>
              <img class="photo" src={asset(event.cover)} alt="" />
              {#if event.theme === 'academy'}
                <canvas width="1080" height="270" aria-hidden="true" use:decorate></canvas>
              {/if}
              <img class="badge" class:compact={event.theme !== 'pradera'} src={asset(event.icon)} alt="" />
            </div>
            <div class="details">
              <div>
                <h2>{event.title}</h2>
                <p>{event.frames.length} {event.frames.length === 1 ? 'marco' : 'marcos'} · {event.description}</p>
              </div>
              <span class="arrow"><Icon name="next" size={24} /></span>
            </div>
          </a>
        </li>
      {/each}
    </ul>
  </main>
  <footer>
    <strong>Una app de Thecap</strong>
    <a href={twitter} target="_blank" rel="noreferrer">Sigue a @thecap_anonimo en Twitter</a>
    <a href={github} target="_blank" rel="noreferrer">Mejora la app en GitHub</a>
  </footer>
</div>

<style>
  :global(html[data-theme="home"]), :global(html[data-theme="home"] body) {
    background: #fcf9f1;
    color: #212220;
    --gold: #bb361f;
  }
  .home {
    width: min(1100px, 90%);
    min-height: 100dvh;
    margin: auto;
    display: flex;
    flex-direction: column;
    padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
  }
  a { color: inherit; text-decoration: none; }
  nav, header, footer, .identity, nav a, .details {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  header { padding: 24px 0; border-bottom: 1px solid #e0dcd1; }
  nav { gap: 26px; }
  nav a, footer a { font-weight: 700; min-height: 44px; gap: 5px; }
  nav a:hover, footer a:hover { color: #ba3018; text-decoration: underline; }
  .identity { gap: 10px; font: 900 29px/1 Montserrat, sans-serif; letter-spacing: -1.4px; }
  small { display: block; font: 600 14px/1.4 "Plus Jakarta Sans", sans-serif; color: #5e5a52; letter-spacing: 0; margin-top: 4px; }
  main { margin: auto 0; padding: clamp(30px, 6vh, 84px) 0; }
  .intro { text-align: center; margin-bottom: clamp(30px, 5vh, 60px); }
  h1 { font: 900 clamp(38px, 6vw, 78px)/1.14 Montserrat, sans-serif; letter-spacing: -.055em; }
  em { font: bold italic 1.08em Georgia, serif; color: #ce381e; position: relative; }
  em::before, em::after { position: absolute; content: '✦'; font: 400 .32em/1 Georgia, serif; top: .1em; right: -1.06em; }
  em::after { font-size: .16em; top: 2em; right: -3.2em; }
  .intro p { color: #605b51; margin: 16px auto 0; font-size: clamp(1rem, 1.65vw, 1.3rem); font-weight: 500; line-height: 1.55; text-wrap: balance; }
  ul { padding: 0; margin: 0; list-style: none; display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: clamp(18px, 3vw, 38px); }
  .card { display: block; border-radius: 20px; color: white; box-shadow: 0 5px 0 #e7e2d7; overflow: hidden; height: 100%; }
  .cover { position: relative; aspect-ratio: 2; overflow: hidden; }
  .photo { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 15%; }
  .cover:has(canvas) .photo { object-position: 50% 20%; }
  .nativa .photo { object-position: center; }
  .sid .photo { object-position: 50% 42%; }
  canvas { position: absolute; top: 0; left: 0; width: 100%; pointer-events: none; }
  .badge { position: absolute; width: 11%; aspect-ratio: 1; object-fit: contain; background: white; padding: 1%; bottom: 6%; left: 3%; border-radius: 50%; }
  .compact { padding: 0; }
  .details { padding: clamp(14px, 2vw, 26px); gap: 8px; }
  h2 { margin: 0; font-size: clamp(17px, 2.02vw, 25px); font-weight: 800; letter-spacing: -.035em; text-wrap: balance; }
  .details p { margin: 8px 0 0; font-size: clamp(13px, 1.48vw, 17px); color: #eef1ed; }
  .arrow { display: grid; place-items: center; flex: none; width: clamp(34px, 4.2vw, 50px); aspect-ratio: 1; background: #fcf9f1; color: #212220; border-radius: 50%; }
  @media (prefers-reduced-motion: no-preference) {
    .photo, .arrow { transition: transform .25s; }
    .card:hover .photo { transform: scale(1.04); }
    .card:hover .arrow { transform: translateX(4px); }
  }
  footer { padding: 18px 0 24px; border-top: 1px solid #e0dcd1; font-size: clamp(.8rem,1.5vw,1rem); }
  footer a { display: flex; align-items: center; text-decoration: underline; text-underline-offset: 3px; }
  footer a:first-of-type { color: #b73520; }
  @media(min-width: 1000px) {
    main { padding: 30px 0; }
    .intro { margin-bottom: 28px; }
    ul { gap: 22px; }
    .cover { aspect-ratio: 2.55; }
    .details { padding: 14px 18px; }
    .details p { font-size: clamp(13px, 1.15vw, 14px); }
    h2 { font-size: clamp(16px, 1.6vw, 19px); }
    .arrow { width: 34px; }
  }
  @media(min-width: 741px) and (max-width: 999px) {
    li:last-child:nth-child(odd) { grid-column: 1 / -1; justify-self: center; width: 48.5%; }
  }
  @media(max-width: 740px) {
    .home { max-width: 500px; }
    header { padding: 14px 0; }
    nav a { font-size: clamp(11px, 3.25vw, 15px); gap: 1px; }
    nav a:last-child { display: none; }
    .identity { font-size: 21px; gap: 6px; }
    small { font-size: 11px; }
    .identity img { width: 34px; height: auto; }
    main { padding: 26px 0; }
    h1 { font-size: min(8.9vw, 48px); }
    .intro { margin-bottom: 22px; }
    .intro p { font-size: .95rem; margin-top: 10px; }
    ul { grid-template-columns: 1fr; }
    .cover { aspect-ratio: 2.68; }
    .details { padding: 14px 16px; }
    .details p { margin-top: 5px; }
    h2 { font-size: clamp(15px,4.35vw,21px); }
    .card { border-radius: 15px; }
    footer { flex-direction: column; font-size: .875rem; padding: 18px 0 12px; }
  }
</style>
