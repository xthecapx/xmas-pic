import { mount } from 'svelte';
import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/playfair-display/latin-700.css';
import '@fontsource/great-vibes/latin-400.css';
import '@fontsource/montserrat/latin-900.css';
import '@fontsource/barlow-condensed/latin-900.css';
import '@fontsource/barlow-condensed/latin-900-italic.css';
import './app.css';
import Home from './Home.svelte';
import App from './App.svelte';
import { resolvePage } from './events/index.js';

const base = import.meta.env.BASE_URL;
const { home, event } = resolvePage(location.pathname.slice(base.length));
document.documentElement.dataset.theme = event?.theme ?? 'home';

mount(event ? App : Home, {
  target: document.getElementById('app'),
  props: event ? { event } : { missing: !home },
});
