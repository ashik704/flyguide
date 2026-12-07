// Founders' photos (background removed, eyes at the same place in a 640x800 frame), used by the
// home page welcome (WelcomeIntro.astro) and the About page. Originals came from the client.
import ajmal from '../assets/team/ajmal.png';
import siyad from '../assets/team/siyad.png';

/** Keyed by the founder's `name` in src/config/site.ts */
export const founderPhotos: Record<string, ImageMetadata> = {
  'Ajmal P.A.': ajmal,
  Siyad: siyad,
};
