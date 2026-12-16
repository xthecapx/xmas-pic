# 🎄 Navidad en Pradera del Hato — Marco para Fotos

Aplicación web **Svelte 5 + Vite** (100% frontend, sin servidor) optimizada para celular con un **stepper de 3 pasos sin scroll**:

1. **Foto:** toma una foto con tu celular, elige de la galería o usa cámara en vivo con marco, y ajústala arrastrando/pellizcando.
2. **Marco:** elige entre **3 marcos navideños de Pradera del Hato** (*Navidad Clásica*, *Noche en la Pradera*, *Postal Dorada*) y agrega firma opcional (`Familia / Casa`).
3. **Enviar:** comparte directo por **WhatsApp** o descarga la imagen en alta resolución.

## 📅 Dinámica del concurso

- **Envío de fotos:** hasta el **24 de diciembre a medianoche (11:59 p. m.)**.
- **Votaciones por WhatsApp:** **25 de diciembre hasta la medianoche (11:59 p. m.)**.
- **Premio:** por definir entre las familias de Pradera del Hato.

## 🧪 Desarrollo local

```bash
npm install
npm run dev
```

Compilar para producción:

```bash
npm run build
npm run preview
```

## 🚀 Publicar en GitHub Pages

1. Sube el proyecto a GitHub en la rama `main`:
   ```bash
   git init -b main
   git add .
   git commit -m "feat: app Svelte de marcos navideños para Pradera del Hato"
   git remote add origin https://github.com/<tu-usuario>/<tu-repo>.git
   git push -u origin main
   ```
2. En GitHub, ve a **Settings → Pages** y en *Source* selecciona **GitHub Actions**.
3. El flujo `.github/workflows/deploy-pages.yml` compila `./dist` y publica automáticamente en cada push a `main`.
