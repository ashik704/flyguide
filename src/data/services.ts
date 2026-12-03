export type IconName = 'plane' | 'globe' | 'map' | 'boat' | 'group' | 'hotel' | 'passport' | 'moon';

export interface Service {
  slug: string;
  title: string;
  icon: IconName;
  summary: string;
  points: string[];
  links?: { href: string; label: string }[];
}

export const services: Service[] = [
  {
    slug: 'flight-tickets',
    title: 'Flight tickets',
    icon: 'plane',
    summary:
      'Domestic and international tickets from any Indian airport, including Kochi, Kozhikode, Kannur and Thiruvananthapuram.',
    points: [
      'One-way, return and multi-city tickets',
      'Routes across India, the Gulf, Asia and beyond',
      'Fare options compared across airlines before you pay',
      'Group tickets for families and tour groups',
      'Help with date changes and cancellations, as the airline’s fare rules allow',
      'Train and bus tickets too',
    ],
  },
  {
    slug: 'visas-documents',
    title: 'Visas, passports and documents',
    icon: 'passport',
    summary: 'Visa applications, VFS appointments, passport services, certificate attestation, GCC medicals and travel insurance.',
    points: [
      'Visa applications for travel abroad',
      'VFS appointment booking',
      'Passport services',
      'Certificate attestation',
      'GCC medical',
      'Travel insurance',
    ],
  },
  {
    slug: 'international-holidays',
    title: 'International holidays',
    icon: 'globe',
    summary: 'Malaysia, Thailand, Egypt, the Maldives and more, with flights, hotels and sightseeing planned together.',
    points: [
      'Day-by-day plan built around your dates and budget',
      'Flights, hotels, airport transfers and tours in one booking',
      'Family, honeymoon and friends trips',
    ],
    links: [
      { href: '/destinations/malaysia/', label: 'Malaysia' },
      { href: '/destinations/thailand/', label: 'Thailand' },
      { href: '/destinations/egypt/', label: 'Egypt' },
      { href: '/destinations/maldives/', label: 'Maldives' },
    ],
  },
  {
    slug: 'india-tours',
    title: 'India tours',
    icon: 'map',
    summary: 'Delhi, Agra and Varanasi, Jaipur and Udaipur, Goa and other routes across India.',
    points: [
      'Flights, trains or road travel between cities',
      'Hotels and sightseeing arranged for every stop',
      'Pace planned for children and older travellers',
    ],
    links: [
      { href: '/destinations/delhi-agra-varanasi/', label: 'Delhi, Agra and Varanasi' },
      { href: '/destinations/jaipur-udaipur/', label: 'Jaipur and Udaipur' },
      { href: '/destinations/goa/', label: 'Goa' },
      { href: '/itineraries/', label: 'Ready-made itineraries' },
    ],
  },
  {
    slug: 'umrah-pilgrimage',
    title: 'Umrah and pilgrimage trips',
    icon: 'moon',
    summary: 'Umrah trips, and pilgrimage tours across India such as Varanasi, Prayagraj and Ayodhya.',
    points: ['Umrah', 'Pilgrimage tours across India', 'Group trips by air-conditioned bus'],
    links: [{ href: '/itineraries/varanasi-prayagraj-ayodhya/', label: 'Varanasi, Prayagraj and Ayodhya itinerary' }],
  },
  {
    slug: 'kerala-trips',
    title: 'Kerala trips and houseboats',
    icon: 'boat',
    summary: 'Munnar, Wayanad and Kumarakom houseboat cruises, from day trips to longer stays.',
    points: [
      'Houseboat day cruises with lunch on board, and overnight houseboats',
      'Hill station stays in Munnar and Wayanad',
      'Vehicle with driver for the whole trip',
    ],
    links: [
      { href: '/destinations/munnar/', label: 'Munnar' },
      { href: '/destinations/wayanad/', label: 'Wayanad' },
      { href: '/destinations/kumarakom/', label: 'Kumarakom houseboats' },
    ],
  },
  {
    slug: 'group-tours',
    title: 'Group and family tours',
    icon: 'group',
    summary: 'Trips for families, friends, colleagues and large groups, with one point of contact from start to finish.',
    points: [
      'Large group tours across India',
      'Family holidays planned for all ages',
      'Friends and college trips on a shared budget',
    ],
  },
  {
    slug: 'hotels-transfers',
    title: 'Hotels and transfers',
    icon: 'hotel',
    summary: 'Hotel stays, airport pickups and vehicles with drivers, booked on their own or as part of a trip.',
    points: [
      'Hotels and resorts in India and worldwide, to match your budget',
      'Airport pickups and drops',
      'Cars and tempo travellers with drivers for local travel',
    ],
  },
];

export const bookingSteps = [
  {
    title: 'Tell us your plan',
    text: 'Send your route, dates and number of travellers on WhatsApp, call us, or visit the office in Pazhayannur.',
  },
  {
    title: 'Get options and a price',
    text: 'We reply with fares, hotels or a day-by-day plan, and adjust it until it fits.',
  },
  {
    title: 'Confirm and book',
    text: 'Once you choose, we book everything and send your tickets and vouchers.',
  },
  {
    title: 'Travel with support',
    text: 'Call or WhatsApp us during the trip if anything needs changing.',
  },
];
