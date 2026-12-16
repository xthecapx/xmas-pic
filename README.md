# 🎄 Navidad en Pradera del Hato

**[Abrir la aplicación en el celular](https://xthecapx.github.io/xmas-pic/)**

Crea una tarjeta navideña con tu foto y compártela en el grupo de WhatsApp de Pradera del Hato. La aplicación procesa la foto en tu dispositivo, sin subirla a un servidor.

## Cómo crear tu tarjeta

1. **Foto.** Usa **Tomar foto**, **Galería** o **Cámara en vivo** para ver el marco mientras tomas la foto. Elige el formato vertical (4:5) o cuadrado (1:1). Arrastra la imagen, pellizca para acercarla o usa el control de zoom.
2. **Marco.** Escoge *Navidad Clásica*, *Noche en la Pradera* o *Postal Dorada*. Puedes añadir una firma de hasta 34 caracteres, por ejemplo, «Familia Márquez · Casa 14».
3. **Enviar.** Toca **Compartir por WhatsApp** y elige WhatsApp y el grupo del conjunto en el menú del celular. Si el navegador no permite compartir archivos, toca **Descargar foto**, abre WhatsApp y adjunta la imagen desde Descargas. El enlace **Abrir WhatsApp** solo prepara el mensaje.

La descarga es un JPEG de 1080 × 1350 píxeles en formato vertical o de 1080 × 1080 en formato cuadrado. Guarda la foto antes de cerrar o recargar la página.

## Concurso

- Recibimos fotos hasta el **24 de diciembre a las 11:59 p. m.**
- Votamos en el grupo de WhatsApp el **25 de diciembre hasta las 11:59 p. m.**
- Las familias de Pradera del Hato definirán el premio.

## Desarrollo local

El proyecto usa Svelte 5 y Vite. Para usar la misma versión de Node.js que el flujo de publicación, instala Node.js 22.

```bash
npm ci
npm run dev
```

Para probar el encuadre de los tres marcos y comprobar la compilación de producción, ejecuta los siguientes comandos.

```bash
node --test
npm run build
npm run preview
```

Para probar la cámara en vivo y el menú de compartir en un celular, usa HTTPS y concede permiso para la cámara. Una dirección HTTP de la red local puede limitar estas funciones.

## Publicación

En GitHub, selecciona **Settings → Pages → Source → GitHub Actions**. Cada envío a la rama `main` ejecuta [el flujo de publicación](.github/workflows/deploy-pages.yml), que compila el proyecto y publica `dist/` en [GitHub Pages](https://xthecapx.github.io/xmas-pic/).
