import { h } from '../lib/dom.js';
import { Background } from './Background.js';
import { DesktopMenu } from './DesktopMenu.js';
import { WindowManager } from './WindowManager.js';
import { Monogram } from './Monogram.js';

/**
 * Fixed, non-scrolling landing screen: animated background, identity title +
 * floating menu, and a window layer on top. Data comes in from main.js.
 */
export function Desktop({ site, projects, experience }) {
  const background = Background();
  const stage = h('main', { class: 'desktop__stage', id: 'main', tabindex: -1 });

  const windows = WindowManager({
    // A full-screen mobile window covers the stage: keep it out of tab order
    // and stop drawing the background behind it.
    onChange: ({ fullscreen }) => {
      stage.inert = fullscreen;
      background.setPaused(fullscreen);
    },
  });

  // Hovering an open window shows that window's background image.
  windows.el.addEventListener('pointerover', (e) => {
    const win = e.target.closest('.window');
    if (win && e.pointerType !== 'touch') background.preview(win.dataset.windowId);
  });
  windows.el.addEventListener('pointerout', (e) => {
    if (e.target.closest('.window') && !e.relatedTarget?.closest?.('.window')) background.preview(null);
  });

  // The title stays a real <h1> (screen readers, selection, layout); the
  // background shader draws its visible, dithered version in the same spot.
  const title = h('h1', { class: 'desktop__title' }, site.name.toLocaleUpperCase('tr-TR'));

  // The menu items sit on an ellipse centred on the identity block (title +
  // role line). On mobile the ring falls back to a row below it (desktop.css).
  stage.append(
    Monogram(),
    h(
      'div',
      { class: 'orbit' },
      h(
        'div',
        { class: 'identity' },
        title,
        site.role ? h('p', { class: 'desktop__role' }, site.role) : null
      ),
      DesktopMenu({
        site,
        projects,
        experience,
        onOpen: windows.open,
        onPreview: background.preview,
      })
    )
  );

  background.setTitle(title);

  return h('div', { class: 'desktop' }, background.el, stage, windows.el);
}
