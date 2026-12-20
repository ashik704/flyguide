// All business details live here. Edit this file to change contact info site-wide.

export const business = {
  name: 'Fly Guide Travel and Tours',
  shortName: 'Fly Guide',
  tagline: 'Flight tickets and holiday packages from Thrissur, Kerala',
  email: 'flyguidetours@gmail.com',

  // Main number used for WhatsApp links (country code + number, digits only).
  whatsapp: '919656424084',

  phones: [
    { person: 'Ajmal', display: '+91 96564 24084', tel: '+919656424084' },
    { person: 'Siyad', display: '+91 96564 24089', tel: '+919656424089' },
  ],

  address: {
    floor: '1st Floor',
    building: 'Pancharathna Tower',
    landmark: 'opposite Sreedevi Hotel',
    street: 'Ambalanada',
    locality: 'Pazhayannur',
    district: 'Thrissur',
    region: 'Kerala',
    postalCode: '680587',
    country: 'IN',
    countryName: 'India',
  },

  founders: [
    {
      name: 'Ajmal P.A.',
      fullName: 'Ajmal Palliparambil Aliyar',
      role: 'Co-Founder & CEO',
      officePhone: { display: '+91 96564 24084', tel: '+919656424084' },
      personalPhone: { display: '+91 89432 67203', tel: '+918943267203' },
      personalEmail: 'ajmalpallilarambil1805@gmail.com',
    },
    {
      name: 'Siyad',
      fullName: 'Siyad',
      role: 'Co-Founder & Managing Director',
      officePhone: { display: '+91 96564 24089', tel: '+919656424089' },
      personalPhone: { display: '+91 80750 82407', tel: '+918075082407' },
      personalEmail: 'siyadc2k@gmail.com',
    },
  ],

  // Founders' personal numbers and emails stay off the public site unless this is true.
  showPersonalContacts: false,

  // Paste full URLs here. Empty links are hidden everywhere on the site.
  social: {
    instagram: 'https://www.instagram.com/flyguide_travels/',
    whatsappChannel: 'https://whatsapp.com/channel/0029VbBA97X7IUYZpRBJYM3U',
    facebook: '',
    youtube: '',
  },

  languages: ['English', 'Malayalam'],

  // Towns the agency serves. Used in the home page FAQ, the structured data (areaServed) and llms.txt.
  serviceAreas: ['Pazhayannur', 'Thrissur', 'Palakkad', 'Pattambi', 'Ottapalam', 'Shoranur', 'Cherpulassery'],
} as const;

/** "A, B, C and D" */
export const listAnd = (items: readonly string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

export const fullAddress = [
  `${business.address.floor}, ${business.address.building}`,
  business.address.landmark,
  business.address.street,
  business.address.locality,
  `${business.address.district} ${business.address.postalCode}`,
  business.address.region,
].join(', ');

export const mapsUrl =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(`${business.address.building}, ${business.address.street}, ${business.address.locality}, ${business.address.district}, Kerala ${business.address.postalCode}`);

export const mapsEmbedUrl =
  'https://www.google.com/maps?output=embed&q=' +
  encodeURIComponent(`${business.address.building}, ${business.address.locality}, ${business.address.district}, Kerala ${business.address.postalCode}`);

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${business.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export const socialLinks = Object.entries(business.social)
  .filter(([, url]) => Boolean(url))
  .map(([key, url]) => ({ key, url: url as string }));

export const nav = [
  { href: '/destinations/', label: 'Destinations' },
  { href: '/itineraries/', label: 'Itineraries' },
  { href: '/services/', label: 'Services' },
  { href: '/gallery/', label: 'Gallery' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];
