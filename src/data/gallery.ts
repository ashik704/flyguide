import type { ImageMetadata } from 'astro';
import type { Region } from './destinations';

/**
 * Gallery photos and videos are picked up automatically:
 *   - photos: drop .jpg / .jpeg / .png / .webp files into src/assets/gallery/
 *   - videos: drop .mp4 / .webm files into src/assets/videos/
 * then rebuild. Add an entry below (keyed by file name) to set the caption.
 * Files without an entry get a caption made from the file name.
 */
interface MediaInfo {
  caption: string;
  alt: string;
  region: Region;
  destination?: string;
  /** Lower numbers show first */
  order?: number;
}

const info: Record<string, MediaInfo> = {
  'malaysia-sajeer-family.jpg': {
    caption: 'Malaysia: Sajeer and family',
    alt: 'Sajeer and family, happy customers, after their Malaysia trip with Fly Guide Travel and Tours',
    region: 'international',
    destination: 'malaysia',
    order: 1,
  },
  'egypt-giza-pyramids.jpg': {
    caption: 'Egypt: the Great Pyramid of Giza',
    alt: 'Friends taking a selfie in front of the Great Pyramid of Giza',
    region: 'international',
    destination: 'egypt',
    order: 2,
  },
  'north-india-agra-group-tour.jpg': {
    caption: 'Kerala to Delhi and Varanasi group tour, at the Taj Mahal gate',
    alt: 'A large Kerala tour group in orange caps at the great gate of the Taj Mahal, Agra',
    region: 'india',
    destination: 'delhi-agra-varanasi',
    order: 3,
  },
  'thailand-arrival.jpg': {
    caption: 'Thailand: landing day',
    alt: 'Three travellers with their luggage outside the airport in Thailand',
    region: 'international',
    destination: 'thailand',
    order: 4,
  },
  'jaipur-udaipur-group-trip.jpg': {
    caption: 'Jaipur and Udaipur group trip',
    alt: 'A group of young travellers posing in front of their tour van in Rajasthan',
    region: 'india',
    destination: 'jaipur-udaipur',
    order: 5,
  },
  'goa-beach-friends.jpg': {
    caption: 'Goa: friends on the beach',
    alt: 'Five friends standing together on a beach in Goa',
    region: 'india',
    destination: 'goa',
    order: 6,
  },
  'munnar-friends-trip.jpg': {
    caption: 'Munnar friends trip',
    alt: 'Six friends on a grassy hillside in Munnar',
    region: 'kerala',
    destination: 'munnar',
    order: 7,
  },
  'wayanad-friends-trip.jpg': {
    caption: 'Wayanad friends trip',
    alt: 'Nine friends giving a thumbs up by the river in Wayanad',
    region: 'kerala',
    destination: 'wayanad',
    order: 8,
  },
  'kumarakom-houseboat-group.jpg': {
    caption: 'Kumarakom houseboat: group lunch on board',
    alt: 'A large group having lunch at a long table on a houseboat in Kumarakom',
    region: 'kerala',
    destination: 'kumarakom',
    order: 9,
  },
  'kumarakom-houseboat-lunch.jpg': {
    caption: 'Kumarakom houseboat cruise',
    alt: 'Travellers eating a Kerala lunch on board a houseboat on Vembanad Lake',
    region: 'kerala',
    destination: 'kumarakom',
    order: 10,
  },
  // Videos: use these file names when you add them to src/assets/videos/
  'kumarakom-houseboat.mp4': {
    caption: 'Kumarakom houseboat',
    alt: 'Video of travellers on a Kumarakom houseboat',
    region: 'kerala',
    destination: 'kumarakom',
    order: 20,
  },
  'goa-scuba.mp4': {
    caption: 'Goa: scuba diving',
    alt: 'Video of a scuba dive in Goa',
    region: 'india',
    destination: 'goa',
    order: 21,
  },
  'maldives-trip.mp4': {
    caption: 'Maldives: a happy traveller',
    alt: 'Video message from a traveller on a beach in the Maldives',
    region: 'international',
    destination: 'maldives',
    order: 22,
  },
};

export interface GalleryPhoto extends MediaInfo {
  kind: 'photo';
  file: string;
  image: ImageMetadata;
}
export interface GalleryVideo extends MediaInfo {
  kind: 'video';
  file: string;
  src: string;
  type: string;
}
export type GalleryItem = GalleryPhoto | GalleryVideo;

const photoModules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/gallery/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);
const videoModules = import.meta.glob<string>('/src/assets/videos/*.{mp4,webm,MP4,WEBM}', {
  eager: true,
  query: '?url',
  import: 'default',
});

const fileName = (path: string) => path.split('/').pop() as string;

function fallbackInfo(file: string, kind: 'photo' | 'video'): MediaInfo {
  const words = file
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  const caption = words.charAt(0).toUpperCase() + words.slice(1);
  const lower = words.toLowerCase();
  const region: Region = /kerala|munnar|wayanad|kumarakom|alleppey|alappuzha|vagamon|thekkady|athirappilly|kochi/.test(lower)
    ? 'kerala'
    : /malaysia|thailand|egypt|maldives|dubai|uae|singapore|bali|indonesia|vietnam|europe|turkey|baku|azerbaijan|sri ?lanka|nepal|bhutan/.test(lower)
      ? 'international'
      : 'india';
  return {
    caption,
    alt: kind === 'video' ? `Video: ${caption}` : `${caption}, a trip by Fly Guide Travel and Tours`,
    region,
    order: 100,
  };
}

export const galleryPhotos: GalleryPhoto[] = Object.entries(photoModules)
  .map(([path, mod]) => {
    const file = fileName(path);
    return { kind: 'photo' as const, file, image: mod.default, ...(info[file] ?? fallbackInfo(file, 'photo')) };
  })
  .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.file.localeCompare(b.file));

export const galleryVideos: GalleryVideo[] = Object.entries(videoModules)
  .map(([path, src]) => {
    const file = fileName(path);
    const type = file.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4';
    return { kind: 'video' as const, file, src, type, ...(info[file] ?? fallbackInfo(file, 'video')) };
  })
  .sort((a, b) => (a.order ?? 100) - (b.order ?? 100) || a.file.localeCompare(b.file));

export const galleryItems: GalleryItem[] = [...galleryPhotos, ...galleryVideos];

export const photoByFile = (file?: string) => (file ? galleryPhotos.find((p) => p.file === file) : undefined);
