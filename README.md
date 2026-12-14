# Kolam Homes website

A multi-page site for a Chennai home builder: React 18 + Vite, three.js (WebGL day/night hero,
shader photo layer, 3D floor stack, scroll-drawn kolam), GSAP + Lenis motion, and a small
Node/Express server that serves the prerendered pages and receives contact-form enquiries.

The `dist/` folder in this zip is already built, so you can deploy without building.

## Requirements

- Node.js 20 or newer (`node -v`)

## Run it on your computer

```bash
npm ci            # install dependencies (once)
npm run serve     # serve the built site and the enquiry API on http://localhost:8791
```

For development with live reload:

```bash
npm run dev       # http://localhost:5173 (the /api calls go to the server above, so run both)
npm test          # 25 tests: content, routes, pages, forms, server, kolam geometry
npm run build     # rebuild dist/ (client bundle, prerendered pages, sitemap, robots)
```

## Put it online

### Option A: Node host (recommended, the contact form works)

Render, Railway, Fly.io or any VPS:

| Setting | Value |
|---|---|
| Root directory | this folder |
| Build command | `npm ci && npm run build` |
| Start command | `npm run serve` |
| Port | taken from the `PORT` environment variable automatically |

Enquiries are appended to `server/data/enquiries.json`. On hosts with a temporary disk
(Render free tier, Railway without a volume) that file is lost on each redeploy: attach a
persistent disk/volume at `server/data`, or connect the endpoint in `server/app.js` to email or
a database before going live.

### Option B: Static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages)

Upload or point the host at the `dist/` folder (build command `npm run build`, output `dist`).
Every page is prerendered, and `dist/404.html` is used for unknown URLs. There is no server on
a static host, so the contact form cannot send: visitors see the "could not send, please call"
message. Use Option A if you need the form.

## Before it goes public, replace the placeholders

- `src/content/company.js`: phone `+91 44 0000 0000`, email `hello@kolamhomes.example`,
  office address, and `site` (the real domain, used for canonical links, share previews and the
  sitemap). Then run `npm run build` again.
- Project facts flagged during the build (see the project notes): Ambattur unit count,
  Besant Nagar unit count, some area names and the commercial project descriptions.
- **Content rights.** The project photographs, floor plans, films and the two brochures in
  `public/media/` were taken from an existing developer's website, and the Serene brochure still
  carries that developer's name. Publish them only with that developer's permission, or replace
  them with your own material, before putting this site on a public address.

## Where things are

```
src/pages/        Home, About, Contact, projects index, project page, 404
src/pages/home/   Home sections (hero, heritage, kolam, split, work in progress, handed over)
src/gl/           three.js: photo layer, floor stack, kolam path and shaders
src/hero/         Day/night WebGL hero
src/content/      company details, projects, page titles and descriptions, form validation
server/           Express app: prerendered pages, real 404s, POST /api/enquiry
scripts/          prerender.mjs (runs in npm run build), encode-media.sh (media pipeline)
public/media/     images (WebP), plans, films (MP4), brochures
```
