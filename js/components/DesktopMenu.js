import { h } from '../lib/dom.js';

/**
 * Main menu: window openers and Projects / Experience submenus, laid out on a
 * fixed ellipse around the title (a plain row on mobile, see desktop.css).
 *
 * Positions are not hard-coded per item: with n items, item i sits at angle
 * -180° + (360° / n) * (i + 0.5), i.e. evenly spaced, clockwise from the upper
 * left. Adding or removing an item re-spaces the ring with no CSS change.
 * The order of `items` is the visual order and the tab order.
 *
 * Each item also gets data-v (up/down) and data-h (left/right) from its
 * angle, so its submenu opens outward, away from the title.
 */

/** Brief ring pulse as click feedback (also fires for keyboard activation). */
function pulse(el) {
  el.classList.remove('is-pulse');
  void el.offsetWidth; // restart the animation
  el.classList.add('is-pulse');
}

/** Angle (deg) and outward directions for item i of n. */
function slot(i, n) {
  const angle = -180 + (360 / n) * (i + 0.5);
  const rad = (angle * Math.PI) / 180;
  return {
    angle,
    v: Math.sin(rad) < 0 ? 'up' : 'down',
    h: Math.cos(rad) < 0 ? 'left' : 'right',
  };
}

export function DesktopMenu({ site, projects, experience, onOpen, onPreview = () => {} }) {
  let openGroup = null; // { button, list }

  const setGroup = (group) => {
    if (openGroup && openGroup !== group) {
      openGroup.button.setAttribute('aria-expanded', 'false');
      openGroup.list.hidden = true;
    }
    if (group) {
      group.button.setAttribute('aria-expanded', 'true');
      group.list.hidden = false;
    }
    openGroup = group;
  };

  const menuButton = (label, attrs = {}) => {
    const el = h('button', { class: 'menu-item', type: 'button', ...attrs }, label);
    el.addEventListener('animationend', (e) => {
      if (e.animationName === 'menu-pulse') el.classList.remove('is-pulse');
    });
    return el;
  };

  /** Hover (mouse/pen) or keyboard focus previews this window's background image. */
  const previewOnHover = (el, id) => {
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'touch') onPreview(id);
    });
    el.addEventListener('pointerleave', () => onPreview(null));
    el.addEventListener('focus', () => {
      if (el.matches(':focus-visible')) onPreview(id);
    });
    el.addEventListener('blur', () => onPreview(null));
    return el;
  };

  const windowItem = (label, spec) =>
    previewOnHover(
      menuButton(label, {
        onclick: (e) => {
          setGroup(null);
          pulse(e.currentTarget);
          onOpen(spec);
        },
      }),
      spec.id
    );

  const groupItem = (key, label, entries, { primary = false } = {}) => {
    const listId = `submenu-${key}`;
    const button = menuButton(label, {
      class: primary ? 'menu-item menu-item--primary' : 'menu-item',
      'aria-expanded': 'false',
      'aria-controls': listId,
    });
    const list = h(
      'ul',
      { class: 'submenu', id: listId, hidden: true, 'aria-label': label },
      entries.map((entry) =>
        h(
          'li',
          {},
          previewOnHover(
            h(
              'button',
              {
                class: 'submenu__item',
                type: 'button',
                onclick: () => {
                  setGroup(null);
                  // The submenu item is about to be hidden: make the parent
                  // button the window's opener, so closing it returns focus there.
                  button.focus({ preventScroll: true });
                  onOpen(entry);
                },
              },
              entry.title
            ),
            entry.id
          )
        )
      )
    );
    const group = { button, list };
    button.addEventListener('click', () => {
      pulse(button);
      setGroup(openGroup === group ? null : group);
    });
    return [button, list];
  };

  const projectEntries = projects.map((p) => ({
    id: `project-${p.id}`,
    title: p.title,
    type: 'project',
    data: p,
  }));
  const experienceEntries = experience.map((e) => ({
    id: `job-${e.id}`,
    title: e.company,
    type: 'experience',
    data: e,
  }));

  // Visual (clockwise from upper left) and tab order.
  const items = [
    [windowItem('About', { id: 'about', title: 'About', type: 'about', data: site.about })],
    groupItem('projects', 'Projects', projectEntries, { primary: true }),
    groupItem('experience', 'Experience', experienceEntries),
    [windowItem('Contact', { id: 'contact', title: 'Contact', type: 'contact', data: site.contact })],
  ];

  const nav = h(
    'nav',
    { class: 'menu', 'aria-label': 'Main menu' },
    h(
      'ul',
      { class: 'menu__list' },
      items.map((children, i) => {
        const s = slot(i, items.length);
        return h(
          'li',
          { class: 'menu__item', style: `--a:${s.angle}deg`, dataset: { v: s.v, h: s.h } },
          children
        );
      })
    )
  );

  nav.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !openGroup) return;
    const { button } = openGroup;
    setGroup(null);
    button.focus();
  });
  document.addEventListener('pointerdown', (e) => {
    if (openGroup && !nav.contains(e.target)) setGroup(null);
  });

  return nav;
}
