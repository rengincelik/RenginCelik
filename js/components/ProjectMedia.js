import { h, picture } from '../lib/dom.js';
import { EmbedFrame } from './EmbedFrame.js';

/** Media area for a project; null when media.type is 'none' (or missing). */
export function ProjectMedia(project) {
  const media = project.media ?? { type: 'none' };
  if (media.type === 'embed') {
    return EmbedFrame({
      title: project.title,
      src: media.src,
      poster: media.poster,
      fullUrl: media.fullUrl,
      sandbox: media.sandbox,
      width: media.width,
      height: media.height,
      minScale: media.minScale,
    });
  }
  if (media.type === 'image') {
    return h('figure', { class: 'media' }, picture(media.src, media.alt));
  }
  return null;
}
