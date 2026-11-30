/**
 * Site colour theme: one background gray drives every colour on the page.
 *
 * Text is light on dark grays and dark on light grays. Muted text and the
 * accent are fitted to the background so they stay at or above MIN_CONTRAST
 * (WCAG AA is 4.5:1). Mid grays between GRAY_DARK_CEIL and GRAY_LIGHT_FLOOR
 * are avoided: neither text colour reaches AA there together with the accent.
 *
 * To change the background, change BG_GRAY (and --bg in css/tokens.css and the
 * theme-color meta in index.html, which only cover the first paint).
 *
 * computeTheme() is pure (no DOM), so it can be tested in Node.
 */

// ---- Tone model (gray levels are sRGB 0-255) ----------------------------
const BG_GRAY = 78; // #4e4e4e
const GRAY_LIGHT_FLOOR = 135; // darkest background that still gets dark text
const GRAY_DARK_CEIL = 88; // lightest background that still gets light text

const INK_DARK = [17, 17, 17];
const INK_LIGHT = [243, 243, 241];
const MIN_CONTRAST = 4.6; // WCAG AA is 4.5; small safety margin
const ACCENT_HUE = 14; // one accent: vermilion
const ACCENT_SAT = 0.9;

// ---- Colour maths -------------------------------------------------------
const toLinear = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

export const luminance = ([r, g, b]) =>
  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

const toHex = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');

function hslToRgb(hue, sat, light) {
  const k = (n) => (n + hue / 30) % 12;
  const a = sat * Math.min(light, 1 - light);
  const f = (n) => light - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}

/** Largest mix of fg toward bg (muted look) that still meets MIN_CONTRAST. */
function fitMuted(fg, bg) {
  for (let t = 0.4; t > 0; t -= 0.01) {
    const c = mix(fg, bg, t);
    if (contrast(c, bg) >= MIN_CONTRAST) return c;
  }
  return fg;
}

/** Accent: fixed hue, lightness walked away from the bg until AA is met. */
function fitAccent(bg, onLightBg) {
  const [from, to, step] = onLightBg ? [0.42, 0.1, -0.01] : [0.6, 0.92, 0.01];
  let rgb = hslToRgb(ACCENT_HUE, ACCENT_SAT, from);
  for (let l = from; onLightBg ? l >= to : l <= to; l += step) {
    rgb = hslToRgb(ACCENT_HUE, ACCENT_SAT, l);
    if (contrast(rgb, bg) >= MIN_CONTRAST) return rgb;
  }
  return rgb;
}

/** Background gray level (0-255) -> every colour token (hex strings) plus raw RGB. */
export function computeTheme(gray = BG_GRAY) {
  const bg = [gray, gray, gray];
  const onLight = gray > (GRAY_LIGHT_FLOOR + GRAY_DARK_CEIL) / 2;
  const fg = onLight ? INK_DARK : INK_LIGHT;
  const muted = fitMuted(fg, bg);
  const accent = fitAccent(bg, onLight);
  return {
    scheme: onLight ? 'light' : 'dark',
    rgb: { bg, fg, muted, accent },
    css: {
      '--bg': toHex(bg),
      '--fg': toHex(fg),
      '--muted': toHex(muted),
      '--line': toHex(mix(fg, bg, 0.84)),
      '--line-strong': toHex(mix(fg, bg, 0.55)),
      '--accent': toHex(accent),
    },
  };
}

// ---- DOM side -----------------------------------------------------------

/** Call once, before rendering, so the first paint already has the right colours. */
export function initTheme() {
  const { css, scheme } = computeTheme();
  const root = document.documentElement;
  for (const [name, val] of Object.entries(css)) root.style.setProperty(name, val);
  root.style.colorScheme = scheme;
  root.dataset.tone = scheme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', css['--bg']);
}
