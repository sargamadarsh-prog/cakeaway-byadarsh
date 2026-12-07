# Cake-a-way – Cakes, Desserts & Coffee in Lucknow

Website for Cake-a-way bakery & café (Aliganj, Lucknow): menu with search, cart with WhatsApp ordering, custom cake request form, photo gallery with lightbox, and storefront slideshow.

## Tech stack
- HTML, CSS, TypeScript
- [Vite](https://vitejs.dev) for development and build
- Fonts: Playfair Display & Poppins (bundled via Fontsource)

## Project structure
```
index.html            Page markup
src/main.ts           Entry: loads fonts, styles and behaviour
src/site.css          All styles
src/site-behavior.ts  Interactivity (loader, cart, search, lightbox, slideshow…)
public/images/        All photos
public/favicon.ico
vercel.json           Vercel settings
```

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Deploy on Vercel
1. Push this folder to a GitHub repository.
2. On vercel.com → Add New → Project → import the repo.
3. Framework preset: Vite (auto-detected). Build: `npm run build`, Output: `dist`.
4. Click Deploy.
