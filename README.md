# Xmas Pic

Aplicación de fotos con marcos creada por **Thecap**. [Sigue a @thecap_anonimo en Twitter](https://x.com/thecap_anonimo) o [contribuye en GitHub](https://github.com/xthecapx/xmas-pic).

La [portada](https://xthecapx.github.io/xmas-pic/) muestra los eventos disponibles. Para invitar a alguien a un evento específico, usa su enlace directo o abre **QR** en su encabezado. Puedes mostrar el código, copiar el enlace o descargar el PNG para pantallas y el SVG para imprimir.

| Evento | Marcos | Código QR |
| --- | --- | --- |
| [Navidad en Pradera del Hato](https://xthecapx.github.io/xmas-pic/e/pradera-del-hato/) | Navidad Clásica, Noche en la Pradera, Postal Dorada | [PNG](https://xthecapx.github.io/xmas-pic/e/pradera-del-hato/qr.png) · [SVG](https://xthecapx.github.io/xmas-pic/e/pradera-del-hato/qr.svg) |
| [Navidad en Colombia Academy](https://xthecapx.github.io/xmas-pic/e/colombia-academy/) | Tatami, Esquina, Impulso, Pulso | [PNG](https://xthecapx.github.io/xmas-pic/e/colombia-academy/qr.png) · [SVG](https://xthecapx.github.io/xmas-pic/e/colombia-academy/qr.svg) |
| [Navidad con Nativa](https://xthecapx.github.io/xmas-pic/e/nativa-chimichurri/) | Tradición, Picante, Ahumado, Origen | [PNG](https://xthecapx.github.io/xmas-pic/e/nativa-chimichurri/qr.png) · [SVG](https://xthecapx.github.io/xmas-pic/e/nativa-chimichurri/qr.svg) |

## Cómo crear y compartir tu foto

1. **Foto.** Usa **Tomar foto**, **Galería** o **Cámara en vivo**. Para ver el marco antes de tomar la foto, usa **Ver marcos**, selecciona uno y vuelve a **Foto**. Elige vertical (4:5) o cuadrado (1:1). Arrastra, pellizca, gira o ajusta el zoom.
2. **Marco.** Elige tu diseño y añade una firma opcional de hasta 34 caracteres.
3. **Enviar.** Comparte el JPEG desde el menú del dispositivo. Las apps disponibles dependen del navegador y del teléfono. Usa **Copiar texto** si quieres pegar el mensaje en tu publicación. Si tu red social no aparece, descarga la foto y adjúntala desde la app. El enlace de WhatsApp para texto solo prepara el mensaje.

El JPEG mide 1080 × 1350 o 1080 × 1080 píxeles. La aplicación procesa la foto en tu dispositivo. Guarda la imagen antes de cerrar, recargar o volver a la portada.

## Concurso de Pradera del Hato

- Recibimos fotos en el grupo de WhatsApp del conjunto hasta el **24 de diciembre a las 11:59 p. m.**
- Votamos en el grupo el **25 de diciembre hasta las 11:59 p. m.**
- Las familias de Pradera del Hato definirán el premio.

## Eventos sin concurso

Los emblemas y las fotos de muestra de los cuatro programas de Colombia Academy provienen de [la academia](https://www.colombiaacademy.com/).

Los [marcos de Nativa](src/lib/nativa.js) incluyen el logo y la cuenta de Instagram [@nativasaboresdeorigen](https://www.instagram.com/nativasaboresdeorigen/). Las fotos de muestra de [Tradición](https://www.instagram.com/nativasaboresdeorigen/reel/Dd7dveSTUBX/), [Ahumado](https://www.instagram.com/nativasaboresdeorigen/reel/DeK3HscpOFA/) y [Origen](https://www.instagram.com/nativasaboresdeorigen/reel/DgakOAcgtXh/) son portadas de sus reels. [Picante](https://www.instagram.com/nativasaboresdeorigen/p/DfTC8nbiTB6/?img_index=2) usa la segunda foto del carrusel de sabores. Al tomar o elegir una foto, esta reemplaza las muestras en todos los marcos.

El [logo](public/images/nativa/logo.png) y las referencias de los tres sabores provienen de [Nativa en Rappi](https://www.rappi.com.co/tiendas/900493655-nativasaboresdeorigen-mt-nc). La [portada navideña](public/images/nativa/navidad.webp) de la tarjeta del evento se generó con la herramienta integrada de imágenes de ChatGPT. El texto pequeño de las etiquetas es aproximado.

<details>
<summary>Instrucciones utilizadas para generar la portada de Nativa</summary>

Create a premium, photorealistic Christmas table photograph in landscape 3:2. Use references 1, 2, 3 as the exact product packaging for three Nativa chimichurri jars, one of each, side by side at center. Preserve their gold lids, twine, tall rectangular glass, herb textures, label illustrations and Spanish text NATIVA / SABORES DE ORIGEN / CHIMICHURRI TRADICIONAL (green), CHIMICHURRI PICANTE (red), CHIMICHURRI AHUMADO (black). Keep all jars inside the middle 58% width and middle 64% height to allow cropping. A beautifully lit festive evening Colombian family dinner table, rustic dark wood board, fresh parsley, small red chili peppers, warm candle at side, pine branches, red and gold Christmas baubles, golden bokeh of a decorated Christmas tree behind. Eye level, luminous amber highlights and deep forest green shadows, intimate and appetizing. No people, no extra text, no overlays, no watermark.

</details>

## Cómo agregar un evento

1. Guarda los recursos en una carpeta dentro de `public/images/`. Usa archivos locales para que el navegador pueda exportar el lienzo.
2. En [src/events/index.js](src/events/index.js), copia una entrada de `events`. El orden de la lista determina el orden de las tarjetas. Elige un `slug` único en minúsculas con números o guiones. Consérvalo después de imprimir el QR.
3. Ajusta el nombre, la descripción, el tema, el color, el ícono, el logo, la portada, la firma y el mensaje. El primer ID de `frames` es el marco inicial. Si omites `samples`, se usa la portada como ejemplo. Para crear arte nuevo, registra su geometría, fondo y decoración en [src/lib/frames.js](src/lib/frames.js). Los marcos de la academia están en [src/lib/academy.js](src/lib/academy.js).
4. Omite `rules` para un evento sin concurso. Para mostrar reglas, incluye `title` y `steps`. Los detalles y la función `countdown` son opcionales. El campo `whatsapp` activa las instrucciones para el grupo. Usa `instagram` con el nombre de usuario sin arroba para enlazar el perfil al compartir.
5. Compila y publica. El sitio genera `dist/e/<slug>/index.html`, `qr.png` y `qr.svg` en la misma carpeta. Los QR siempre usan la URL pública configurada en `site`, incluso durante el desarrollo. Confirma el destino en un teléfono después de publicar y antes de imprimir.

## Desarrollo y publicación

Usa Node.js 22 con Svelte 5 y Vite.

```bash
npm ci
npm run dev
```

Para comprobar la geometría, el sitio estático y el contenido de los códigos QR, ejecuta lo siguiente.

```bash
node --test
npm run build
node scripts/check-build.js
npm run preview
```

La vista previa usa la ruta `/xmas-pic/`. En un teléfono, usa HTTPS y concede permiso para probar la cámara en vivo. Comprueba la galería, la descarga y el menú de compartir en Safari de iOS y Chrome de Android.

En GitHub, selecciona **Settings → Pages → Source → GitHub Actions**. Cada envío a `main` ejecuta [el flujo de publicación](.github/workflows/deploy-pages.yml), verifica el proyecto y publica `dist/`. Para revertir una publicación se puede volver a ejecutar el flujo de la versión anterior.
