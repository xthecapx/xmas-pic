import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { events, eventPath, resolvePage, site } from './src/events/index.js';
import { validateEvents, pageHtml, qrFile } from './src/events/build.js';

export default defineConfig(({ command, isPreview }) => {
  const base = command === 'build' || isPreview ? new URL(site).pathname : '/';
  return {
    base,
    plugins: [
      svelte(),
      {
        name: 'event-pages',
        enforce: 'post',
        buildStart() {
          validateEvents(events);
        },
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const match = req.url.match(/^\/e\/([\w-]+)\/qr\.(png|svg)$/);
            const event = match && events.find((e) => e.slug === match[1]);
            if (!event) return next();
            res.setHeader('Content-Type', match[2] === 'png' ? 'image/png' : 'image/svg+xml');
            res.end(await qrFile(event, match[2]));
          });
        },
        transformIndexHtml(html, ctx) {
          if (!ctx.server) return html;
          const url = new URL(ctx.originalUrl ?? ctx.path, site);
          return pageHtml(html, resolvePage(url.pathname.slice(1)), base);
        },
        async generateBundle(_, bundle) {
          const index = bundle['index.html'];
          const template = index.source;
          index.source = pageHtml(template, { home: true }, base);
          const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
          emit('404.html', pageHtml(template, {}, base));
          for (const event of events) {
            const path = eventPath(event);
            emit(path + 'index.html', pageHtml(template, { event }, base));
            for (const format of ['png', 'svg']) {
              emit(path + 'qr.' + format, await qrFile(event, format));
            }
          }
        },
      },
    ],
  };
});
