<script>
  let { name, size = 20 } = $props();

  const paths = {
    external: "M6 18 18 6M7 6h11v11",
    qr: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m0 4h-4m-3-3v3m7-7v1",
    share: "M12 15V3m-5 5 5-5 5 5M4 12v9h16v-9",
    camera: 'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    gallery: 'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Z M3 17l5-5 4 4 4-5 5 5 M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
    video: 'M4 6h10q2 0 2 2v8q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z M16 10l6-4v12l-6-4',
    calendar: 'M7 3v4m10-4v4M3 10h18M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM8 15l3 3 5-5',
    frame: 'M3 3h18v18H3z M7 7h10v10H7z',
    ratio: 'M5 2h14v20H5z M9 6h6v12H9z',
    rotate: 'M20 5v6h-6m6-1a8.5 8.5 0 1 0 0 5',
    center: 'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    download: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
    copy: 'M8 8h13v13H8z M4 16H3V3h13v1',
    next: 'M4 12h16m-7-7 7 7-7 7',
    back: 'M20 12H4m7-7-7 7 7 7',
    flip: 'M3 8h18l-5-5 M21 16H3l5 5',
    close: 'M5 5l14 14M19 5 5 19',
    plus: 'M12 4v16M4 12h16',
    zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M7 10h6M10 7v6',
  };
</script>

<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none"
     stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
  <path d={paths[name]} />
</svg>
