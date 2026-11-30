/**
 * Background images (dithered by the shader behind the desktop).
 * Edit this file to change what the background shows; no other file needs to change.
 *
 * images   key -> { src }          Any PNG/JPG/SVG path. Transparent PNGs work best:
 *                                  light, high-contrast shapes on a transparent ground.
 *                                  The shader scales them down to at most 1100×440,
 *                                  so there is no point shipping larger files.
 * cycle    keys shown in turn      when nothing is hovered (default mode).
 * windows  window id -> image key  shown while that menu item / open window is hovered
 *                                  or keyboard-focused. A window id with no entry here
 *                                  just returns to the default cycle.
 *
 * Window ids: about, contact, project-<project.id>, job-<experience.id>
 * (the ids come from js/data/projects.js and js/data/experience.js).
 */

export const backgrounds = {
  intervalMs: 5000,

  // The character (me), the day timeline (about) and one image per project.
  images: {
    about: { src: 'assets/background/timeline.webp' },
    me: { src: 'assets/background/rengin.png' },
    'i-fall-suddenly': { src: 'assets/background/i-fall-suddenly.png' },
    pipeflow: { src: 'assets/background/pipeflow.png' },
    cfd: { src: 'assets/background/cfd.png' },
  	laptop: { src: 'assets/background/laptop.png' },
},

cycle: ['about', 'laptop', 'cfd', 'pipeflow', 'me', 'i-fall-suddenly'],

  windows: {
    about: 'about',
    contact: 'me',
    'project-i-fall-suddenly': 'i-fall-suddenly',
    'project-pipeflow': 'pipeflow',
    'project-navier-stokes-2d': 'cfd',
  },
};