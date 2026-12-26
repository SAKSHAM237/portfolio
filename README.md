<div align="center">

# Saksham Sharma — Portfolio

**Original dark-mode engineering portfolio built with Vue 3, Three.js, GSAP, Lenis, and Tailwind CSS v4.**

[![CI](https://github.com/SAKSHAM237/portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/SAKSHAM237/portfolio/actions/workflows/ci.yml)
![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-0.188-000000?logo=threedotjs&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3.15-88CE02?logo=greensock&logoColor=white)

[GitHub](https://github.com/SAKSHAM237) · [LinkedIn](https://www.linkedin.com/in/saksham237) · [Email](mailto:237saksham@gmail.com)

</div>

---

## Overview

Personal developer portfolio for **Saksham Sharma** — a second-year B.Tech CSE (Data Science) undergraduate at **ABES Engineering College, Ghaziabad** (`2025–2029`, `8.65` CGPA), focused on Python/FastAPI backends, React interfaces, C++ DSA fundamentals, and structured AI-assisted workflows.

---

## Key Design Decisions

- **Geometric / Neo-Grotesque Typography:** Built around **`Haribaico Script`** (all-caps hero name only), **`Space Grotesk`** (section and project headings with tight `-0.04em` tracking), **`MiSans VF`** with **`Roboto`** fallback (Xiaomi/Android neo-grotesque UI copy & tight-wrapped labels), and **`JetBrains Mono`** (metadata, coordinates, physics formulas, and live IST clock).
- **Time-Cycling Black-Blended Palette:** Starts in deep **olive green** blended with obsidian black (`#000000`), holds each hue for ~8s, and smoothly transitions over ~2s (one hue at a time, never simultaneously) across the 5-color sequence: **Olive Green → Muted Steel Blue → Warm Copper Bronze → Deep Wine Burgundy → Still Violet**, synchronized across CSS custom properties, WebGL shaders, and black-hole wisps.
- **Selective Black Hole Layering:** The ping-pong WebGL shader (`BlackLiquidWebGL.vue`) runs at `-z-1`, all non-interactive content (name, metrics, CGPA, descriptions, project details, tags, labels, SVGs) sits below the black hole canvas (`BlackHoleForeground.vue` at `z-[9000]`) and gets pulled/swallowed into the moving singularity, while **only interactive buttons and links** (`.ui-btn`, `a`, `button`, and the sticky header) sit strictly **above** at `z-[9500]` and are excluded from `useBlackHolePull.js` so they stay sharp and clickable even directly over the black hole.
- **Clear Scope & AI Workflow Coverage:** Dedicated capability and stack sections cover `Core Languages & Web`, `APIs, Data & Infra`, `AI Prompting & Workflow`, and `3rd-Sem Coursework` — with explicit role/scope attribution on collaborative projects.

---

## Project Structure

```text
src/
├── assets/main.css                 # Tailwind v4 theme tokens & UI button/panel styles
├── components/
│   ├── About.vue                   # Approach narrative & 4-card capability matrix
│   ├── BlackHoleForeground.vue     # Singularity canvas (z-[9000], above text, below buttons)
│   ├── BlackLiquidWebGL.vue        # Ping-pong Three.js GLSL background (-z-1)
│   ├── CustomFooter.vue            # Outro, copy-email & resume buttons, socials & IST clock
│   ├── CustomHeader.vue            # Sticky nav bar with scroll progress hairline
│   ├── Hero.vue                    # Asymmetric hero, physics emblem & metrics rail
│   ├── Projects.vue                # Project cards & verified credentials grid
│   └── Technos.vue                 # Stack, AI workflows & coursework
├── data/siteData.js                # Centralized portfolio content
├── utils/
│   ├── blackHoleState.js           # Velocity-driven singularity state (softens over UI)
│   ├── env.js                      # Device/motion helpers & IST clock formatter
│   ├── themeCycle.js               # 5-color black-blended ambient theme cycle
│   └── useBlackHolePull.js         # Subtle pull on non-interactive .bh-atom headings
├── App.vue                         # Root shell & Lenis/GSAP wiring
└── main.js                         # Vue entry point
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Bundle the production build into `dist/` |
| `npm run preview` | Preview the built app locally |

---

## Customization

- **Content & Links:** [`src/data/siteData.js`](src/data/siteData.js)
- **Fonts & Metadata:** [`index.html`](index.html)
- **Palette & Type Tokens:** [`src/assets/main.css`](src/assets/main.css)
