# Architecture

A desktop-style portfolio in vanilla JavaScript (ES modules) and plain CSS.
No framework, no build step, no dependencies.

- The menu sits on an ellipse around the name; each item opens a window.
- Windows can be dragged, resized and stacked on desktop; on mobile one window fills the screen.
- All content is data in `js/data/`; components only render it.
- The background is one WebGL fragment shader (contour field, dithered images, the title).

## 1. Load chain

```text
index.html
└── js/main.js
    ├── lib/theme.js          initTheme(): colour variables before the first paint
    ├── data/site.js
    ├── data/projects.js
    ├── data/experience.js
    └── components/Desktop.js
        ├── Background.js     ← data/backgrounds.js, lib/backgroundShader.js
        ├── Monogram.js
        ├── DesktopMenu.js
        └── WindowManager.js
            ├── Window.js
            └── windowContent.js
                ├── AboutWindow.js
                ├── ContactWindow.js     └── ContactList.js
                ├── ProjectWindow.js     ├── ProjectMedia.js └── EmbedFrame.js
                │                        └── SpecCard.js
                └── ExperienceWindow.js  └── Job.js

Shared helpers: lib/dom.js (h(), text(), link(), tag/link lists, picture())
```

## 2. Components

| File | Responsibility |
|---|---|
| `Desktop.js` | Builds the stage: background canvas, monogram, name + role line, menu, window layer. Pauses the background and makes the stage inert while a mobile full-screen window is open. |
| `Background.js` | WebGL canvas. Cycles the images in `backgrounds.cycle`, dissolves between them, and previews a window's image on hover/focus (`preview(id)`). Draws the `<h1>` text into the shader (`setTitle`). Falls back to the plain HTML title when WebGL is unavailable. |
| `Monogram.js` | The contour-line "RC" mark above the name. |
| `DesktopMenu.js` | The menu ring: About, Projects, Experience, Contact. Item *i* of *n* sits at angle `-180° + 360°/n · (i + 0.5)`, so adding an item re-spaces the ring with no CSS change. Projects / Experience submenus are generated from the data and open outward from their button. |
| `WindowManager.js` | All window state: open/close, no duplicate ids, focus and z-order, drag, resize (pointer and arrow keys), viewport clamping, cascading, Esc to close, focus return to the opener, single window on mobile. |
| `Window.js` | The window shell: title bar, close/back button, scrolling body, dialog semantics. Knows nothing about state or content. |
| `windowContent.js` | Maps a window `type` to its content component. |
| `AboutWindow.js` / `ContactWindow.js` / `ProjectWindow.js` / `ExperienceWindow.js` | Window contents. |
| `ContactList.js`, `Job.js`, `ProjectMedia.js`, `SpecCard.js`, `EmbedFrame.js` | Pieces used inside those windows. `EmbedFrame` runs a live demo in a sandboxed iframe behind a poster and scales it to the window. |

Window ids: `about`, `contact`, `project-<project.id>`, `job-<experience.id>`.

## 3. Data (`js/data/`)

| File | Contents |
|---|---|
| `site.js` | Name, role line, About paragraphs, contact links (email, GitHub, LinkedIn, CV and portfolio PDFs). |
| `projects.js` | One object per project (typedef at the top of the file). `id` must be a slug without spaces. |
| `experience.js` | One object per job. |
| `backgrounds.js` | `images` (key → src), `cycle` (keys shown in turn), `windows` (window id → image key for hover previews), `intervalMs`. |

Strings containing `[ADD: ...]` are rendered highlighted, so unfilled copy is easy to spot.

## 4. Styling

| File | Responsibility |
|---|---|
| `tokens.css` | Type scale, spacing, fonts; first-paint fallback colours. |
| `base.css` | Reset, base elements, skip link, `.visually-hidden`. |
| `desktop.css` | Stage, title, menu ring, submenus, windows, mobile layout. |
| `components.css` | Window content: tags, badges, links, notes, spec cards, embeds, contact rows, jobs. |

**Colours.** `lib/theme.js` computes every colour from one background gray (`BG_GRAY`, currently `#4e4e4e`) and writes `--bg`, `--fg`, `--muted`, `--line`, `--line-strong`, `--accent` to `:root`. Muted text and the accent are fitted to stay at WCAG AA contrast or above. To change the background, change `BG_GRAY` and keep `--bg` in `tokens.css` and the `theme-color` meta in `index.html` in sync.

## 5. Responsive behaviour

| | Desktop | Mobile (≤ 720px) |
|---|---|---|
| Menu | Ellipse around the name | 2 × 2 grid under the name; submenus open below the grid |
| Windows | Several at once; drag, resize, stack | One at a time, full screen; close becomes Back |
| Background | Animated | Paused while a window is open |

`prefers-reduced-motion` stops the shader animation and the image dissolves.

## 6. Common changes

- **Add a project:** add an object to `projects.js`. To give it a hover image, add the image to `backgrounds.images` and map `project-<id>` in `backgrounds.windows`.
- **Add a job:** add an object to `experience.js`.
- **Change background images:** edit `backgrounds.js` only.
- **Add a menu item:** add it to the `items` array in `DesktopMenu.js` (the ring re-spaces itself).
- **Add a window type:** write a content component, register it in `windowContent.js`, add an opener in the menu, and (optionally) a size rule in `desktop.css`.

Keep content, window shell and window management separate: content changes should never need edits to `Window.js` or `WindowManager.js`.

## 7. Run locally

```bash
python3 -m http.server 8000   # ES modules need a server; then open http://localhost:8000
```
