<div align="center">

# Rengin Çelik
### Junior Software Developer · C++ · JavaScript

[**Portfolio**](https://rengincelik.github.io/RenginCelik/) · [**Resume (PDF)**](assets/documents/Rengin_Celik_Resume.pdf) · [**Project posters (PDF)**](assets/documents/Rengin_Celik_Portfolio.pdf) · [**LinkedIn**](https://linkedin.com/in/rengincelik) · [**Email**](mailto:rengin.celik97@gmail.com)

</div>

This repository is my portfolio site. It is built as a small desktop: the menu sits around my name, and each project, job and page opens in its own window that you can drag, resize and close.

**About me:** I build complete software end to end, from a serverless web API to a real-time simulator and a C++ numerical solver. I came to software from engineering (B.Sc. Food Engineering, Istanbul Technical University). I'm looking for a junior backend, full-stack or tools-focused role.

Based in Istanbul and open to relocating anywhere in Europe. I hold Turkish and Bulgarian citizenship, so I have full EU work authorization.

---

## Projects on the site

| Project | What it is | Links |
|---|---|---|
| **I Fall Suddenly** | Bilingual (TR/EN) website with a custom i18n engine and a serverless API on Cloudflare Workers + D1 | [Repo](https://github.com/rengincelik/ifallsuddenly) · [Live](https://rengincelik.github.io/ifallsuddenly/) |
| **PipeFlow** | Real-time pipe-flow simulator in plain JavaScript; re-solves pressure and flow every 100 ms | [Repo](https://github.com/rengincelik/pipeFlow) · [Live](https://rengincelik.github.io/pipeFlow/) |
| **C++ Simulation Engine** *(in progress)* | 2D Navier-Stokes solver in C++17; runs natively (SDL2) and in the browser (WebAssembly); validated against Ghia et al. (1982) | [Repo](https://github.com/rengincelik/cfd-simulation) · [Live](https://rengincelik.github.io/cfd-simulation/) |
| **meshkit** *(in progress)* | C++20 library, CLI and browser viewer that checks STL/OBJ meshes and cuts cross-sections for the simulation engine | [Repo](https://github.com/rengincelik/meshkit) · [Live](https://rengincelik.github.io/meshkit/) |

Each project has a one-page poster in the [portfolio PDF](assets/documents/Rengin_Celik_Portfolio.pdf); its last page shows how meshkit, the simulation engine and PipeFlow work together.

---

## How this site is built

Plain HTML, CSS and JavaScript (ES modules). No framework, no build step, no dependencies.

- **Data-driven content.** Everything you read on the site lives in `js/data/` (`site.js`, `projects.js`, `experience.js`, `backgrounds.js`). To add a project, add an object to `projects.js`; the menu entry and its window are generated from it. No HTML, CSS or component code changes.
- **Window manager.** Windows can be dragged, resized (with the mouse or the arrow keys) and stacked. Esc closes the top window, and focus goes back to the button that opened it. On small screens windows open full screen.
- **WebGL background.** One fragment shader draws an animated contour field, dithers the background images and draws my name. The images change with the menu item you hover. Without WebGL the page falls back to plain HTML text, and with `prefers-reduced-motion` the animation stops.
- **Menu layout.** The menu items sit on an ellipse whose positions are computed from the number of items, and each submenu opens outward from its own button. On mobile the menu becomes a 2×2 grid.

```
index.html
css/          tokens (colours, type, spacing) · base · desktop · components
js/
  main.js     entry point
  data/       all site content
  components/ Desktop, DesktopMenu, WindowManager, Window, project/about/contact windows, Background
  lib/        dom helper (h), background shader
assets/       background images, project posters, PDFs
```

### Run locally

ES modules need a local server (opening `index.html` directly won't work):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```
