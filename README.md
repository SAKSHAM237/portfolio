<div align="center">

# Saksham Sharma — Portfolio

**Interactive WebGL & motion portfolio built with Vue 3, Three.js, GSAP, Lenis, and Tailwind CSS v4.**

![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?logo=greensock&logoColor=white)

[GitHub](https://github.com/SAKSHAM237) · [LinkedIn](https://www.linkedin.com/in/saksham237) · [Kaggle](https://www.kaggle.com/saksham237) · [Email](mailto:saksham@saksham.software)

</div>

---

## Overview

Personal developer portfolio for **Saksham Sharma** — a B.Tech CSE (Data Science) undergraduate at **ABES Engineering College, Ghaziabad** (2025–2029, 8.65 CGPA), focused on Python/FastAPI backends, React interfaces, and C++ DSA fundamentals.

Instead of a static résumé page, the site pairs a dark editorial palette (`#060907` / `#eef2ee` / `#8ea896`) with a real-time ping-pong WebGL liquid background, a velocity-driven cursor black hole simulation that warps real DOM text, kinetic GSAP typography, and hidden interactive easter eggs.

---

## Features

- **Ping-Pong WebGL Liquid Background** (`BlackLiquidWebGL.vue`) — Three.js custom GLSL shader simulation using two render targets (`rtA` / `rtB`) driven by cursor velocity, scroll, hover target bounds (`.glsl-hover`), and up to 4 simultaneous shockwaves. Hold left click on empty canvas space (or use the mobile header switch) to toggle dark/light modes.
- **Velocity-Driven Black Hole Simulation** (`blackHoleState.js`, `useBlackHolePull.js`, `BlackHoleForeground.vue`) — Forms dynamically only while the pointer moves and smoothly collapses when idle. A foreground 2D canvas renders swirling particles and tendrils while leaf `.bh-atom` DOM elements are pulled, rotated, scaled, and darkened using individual CSS `translate`, `rotate`, `scale`, `filter`, and `opacity` properties without interfering with GSAP `transform`.
- **Kinetic Typography & Smooth Scroll** — GSAP `SplitText` reveals, `ScrambleTextPlugin` glitch transitions, `DrawSVGPlugin` arrow animations, and `Lenis` smooth scrolling synced to a live header scroll progress bar.
- **Custom Trailing Cursor** (`AnimatedCursor.vue`) — Fine-pointer desktop cursor (`8px` inner dot, `35px` outer ring, `1.7x` hover scale, trailing lerp) with automatic touch-device disablement.
- **Selected Work & Verified Signal** (`Projects.vue`) — Project ledger highlighting role/scope, stack, signal metrics, and external links, followed by a two-column credentials grid covering education, competitive programming, certifications, and R&D focus.
- **Interactive Micro-Interactions & Easter Eggs**
  - **Dossier replay & 3-stage surprise** (`Confidential.vue`, `GifEasterEgg.vue`) — Replays the manifesto scramble animation or reveals sequential hidden media that fire WebGL shockwaves.
  - **Expandable hero note** (`TextEasterEgg.vue`) — Toggleable hidden note inside the hero footer bar.
  - **Directional parallax instruments** (`Technos.vue`) — Cursor-tracking arrow and crosshair SVG widgets anchored to Ghaziabad coordinates (`28°38′00.0″ N 77°27′00.0″ E`).
  - **Live IST clock** — Blinking real-time `Asia/Kolkata` clock in both the hero and footer.
  - **Click-to-copy email** (`CustomFooter.vue`) — Copies `saksham@saksham.software` to the clipboard with an animated cursor-following confirmation tooltip and keyboard accessibility (`Enter` / `Space`).
- **Accessibility & Performance**
  - Honors `prefers-reduced-motion` for shockwaves, smooth wheel scrolling, and idle SVG loops (the cursor-driven black hole remains active on pointer movement).
  - Adapts gracefully to touch devices (disables custom cursor and hover-only timelines, caps WebGL pixel ratio at `1`, exposes a header mode switch button).
  - Preloads critical `.woff2` display and mono fonts in `index.html`.
  - Cleans up WebGL render targets, textures, listeners, `AbortController` signals, and GSAP contexts on unmount.

---

## Featured Projects

| Project | Year | Role | Stack | Highlight |
| --- | --- | --- | --- | --- |
| **Zenith** | 2026 | Solo · Full-Stack | React · Node · GraphQL · MongoDB | Hybrid telemetry cache & 60 FPS local ephemeris sky dome (ISS / NASA NeoWs) |
| **Trinetra** | 2026 | Collab · Backend & XAI | FastAPI · Modal · Next.js | Refactored & deployed FastAPI + Modal SwinV2 deepfake XAI engine |
| **Medical Report Simplifier** | 2026 | SIH 2026 · Team | Expo React · FastAPI · Postgres | Render API + Vercel frontend pairing |
| [**Salaah**](https://salaahcommunity.in) | 2026 | Tech Ops · Production | React · Sanity CMS · CSS | Production mentor platform (`243+` key-repo commits) |

---

## Tech Stack

- **Framework:** [Vue 3](https://vuejs.org/) (`<script setup>`)
- **Build Tool:** [Vite 8](https://vite.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite`
- **3D / Shaders:** [Three.js](https://threejs.org/)
- **Animation:** [GSAP 3](https://gsap.com/) (`SplitText`, `ScrollTrigger`, `ScrambleTextPlugin`, `DrawSVGPlugin`, `CustomEase`)
- **Smooth Scroll:** [Lenis](https://lenis.darkroom.engineering/)
- **Typography:** PP Editorial Old, PP Playground, Sometype Mono (self-hosted `.woff2`)

---

## Project Structure

```text
.
├── public/
│   ├── fonts/                      # Self-hosted .woff2 fonts
│   ├── media/                      # Confidential easter-egg media assets
│   ├── textures/                   # Noise textures sampled by WebGL shaders
│   ├── arrow.svg
│   ├── favicon.png
│   ├── logo.png
│   └── smile.png
├── src/
│   ├── assets/
│   │   └── main.css                # Tailwind v4 theme tokens, font-face rules, base styles
│   ├── components/
│   │   ├── About.vue               # Primary bio section
│   │   ├── AnimatedCursor.vue      # Trailing desktop cursor
│   │   ├── BlackHoleForeground.vue # 2D canvas particle/tendril overlay
│   │   ├── BlackLiquidWebGL.vue    # Ping-pong Three.js GLSL background & shockwaves
│   │   ├── Confidential.vue        # Manifesto scramble & replay section
│   │   ├── Cta.vue                 # Arrow-flip link component
│   │   ├── CtaAlt.vue              # 3D-flip bordered button component
│   │   ├── CustomFooter.vue        # Outro heading, live IST clock & copy-email widget
│   │   ├── CustomHeader.vue        # Scroll progress bar, mobile mode toggle & socials
│   │   ├── GifEasterEgg.vue        # 3-stage media popup with shockwave trigger
│   │   ├── Hero.vue                # Intro headline, scramble metadata & note toggle
│   │   ├── HoldIndicator.vue       # Standalone hold/click hint (currently unmounted)
│   │   ├── Loader.vue              # Bootloader overlay with binary scramble
│   │   ├── Projects.vue            # Selected work ledger & verified credentials grid
│   │   ├── RichTextAnim.vue        # Scroll-triggered rich text with inline pictograms
│   │   ├── Technos.vue             # Salaah note, stack list & cursor-tracking SVGs
│   │   └── TextEasterEgg.vue       # Expandable hidden message box
│   ├── data/
│   │   └── siteData.js             # Centralized content (bio, projects, credentials, links)
│   ├── utils/
│   │   ├── blackHoleState.js       # Per-frame cursor singularity physics state
│   │   ├── env.js                  # Device/motion detection, IST clock, GSAP helpers
│   │   └── useBlackHolePull.js     # DOM .bh-atom pull/swirl/darken loop
│   ├── App.vue                     # Root shell, Lenis/GSAP registration & section wiring
│   └── main.js                     # Vue entry point
├── AGENTS.md                       # Repository commit/push workflow rules
├── index.html                      # Metadata, font preloads & critical loader CSS
├── package.json
└── vite.config.js
```

---

## Getting Started

### Prerequisites

- **Node.js** `20.19+` or `22.12+`
- **npm** `10+`

### Installation & Local Development

```bash
git clone https://github.com/SAKSHAM237/portfolio.git
cd portfolio
npm install
npm run dev
```

The Vite dev server runs at **`http://127.0.0.1:5173`** (configured in `vite.config.js`).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Bundle the production build into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Customization

1. **Profile & copy:** Edit [`src/data/siteData.js`](src/data/siteData.js) to update socials, hero copy, bio, manifesto text, core stack, projects, credentials, and footer details.
2. **SEO & metadata:** Update page `<title>`, Open Graph tags, and favicon in [`index.html`](index.html).
3. **Palette & type scale:** Adjust CSS custom properties under `@theme` in [`src/assets/main.css`](src/assets/main.css).
4. **Timezone & glitch alphabet:** Modify `formatIndiaTime` and `GLITCH_CHARS` in [`src/utils/env.js`](src/utils/env.js).
5. **Static assets:** Replace images, textures, or media in `public/`.

---

## Deployment

This is a static Vite SPA — any static host works out of the box:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Platforms:** Vercel, Netlify, Cloudflare Pages, or GitHub Pages (set Vite `base` if hosting under a subpath).

---

## Repository Workflow

See [`AGENTS.md`](AGENTS.md) for automated repository conventions: completed task changes are verified with `npm run build`, committed with a descriptive message, and pushed to `origin` (`SAKSHAM237/portfolio`).

---

## Assets & Attribution

- Display fonts (`PP Editorial Old`, `PP Playground`) and mono font (`Sometype Mono`) are bundled under `public/fonts/` and remain subject to their respective foundry licenses.
- Media assets in `public/media/` are used solely for the interactive easter egg and remain the property of their respective creators.
- Custom cursor configuration in `AnimatedCursor.vue` mirrors the styling used in [`salaah-community/Salaah`](https://salaahcommunity.in).

---

## Contact

- **GitHub:** [@SAKSHAM237](https://github.com/SAKSHAM237)
- **LinkedIn:** [in/saksham237](https://www.linkedin.com/in/saksham237)
- **Kaggle:** [saksham237](https://www.kaggle.com/saksham237)
- **Email:** [saksham@saksham.software](mailto:saksham@saksham.software)
