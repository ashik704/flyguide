import type { ImageMetadata } from 'astro';
import type { Region } from './destinations';
import kashmirPhoto from '../assets/itineraries/kashmir-dal-lake.jpg';
import keralaPhoto from '../assets/itineraries/kerala-munnar-tea.jpg';
import dubaiPhoto from '../assets/itineraries/dubai-burj-khalifa.jpg';
import europePhoto from '../assets/itineraries/europe-venice.jpg';
import goaPhoto from '../assets/itineraries/goa-fort-aguada.jpg';
import varanasiPhoto from '../assets/itineraries/varanasi-ghats.jpg';
import hyderabadPhoto from '../assets/itineraries/hyderabad-charminar.jpg';
import bangalorePhoto from '../assets/itineraries/bangalore-vidhana-soudha.jpg';
import thailandPhoto from '../assets/itineraries/thailand-wat-arun.jpg';
import malaysiaPhoto from '../assets/itineraries/malaysia-petronas-towers.jpg';
import vietnamPhoto from '../assets/itineraries/vietnam-golden-bridge.jpg';
import lakshadweepPhoto from '../assets/itineraries/lakshadweep-agatti.jpg';
import kochiPhoto from '../assets/itineraries/kochi-chinese-fishing-nets.jpg';

/**
 * Ready-made itineraries, taken from Fly Guide's own trip plans.
 * Prices are left out on purpose: they depend on dates, hotels and group size.
 *
 * To add one: copy an entry, give each place an id and its coordinates (from Google Maps:
 * right-click a place to copy them), and list the place ids each day visits, in order.
 * The map, route and WhatsApp message are built from that.
 */

/** Where a place's name sits next to its dot on the map */
export type LabelSide = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface ItineraryStop {
  id: string;
  name: string;
  lat: number;
  lon: number;
  label?: LabelSide;
  /** Label side on phones, if the automatic choice overlaps something */
  labelSm?: LabelSide;
  /** Smaller label, left out of the short route line */
  minor?: boolean;
}

export interface ItineraryDay {
  title: string;
  text: string;
  /** Place ids visited this day, in order */
  stops: string[];
  stay?: string;
}

export interface PhotoCredit {
  author: string;
  license: string;
  licenseUrl: string;
  source: string;
}

/**
 * A short silent clip that loops behind the banner on large screens (phones keep the photo).
 * File: public/videos/itineraries/<slug>.mp4 (H.264, no sound). Credit is listed on /credits/.
 */
export interface ItineraryVideo {
  /** Pixabay or Pexels user who made the clip (leave out if the page doesn't show one) */
  author?: string;
  /** The clip's page on Pixabay or Pexels */
  source: string;
  /** File name in public/videos/itineraries/ without .mp4, if not the itinerary's slug */
  file?: string;
}

export interface Itinerary {
  slug: string;
  name: string;
  /** Shorter name for the overview map, if name is long */
  short?: string;
  /** Page heading */
  title: string;
  seoTitle: string;
  region: Region;
  nights: number;
  days: number;
  summary: string;
  start: string;
  end: string;
  stops: ItineraryStop[];
  plan: ItineraryDay[];
  notes: string[];
  photo: ImageMetadata;
  photoAlt: string;
  photoPosition?: string;
  credit: PhotoCredit;
  video?: ItineraryVideo;
  /**
   * For a place with more than one plan: the place's slug in itineraryGroups (below). The place gets its
   * own page listing its plans; each plan keeps its own detail page.
   */
  group?: string;
  /** How this plan differs from the place's other plans, shown on the place page */
  planName?: string;
  /** Short silent clip for this plan's card on the place page: public/videos/cards/<name>.mp4 */
  cardVideo?: string;
  /** Place shown on the overview map, and its label side there */
  hub: string;
  hubLabel?: LabelSide;
  /** Related destination pages */
  destinations?: string[];
}

const BY_SA_4 = { license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/' };
const BY_SA_3 = { license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' };

export const itineraries: Itinerary[] = [
  {
    slug: 'kashmir',
    name: 'Kashmir',
    title: 'Kashmir: Srinagar, Gulmarg and Pahalgam',
    seoTitle: 'Kashmir Itinerary: 3 Nights, 4 Days from Kerala',
    region: 'india',
    nights: 3,
    days: 4,
    summary:
      'Mughal gardens and a shikara ride in Srinagar, full days in Gulmarg and Pahalgam, and a night on a Srinagar houseboat.',
    start: 'Srinagar airport',
    end: 'Srinagar airport',
    stops: [
      { id: 'srinagar', name: 'Srinagar', lat: 34.0837, lon: 74.7973, label: 'n' },
      { id: 'gulmarg', name: 'Gulmarg', lat: 34.0484, lon: 74.3805, label: 's' },
      { id: 'pampore', name: 'Saffron fields, Pampore', lat: 34.0186, lon: 74.9306, label: 's', minor: true },
      { id: 'avantipur', name: 'Avantipur ruins', lat: 33.9237, lon: 75.0123, label: 's', minor: true },
      { id: 'pahalgam', name: 'Pahalgam', lat: 34.0161, lon: 75.315, label: 'n' },
    ],
    plan: [
      {
        title: 'Arrive in Srinagar: Mughal gardens and a shikara ride',
        text: 'Our driver meets you at Srinagar airport and takes you to the hotel. In the afternoon, visit the Mughal gardens: Nishat Bagh, Shalimar Bagh and Chashme Shahi, and the Shankaracharya Temple. In the evening, a shikara ride of up to an hour on Dal Lake.',
        stops: ['srinagar'],
        stay: 'Hotel in Srinagar',
      },
      {
        title: 'Day trip to Gulmarg',
        text: 'Drive to Gulmarg, the "meadow of flowers" at about 2,730 m, known for skiing in winter and for the Gulmarg Gondola, one of the highest cable cars in the world. The last stretch from Tangmarg is in a local vehicle. Gondola rides, skiing, sledging, snow bikes and pony rides are paid for there. Back to Srinagar in the evening.',
        stops: ['srinagar', 'gulmarg', 'srinagar'],
        stay: 'Hotel in Srinagar',
      },
      {
        title: 'Day trip to Pahalgam',
        text: 'Drive to Pahalgam, the "valley of shepherds" at about 2,440 m, stopping at the saffron fields and the Avantipur ruins on the way. In Pahalgam you can ride a pony up to Baisaran meadow, or take a local taxi to Aru, Chandanwari and Betaab valleys; both are paid for locally.',
        stops: ['srinagar', 'pampore', 'avantipur', 'pahalgam', 'srinagar'],
        stay: 'Houseboat in Srinagar',
      },
      {
        title: 'Departure',
        text: 'After breakfast, transfer to Srinagar airport for your flight home.',
        stops: ['srinagar'],
      },
    ],
    notes: [
      'Prepaid mobile connections from outside Jammu and Kashmir do not work there. Postpaid Jio, Airtel and BSNL connections do.',
      'Outside vehicles cannot drive around inside Gulmarg. Our car drops you at the Gulmarg taxi stand, and local trips there are by union taxi.',
      'Gondola tickets, pony rides, sledging and entry fees at gardens and valleys are paid on the spot.',
      'Hotel and houseboat nights can swap around depending on availability.',
    ],
    photo: kashmirPhoto,
    photoAlt: 'Houseboats moored on Dal Lake in Srinagar, Kashmir',
    credit: { author: 'Dashrathgoyal85', ...BY_SA_4, source: 'https://commons.wikimedia.org/wiki/File:Dal_Lake,_Srinagar,_Jammu_and_Kashmir.jpg' },
    video: { author: 'Manmohan_Singh', source: 'https://pixabay.com/videos/lake-kashmir-dal-lake-india-284038/' },
    hub: 'srinagar',
    hubLabel: 'w',
  },
  {
    slug: 'explore-kerala',
    name: 'Explore Kerala',
    short: 'Kerala',
    title: 'Explore Kerala: Munnar, Thekkady and Alleppey',
    seoTitle: 'Kerala Itinerary: Munnar, Thekkady, Alleppey in 6 Days',
    region: 'kerala',
    nights: 5,
    days: 6,
    summary:
      'Tea hills in Munnar, spice gardens and Periyar Lake in Thekkady, and a night on an Alleppey houseboat, from Kochi and back.',
    start: 'Kochi airport',
    end: 'Kochi airport or Ernakulam station',
    stops: [
      { id: 'kochi', name: 'Kochi airport', lat: 10.152, lon: 76.4019, label: 'w' },
      { id: 'falls', name: 'Cheeyappara and Valara falls', lat: 10.0108, lon: 76.8661, label: 's', minor: true },
      { id: 'munnar', name: 'Munnar', lat: 10.0889, lon: 77.0595, label: 'ne' },
      { id: 'thekkady', name: 'Thekkady', lat: 9.6031, lon: 77.1615, label: 'e' },
      { id: 'alleppey', name: 'Alleppey', lat: 9.4981, lon: 76.3388, label: 'w' },
      { id: 'fortkochi', name: 'Fort Kochi', lat: 9.9658, lon: 76.2421, label: 'w', minor: true },
    ],
    plan: [
      {
        title: 'Kochi to Munnar',
        text: 'Our driver meets you at Kochi airport for the drive up to Munnar, about 125 km and 4 to 4.5 hours. Stop at the Cheeyappara and Valara waterfalls and at viewpoints on the way. Evening free in Munnar.',
        stops: ['kochi', 'falls', 'munnar'],
        stay: 'Munnar',
      },
      {
        title: 'Munnar sightseeing',
        text: 'Eravikulam National Park, home of the Nilgiri tahr, then the Tea Museum, Mattupetty Dam, Echo Point and Kundala Lake, past tea gardens all the way. Top Station too, if time, road and weather allow.',
        stops: ['munnar'],
        stay: 'Munnar',
      },
      {
        title: 'Munnar to Thekkady',
        text: 'A 3 to 4 hour drive through cardamom and spice country. In Thekkady, visit a spice plantation to see cardamom, pepper, cinnamon and cloves growing, then the Kumily market. A Kathakali or Kalaripayattu show is optional in the evening.',
        stops: ['munnar', 'thekkady'],
        stay: 'Thekkady',
      },
      {
        title: 'Periyar Lake and Thekkady',
        text: 'A boat safari on Periyar Lake in the wildlife sanctuary, where elephants, deer, wild boar and birds come down to the water (sightings are down to luck). Nature walks and bamboo rafting are optional, subject to permits.',
        stops: ['thekkady'],
        stay: 'Thekkady',
      },
      {
        title: 'Thekkady to an Alleppey houseboat',
        text: 'Drive to Alleppey, 4 to 5 hours, and board a traditional houseboat. Cruise the backwaters past coconut groves, paddy fields and villages, with a Kerala lunch, evening snacks and dinner cooked on board.',
        stops: ['thekkady', 'alleppey'],
        stay: 'Houseboat, Alleppey',
      },
      {
        title: 'Alleppey to Kochi, departure',
        text: 'Breakfast on the houseboat and check out around 9 am. Drive to Kochi, about 1.5 to 2 hours, with a stop at Fort Kochi and the Chinese fishing nets if time allows, then on to the airport or Ernakulam railway station.',
        stops: ['alleppey', 'fortkochi', 'kochi'],
      },
    ],
    notes: [
      'A private air-conditioned car with driver stays with you from Kochi to Kochi.',
      'Houseboat check-in is usually around 12 noon and check-out around 9 am.',
      'Eravikulam National Park closes for part of each year, and Periyar boating needs advance booking.',
      'Entry tickets, boating at Mattupetty and Kundala, the Periyar boat safari and cultural shows are paid separately.',
    ],
    photo: keralaPhoto,
    photoAlt: 'Rolling green tea gardens in the hills of Munnar, Kerala',
    credit: { author: 'Joydeep Chakraborty', ...BY_SA_4, source: 'https://commons.wikimedia.org/wiki/File:Munnar_tea_garden_Nov-2026_1.jpg' },
    video: { author: 'anijom', source: 'https://pixabay.com/videos/mountain-kerala-nature-landscape-304786/' },
    group: 'kerala',
    planName: 'Munnar, Thekkady and Alleppey from Kochi',
    cardVideo: 'kerala-hills',
    hub: 'munnar',
    destinations: ['munnar', 'kumarakom'],
  },
  {
    slug: 'dubai',
    name: 'Dubai',
    title: 'Dubai: city tour, Burj Khalifa and desert safari',
    seoTitle: 'Dubai Itinerary: 3 Nights, 4 Days from Kerala',
    region: 'international',
    nights: 3,
    days: 4,
    summary:
      'A dhow cruise dinner on Dubai Creek, a city tour with Burj Khalifa and the Dubai Fountain, and an evening desert safari.',
    start: 'Dubai airport (DXB)',
    end: 'Dubai airport (DXB)',
    stops: [
      { id: 'dxb', name: 'Dubai airport', lat: 25.2532, lon: 55.3657, label: 'e' },
      { id: 'creek', name: 'Dubai Creek', lat: 25.2637, lon: 55.3049, label: 'nw' },
      { id: 'burj', name: 'Burj Khalifa', lat: 25.1972, lon: 55.2744, label: 'w' },
      { id: 'desert', name: 'Desert camp', lat: 25.01, lon: 55.62, label: 's' },
    ],
    plan: [
      {
        title: 'Arrive in Dubai: dhow cruise dinner',
        text: 'Private transfer from Dubai airport to your hotel. In the evening, dinner on a dhow cruise along Dubai Creek, with transfers.',
        stops: ['dxb', 'creek'],
        stay: 'Dubai',
      },
      {
        title: 'City tour, Burj Khalifa and the fountain show',
        text: 'A half-day Dubai city tour after breakfast, then up to Level 124 of the Burj Khalifa (non-prime hours) and the Dubai Fountain show.',
        stops: ['burj'],
        stay: 'Dubai',
      },
      {
        title: 'Desert safari',
        text: 'Afternoon pickup in a Land Cruiser for dune bashing in the desert, then a barbecue dinner at the camp with a Tanoura dance, fire show and belly dance.',
        stops: ['desert'],
        stay: 'Dubai',
      },
      {
        title: 'Departure',
        text: 'Check out and private transfer to Dubai airport.',
        stops: ['dxb'],
      },
    ],
    notes: [
      'All tours and transfers are private, not shared.',
      'We can arrange the UAE visa and travel insurance, and book your flights.',
      "Dubai's Tourism Dirham fee is charged by the hotel and is not part of the package.",
    ],
    photo: dubaiPhoto,
    photoAlt: 'The Burj Khalifa and Downtown Dubai at sunset, above the Dubai Fountain lake',
    photoPosition: '70% 50%',
    credit: { author: 'Christian Raggini', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', source: 'https://commons.wikimedia.org/wiki/File:The_Dubai_Fountain_%26_Burj_Khalifa_Pixabay.jpg' },
    video: { author: 'conghuynh8', source: 'https://pixabay.com/videos/dubai-skyscraper-burj-khalifa-265261/' },
    hub: 'burj',
    hubLabel: 'w',
  },
  {
    slug: 'europe',
    name: 'Europe',
    title: 'Europe: seven countries in ten days',
    seoTitle: 'Europe Tour Itinerary: 7 Countries in 10 Days',
    region: 'international',
    nights: 9,
    days: 10,
    summary:
      'An escorted coach tour through England, Belgium, Germany, Austria, Italy, Switzerland and France: London, a Rhine cruise, Venice, Lucerne and Paris.',
    start: 'London',
    end: 'Paris',
    stops: [
      { id: 'london', name: 'London', lat: 51.5074, lon: -0.1278, label: 'n' },
      { id: 'brussels', name: 'Brussels', lat: 50.8503, lon: 4.3517, label: 'n' },
      { id: 'rhine', name: 'Rhine cruise', lat: 50.15, lon: 7.71, label: 'w', minor: true },
      { id: 'frankfurt', name: 'Frankfurt', lat: 50.1109, lon: 8.6821, label: 'ne' },
      { id: 'rothenburg', name: 'Rothenburg', lat: 49.3779, lon: 10.1866, label: 'e', minor: true },
      { id: 'innsbruck', name: 'Innsbruck', lat: 47.2692, lon: 11.4041, label: 'e' },
      { id: 'venice', name: 'Venice', lat: 45.4408, lon: 12.3155, label: 'e', labelSm: 's' },
      { id: 'verona', name: 'Verona', lat: 45.4384, lon: 10.9916, label: 's', minor: true },
      { id: 'lucerne', name: 'Lucerne', lat: 47.0502, lon: 8.3093, label: 's' },
      { id: 'dijon', name: 'Dijon', lat: 47.322, lon: 5.0415, label: 's' },
      { id: 'paris', name: 'Paris', lat: 48.8566, lon: 2.3522, label: 'w' },
    ],
    plan: [
      {
        title: 'Arrive in London',
        text: 'Check in to your hotel. Hosts at the hotel help you plan your time in the city.',
        stops: ['london'],
        stay: 'London',
      },
      {
        title: 'London at your own pace',
        text: "A free day, or join the optional tours: Westminster, Big Ben, Buckingham Palace and St Paul's Cathedral in the morning, Windsor Castle or the Tower of London in the afternoon, and a cruise on the Thames in the evening.",
        stops: ['london'],
        stay: 'London',
      },
      {
        title: 'Eurostar to Brussels',
        text: 'Take the Eurostar train to Brussels, then an orientation drive around the Belgian capital.',
        stops: ['london', 'brussels'],
        stay: 'Brussels',
      },
      {
        title: 'Rhine cruise and the Frankfurt area',
        text: 'Into Germany for a scenic cruise on the Rhine, past castles, vineyards and wine towns, then on to the Frankfurt area.',
        stops: ['brussels', 'rhine', 'frankfurt'],
        stay: 'Frankfurt area',
      },
      {
        title: 'Rothenburg, then Innsbruck',
        text: 'Stop in Rothenburg, a walled medieval town on the Romantic Road, then continue into Austria to the Innsbruck area.',
        stops: ['frankfurt', 'rothenburg', 'innsbruck'],
        stay: 'Innsbruck area',
      },
      {
        title: 'Over the Alps to Venice',
        text: "Cross the Alps by the Europa Bridge and the Brenner Pass into Italy. In Venice, a boat ride along the Giudecca Canal to St Mark's Square, free time, and a glassblowing demonstration. A gondola ride is optional.",
        stops: ['innsbruck', 'venice'],
        stay: 'Venice area',
      },
      {
        title: 'Verona and Lake Lucerne',
        text: 'A walk through old Verona and a look at its Roman Arena, then into Switzerland to Lake Lucerne. A Swiss folklore dinner show is optional.',
        stops: ['venice', 'verona', 'lucerne'],
        stay: 'Lucerne area',
      },
      {
        title: 'Lucerne, then Dijon',
        text: "Time in Lucerne's old town, with an optional trip up Mount Stanserhorn by funicular and open-top cable car. Then into France for a night in Dijon.",
        stops: ['lucerne', 'dijon'],
        stay: 'Dijon',
      },
      {
        title: 'Dijon to Paris',
        text: "Drive to Paris for a guided tour of the city's best-known sights. An optional farewell dinner and evening drive through the city.",
        stops: ['dijon', 'paris'],
        stay: 'Paris',
      },
      {
        title: 'Tour ends in Paris',
        text: 'The tour ends after breakfast.',
        stops: ['paris'],
      },
    ],
    notes: [
      'This is an escorted group tour by coach. A tour director travels with the group from Day 3; in London, a local host helps.',
      'Breakfast every day and three dinners are included.',
      'UNESCO World Heritage Sites on the way: the Grand Place in Brussels, the Upper Middle Rhine Valley, Verona, and Venice and its lagoon.',
      'Flights to London and home from Paris are separate. We can book them, and help with visa applications and VFS appointments.',
    ],
    photo: europePhoto,
    photoAlt: 'The Rialto Bridge over the Grand Canal in Venice, with boats on the water',
    credit: { author: 'kallerna', ...BY_SA_4, source: 'https://commons.wikimedia.org/wiki/File:Ponte_di_Rialto_Venice_1.jpg' },
    video: { author: 'Yago_Trillo', source: 'https://pixabay.com/videos/eiffel-tower-river-boats-paris-215421/' },
    hub: 'lucerne',
    hubLabel: 'n',
  },
  {
    slug: 'goa',
    name: 'Goa',
    title: 'Goa: churches, forts, beaches and Dudhsagar',
    seoTitle: 'Goa Itinerary: 4 Nights, 5 Days with Dudhsagar',
    region: 'india',
    nights: 4,
    days: 5,
    summary: "Old Goa's churches and temples, the forts and beaches of the north coast, and a day trip to Dudhsagar waterfall.",
    start: 'Goa airport',
    end: 'Goa airport',
    stops: [
      { id: 'airport', name: 'Goa airport', lat: 15.3808, lon: 73.8314, label: 'w' },
      { id: 'miramar', name: 'Miramar Beach', lat: 15.4826, lon: 73.8073, label: 's' },
      { id: 'oldgoa', name: 'Old Goa', lat: 15.5009, lon: 73.9116, label: 'ne' },
      { id: 'mangueshi', name: 'Mangueshi Temple', lat: 15.4441, lon: 73.969, label: 'e', minor: true },
      { id: 'aguada', name: 'Fort Aguada', lat: 15.4925, lon: 73.7735, label: 'w' },
      { id: 'anjuna', name: 'Anjuna', lat: 15.5733, lon: 73.7407, label: 'w' },
      { id: 'vagator', name: 'Vagator', lat: 15.603, lon: 73.7336, label: 'n', minor: true },
      { id: 'dudhsagar', name: 'Dudhsagar falls', lat: 15.3144, lon: 74.3143, label: 's' },
    ],
    plan: [
      {
        title: 'Arrive in Goa',
        text: 'Pickup from the airport and transfer to your hotel. The rest of the day is yours.',
        stops: ['airport'],
        stay: 'Goa',
      },
      {
        title: 'South Goa tour: churches and temples',
        text: 'Miramar Beach, then Old Goa: St Augustine Tower, the Basilica of Bom Jesus and the Se Cathedral. Then the Mangueshi Temple and the Tirupati Balaji Temple.',
        stops: ['miramar', 'oldgoa', 'mangueshi'],
        stay: 'Goa',
      },
      {
        title: 'North Goa tour: forts and beaches',
        text: 'Sinquerim Beach and fort, Fort Aguada, Anjuna Beach and Vagator Beach.',
        stops: ['aguada', 'anjuna', 'vagator'],
        stay: 'Goa',
      },
      {
        title: 'Dudhsagar waterfall',
        text: 'A day trip inland to Dudhsagar waterfall. The jeep ride to the falls, gate entry, life jackets and lunch there are paid for directly.',
        stops: ['dudhsagar'],
        stay: 'Goa',
      },
      {
        title: 'Departure',
        text: 'Transfer to the airport for your flight home.',
        stops: ['airport'],
      },
    ],
    notes: [
      'Sightseeing is in a private vehicle.',
      'At Dudhsagar, the jeep, gate entry, life jackets and lunch are paid on the spot. Parking and tolls are extra.',
      'Early check-in and late check-out depend on the hotel.',
    ],
    photo: goaPhoto,
    photoAlt: 'The walls of Fort Aguada above the sea at Sinquerim, Goa, at sunset',
    credit: { author: 'iMahesh', ...BY_SA_4, source: 'https://commons.wikimedia.org/wiki/File:Lower_Aguada_Fort_from_Sinquerim_view_point_during_sunset.jpg' },
    video: { author: 'kartik naik', source: 'https://www.pexels.com/video/drone-view-of-a-beach-resort-in-goa-india-15455610/' },
    hub: 'aguada',
    hubLabel: 'w',
    destinations: ['goa'],
  },
  {
    slug: 'varanasi-prayagraj-ayodhya',
    name: 'Varanasi, Prayagraj and Ayodhya',
    short: 'Varanasi and Ayodhya',
    title: 'Varanasi, Prayagraj and Ayodhya',
    seoTitle: 'Varanasi, Prayagraj, Ayodhya Itinerary: 4 Days',
    region: 'india',
    nights: 3,
    days: 4,
    summary:
      'The Ganga Aarti and the ghats of Varanasi, the Triveni Sangam at Prayagraj, and the temples of Ayodhya, in four days.',
    start: 'Varanasi airport or station',
    end: 'Ayodhya airport or station',
    stops: [
      { id: 'varanasi', name: 'Varanasi', lat: 25.3176, lon: 82.9739, label: 'e' },
      { id: 'prayagraj', name: 'Prayagraj (Triveni Sangam)', lat: 25.4246, lon: 81.8851, label: 's' },
      { id: 'ayodhya', name: 'Ayodhya', lat: 26.7922, lon: 82.1998, label: 'n' },
    ],
    plan: [
      {
        title: 'Arrive in Varanasi: Ganga Aarti',
        text: 'Pickup from Varanasi airport or railway station. Visit the Bharat Mata Mandir and Tulsi Manas Mandir, then watch the evening Ganga Aarti at Dashashwamedh Ghat.',
        stops: ['varanasi'],
        stay: 'Varanasi',
      },
      {
        title: 'Varanasi: the ghats and temples',
        text: 'Early morning, a boat along the bathing ghats of the Ganga, then a walk through the old lanes to the Kashi Vishwanath (Golden) Temple and the Annapurna Devi Temple. After breakfast, the Sankat Mochan Temple and the new Vishwanath Temple.',
        stops: ['varanasi'],
        stay: 'Varanasi',
      },
      {
        title: 'Prayagraj, then on to Ayodhya',
        text: 'Drive to Ayodhya by way of Prayagraj, where you visit the Triveni Sangam and Saraswati Ghat.',
        stops: ['varanasi', 'prayagraj', 'ayodhya'],
        stay: 'Ayodhya',
      },
      {
        title: 'Ayodhya temples, departure',
        text: 'Visit Ram Janmabhoomi, Hanuman Garhi and Kanak Bhawan, then transfer to Ayodhya airport or railway station.',
        stops: ['ayodhya'],
      },
    ],
    notes: [
      'Cars are not allowed in some parts of Varanasi and Ayodhya. There you go by auto-rickshaw (paid locally) or on foot.',
      'On crowded days vehicles cannot reach some places, so expect some walking.',
      'Boat rides in Varanasi and at the Saryu ghat in Ayodhya, entry tickets and guides are paid separately.',
      'Group trips can be arranged in an air-conditioned bus.',
    ],
    photo: varanasiPhoto,
    photoAlt: 'Boats moored below the old buildings of Munshi Ghat on the Ganga in Varanasi',
    credit: { author: 'Marcin Białek', ...BY_SA_3, source: 'https://commons.wikimedia.org/wiki/File:Varanasi_Munshi_Ghat3.jpg' },
    video: { source: 'https://pixabay.com/videos/river-india-varanasi-ganges-ganga-86686/' },
    hub: 'varanasi',
    hubLabel: 's',
    destinations: ['delhi-agra-varanasi'],
  },
  {
    slug: 'hyderabad',
    name: 'Hyderabad',
    title: 'Hyderabad: Charminar, Golconda and Ramoji Film City',
    seoTitle: 'Hyderabad Itinerary: 3 Nights, 4 Days with Ramoji',
    region: 'india',
    nights: 3,
    days: 4,
    summary:
      'The Hussain Sagar lakefront, a full day at Ramoji Film City, the old city around Charminar, and Golconda Fort.',
    start: 'Hyderabad airport or station',
    end: 'Hyderabad airport or station',
    stops: [
      { id: 'airport', name: 'Hyderabad airport', lat: 17.2403, lon: 78.4294, label: 'w' },
      { id: 'hussainsagar', name: 'Hussain Sagar', lat: 17.4239, lon: 78.4738, label: 'n' },
      { id: 'ramoji', name: 'Ramoji Film City', lat: 17.2543, lon: 78.6808, label: 's' },
      { id: 'charminar', name: 'Charminar', lat: 17.3616, lon: 78.4747, label: 'e' },
      { id: 'golconda', name: 'Golconda Fort', lat: 17.3833, lon: 78.4011, label: 'w' },
      { id: 'zoo', name: 'Nehru Zoological Park', lat: 17.3507, lon: 78.4513, label: 'sw', minor: true },
    ],
    plan: [
      {
        title: 'Arrive: city sights and Hussain Sagar',
        text: 'Pickup from the airport or railway station. Visit Birla Mandir, NTR Gardens, the Telangana Secretariat and the 125-foot statue of Dr B.R. Ambedkar. Spend the evening at Lumbini Park and Hussain Sagar lake, ending with the laser show.',
        stops: ['airport', 'hussainsagar'],
        stay: 'Hyderabad',
      },
      {
        title: 'Ramoji Film City',
        text: 'A full day at Ramoji Film City, the huge film studio complex, with film sets, adventure zones and themed attractions. Entry and a combo lunch inside are included.',
        stops: ['ramoji'],
        stay: 'Hyderabad',
      },
      {
        title: 'The old city and Golconda Fort',
        text: 'The Salar Jung Museum, Chowmahalla Palace, Charminar and Mecca Masjid, then Golconda Fort, known for its acoustics.',
        stops: ['charminar', 'golconda'],
        stay: 'Hyderabad',
      },
      {
        title: 'Nehru Zoological Park, departure',
        text: 'Check out and visit the Nehru Zoological Park, then transfer to the airport or railway station.',
        stops: ['zoo', 'airport'],
      },
    ],
    notes: [
      'Sightseeing and transfers are private, in an air-conditioned vehicle.',
      'Entry tickets at monuments and parks, other than Ramoji Film City, are paid on the spot.',
    ],
    photo: hyderabadPhoto,
    photoAlt: 'The Charminar in Hyderabad, with its four minarets against a clear sky',
    photoPosition: '50% 40%',
    credit: { author: 'Joydeep', ...BY_SA_3, source: 'https://commons.wikimedia.org/wiki/File:Charminar_Hyderabad_111.jpg' },
    video: { author: 'Santhosh Peddi', source: 'https://www.pexels.com/video/stunning-aerial-view-of-charminar-hyderabad-29719766/' },
    hub: 'charminar',
    hubLabel: 'e',
  },
  {
    slug: 'bangalore',
    name: 'Bangalore',
    title: 'Bangalore in two days',
    seoTitle: 'Bangalore Itinerary: 1 Night, 2 Days Sightseeing',
    region: 'india',
    nights: 1,
    days: 2,
    summary:
      "Vidhana Soudha, Cubbon Park and the planetarium on day one; Bannerghatta National Park, Lalbagh, Tipu Sultan's Palace and ISKCON on day two.",
    start: 'Bangalore airport or station',
    end: 'Bangalore airport or station',
    stops: [
      { id: 'vidhana', name: 'Vidhana Soudha', lat: 12.9796, lon: 77.5906, label: 'e' },
      { id: 'bannerghatta', name: 'Bannerghatta National Park', lat: 12.8003, lon: 77.577, label: 's' },
      { id: 'lalbagh', name: 'Lalbagh', lat: 12.9507, lon: 77.5848, label: 'e' },
      { id: 'bulltemple', name: 'Bull Temple', lat: 12.9426, lon: 77.5683, label: 'w', minor: true },
      { id: 'tipu', name: "Tipu Sultan's Palace", lat: 12.9594, lon: 77.5737, label: 'w', minor: true },
      { id: 'iskcon', name: 'ISKCON Temple', lat: 13.0098, lon: 77.5511, label: 'n' },
    ],
    plan: [
      {
        title: 'Vidhana Soudha, Cubbon Park and the planetarium',
        text: 'Pickup from the airport or railway station and check in. In the afternoon, see Vidhana Soudha, Cubbon Park, the planetarium and the musical fountain.',
        stops: ['vidhana'],
        stay: 'Bangalore',
      },
      {
        title: 'Bannerghatta, Lalbagh and ISKCON, departure',
        text: "After breakfast: Bannerghatta National Park, Lalbagh, the Bull Temple, Tipu Sultan's Palace and the ISKCON temple, then the drop at the airport or station.",
        stops: ['bannerghatta', 'lalbagh', 'bulltemple', 'tipu', 'iskcon'],
      },
    ],
    notes: [
      'Travel is in an air-conditioned vehicle with a driver.',
      'Bangalore traffic decides how many sights fit into the day; on busy days one may have to be left out.',
      'Entry fees at monuments and parks are paid on the spot.',
    ],
    photo: bangalorePhoto,
    photoAlt: 'Vidhana Soudha in Bangalore, lit up at night',
    credit: { author: 'DeepanjanGhosh', ...BY_SA_4, source: 'https://commons.wikimedia.org/wiki/File:Vidhana_Soudha_LE.jpg' },
    video: { author: 'ANBALAGAN', source: 'https://pixabay.com/videos/city-bengaluru-india-topview-255464/' },
    hub: 'vidhana',
    hubLabel: 'e',
  },
  {
    slug: 'thailand-pattaya-bangkok',
    name: 'Thailand Delight',
    short: 'Thailand',
    title: 'Thailand Delight: Pattaya and Bangkok',
    seoTitle: 'Thailand Delight Itinerary: Pattaya and Bangkok in 4 Days',
    group: 'thailand',
    planName: 'Pattaya and Bangkok by private car',
    cardVideo: 'bangkok-temple',
    region: 'international',
    nights: 3,
    days: 4,
    summary:
      'Coral Island and the floating market in Pattaya, a Bangkok city and temple tour, and a day at Safari World and Marine Park.',
    start: 'Bangkok airport',
    end: 'Bangkok airport',
    stops: [
      { id: 'dmk', name: 'Bangkok airport', lat: 13.9126, lon: 100.6067, label: 'n' },
      { id: 'pattaya', name: 'Pattaya', lat: 12.9236, lon: 100.8825, label: 'e' },
      { id: 'coral', name: 'Coral Island (Koh Larn)', lat: 12.918, lon: 100.783, label: 'w' },
      { id: 'floating', name: 'Floating market', lat: 12.868, lon: 100.904, label: 's', minor: true },
      { id: 'bangkok', name: 'Bangkok temples', lat: 13.7377, lon: 100.5135, label: 'w' },
      { id: 'safari', name: 'Safari World', lat: 13.8604, lon: 100.7055, label: 'e' },
    ],
    plan: [
      {
        title: 'Arrive in Bangkok, on to Pattaya',
        text: 'Our representative meets you at the airport for the drive to Pattaya. On the way, stop at Tiger Topia for its tiger and crocodile shows. Check in; the evening is free.',
        stops: ['dmk', 'pattaya'],
        stay: 'Pattaya',
      },
      {
        title: 'Coral Island and the floating market',
        text: 'A half-day speedboat trip to Coral Island (Koh Larn) for clear water and white-sand beaches, with lunch. Later, the Pattaya Floating Market and a rowing-boat ride through its canals.',
        stops: ['coral', 'floating'],
        stay: 'Pattaya',
      },
      {
        title: 'Pattaya to Bangkok: city and temple tour',
        text: 'Drive to Bangkok with a city and temple tour on the way, including the Golden Buddha temple and a reclining Buddha. The evening is free for shopping.',
        stops: ['bangkok'],
        stay: 'Bangkok',
      },
      {
        title: 'Safari World, then departure',
        text: 'A day at Safari World and Marine Park: an open safari drive, the zoo and the animal shows. Then the transfer to the airport.',
        stops: ['safari', 'dmk'],
      },
    ],
    notes: [
      'All transfers are by private car: airport to Pattaya, Pattaya to Bangkok, and back to the airport.',
      'Hotels: Golden Beach Hotel in Pattaya and Season Siam Hotel in Bangkok, or similar, with breakfast.',
      'Water sports at Coral Island are optional and paid there.',
      'We can book your flights and travel insurance too.',
    ],
    photo: thailandPhoto,
    photoAlt: 'The white and orange temple buildings of Wat Arun in Bangkok, among trimmed trees',
    credit: {
      author: 'Diego Delso',
      ...BY_SA_3,
      source: 'https://commons.wikimedia.org/wiki/File:Templo_Wat_Arun,_Bangkok,_Tailandia,_2013-08-22,_DD_30.jpg',
    },
    video: { author: 'Seaderen', source: 'https://pixabay.com/videos/bangkok-thailand-cityscape-skyline-381015/', file: 'thailand' },
    hub: 'bangkok',
    hubLabel: 's',
    destinations: ['thailand'],
  },
  {
    slug: 'malaysia',
    name: 'Malaysia',
    title: 'Malaysia: Kuala Lumpur, Putrajaya and Genting',
    seoTitle: 'Malaysia Itinerary: Kuala Lumpur and Genting, 4 Days',
    region: 'international',
    nights: 3,
    days: 4,
    summary:
      'Putrajaya on the way in, a Kuala Lumpur city tour with the KLCC aquarium, and a day at the Batu Caves and Genting Highlands.',
    start: 'Kuala Lumpur airport',
    end: 'Kuala Lumpur airport',
    stops: [
      { id: 'klia', name: 'Kuala Lumpur airport', lat: 2.7456, lon: 101.7072, label: 's' },
      { id: 'putrajaya', name: 'Putrajaya', lat: 2.9264, lon: 101.6964, label: 'w' },
      { id: 'kl', name: 'Kuala Lumpur', lat: 3.1579, lon: 101.7116, label: 'e' },
      { id: 'batu', name: 'Batu Caves', lat: 3.2379, lon: 101.684, label: 'w' },
      { id: 'genting', name: 'Genting Highlands', lat: 3.4236, lon: 101.7932, label: 'e' },
    ],
    plan: [
      {
        title: 'Arrive, with Putrajaya on the way',
        text: "We meet you at Kuala Lumpur International Airport. On the way into the city, a tour of Putrajaya, Malaysia's administrative capital: the Putra Mosque, the Seri Wawasan Bridge and the Prime Minister's Office. Check in; the rest of the day is free.",
        stops: ['klia', 'putrajaya', 'kl'],
        stay: 'Kuala Lumpur',
      },
      {
        title: 'Kuala Lumpur city tour and Aquaria KLCC',
        text: "A half-day city tour: the King's Palace, the National Monument, Independence Square, and photo stops at the Petronas Twin Towers and KL Tower. Then Aquaria KLCC, and an evening free for shopping at Bukit Bintang.",
        stops: ['kl'],
        stay: 'Kuala Lumpur',
      },
      {
        title: 'Batu Caves and Genting Highlands',
        text: 'A full day out: the Batu Caves with the golden Murugan statue, then the cable car up to Genting Highlands for Sky Avenue, the theme parks and cool mountain air. Back to Kuala Lumpur in the evening.',
        stops: ['batu', 'genting', 'kl'],
        stay: 'Kuala Lumpur',
      },
      {
        title: 'Departure',
        text: 'Free time for last-minute shopping, depending on your flight, then the transfer to the airport.',
        stops: ['klia'],
      },
    ],
    notes: [
      'This plan uses a 4-star hotel in Kuala Lumpur with daily breakfast.',
      'The Genting cable car (both ways) and the Aquaria KLCC ticket are part of the plan.',
      "Malaysia's tourism tax is charged by the hotel for each room, each night.",
    ],
    photo: malaysiaPhoto,
    photoAlt: 'The skybridge between the Petronas Twin Towers in Kuala Lumpur, against a blue sky',
    credit: {
      author: 'Marcin Konsek',
      ...BY_SA_4,
      source: 'https://commons.wikimedia.org/wiki/File:2016_Kuala_Lumpur,_Petronas_Towers_(27).jpg',
    },
    video: { author: 'fifthplanett', source: 'https://pixabay.com/videos/kuala-lumpur-petronas-malaysia-279955/' },
    hub: 'kl',
    hubLabel: 's',
    destinations: ['malaysia'],
  },
  {
    slug: 'vietnam',
    name: 'Vietnam',
    title: 'Vietnam: Da Nang, Hoi An and Ba Na Hills',
    seoTitle: 'Vietnam Itinerary: Da Nang, Hoi An and Ba Na Hills',
    region: 'international',
    nights: 3,
    days: 4,
    summary:
      'The Marble Mountains and lantern-lit Hoi An, the Golden Bridge on Ba Na Hills, and a boat trip to Cham Island, from a base in Da Nang.',
    start: 'Da Nang airport',
    end: 'Da Nang airport',
    stops: [
      { id: 'danang', name: 'Da Nang', lat: 16.0544, lon: 108.2022, label: 'n' },
      { id: 'marble', name: 'Marble Mountains', lat: 16.0035, lon: 108.2635, label: 'e' },
      { id: 'hoian', name: 'Hoi An', lat: 15.8801, lon: 108.338, label: 'w' },
      { id: 'bana', name: 'Ba Na Hills', lat: 15.9977, lon: 107.9881, label: 'w' },
      { id: 'cuadai', name: 'Cua Dai Beach', lat: 15.8995, lon: 108.3768, label: 's', minor: true },
      { id: 'cham', name: 'Cham Island', lat: 15.95, lon: 108.51, label: 'n', labelSm: 's' },
    ],
    plan: [
      {
        title: 'Arrive: Marble Mountains and Hoi An',
        text: 'Private transfer from Da Nang airport to your hotel. Then the Marble Mountains, limestone hills with caves, pagodas and viewpoints, and the old town of Hoi An, a UNESCO World Heritage Site: lantern-lit streets, merchant houses, the Japanese Covered Bridge and local markets. Dinner in Hoi An.',
        stops: ['danang', 'marble', 'hoian', 'danang'],
        stay: 'Da Nang',
      },
      {
        title: 'Ba Na Hills and the Golden Bridge',
        text: 'A full day on Ba Na Hills: one of the longest cable car rides in the world, the Golden Bridge held up by giant stone hands, the French Village, gardens and Fantasy Park. Buffet lunch included.',
        stops: ['bana', 'danang'],
        stay: 'Da Nang',
      },
      {
        title: 'Cham Island',
        text: 'Along the coast to Cua Dai Beach, then a motorboat to Cham Island: the marine conservation area, Hai Tang Pagoda and the seafood market, with time to swim and snorkel before lunch on the beach.',
        stops: ['cuadai', 'cham', 'danang'],
        stay: 'Da Nang',
      },
      {
        title: 'Departure',
        text: 'Check out and transfer to Da Nang airport.',
        stops: ['danang'],
      },
    ],
    notes: [
      'We can include return flights from Kochi and the Vietnam tourist visa.',
      'This plan uses a 4-star hotel in Da Nang, with an English-speaking guide on the tours.',
      'Entry fees, the Ba Na Hills cable car and the Cham Island boat are part of the plan.',
    ],
    photo: vietnamPhoto,
    photoAlt: 'The Golden Bridge on Ba Na Hills, held up by two giant stone hands above green forest',
    credit: {
      author: 'DvTor8303',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
      source: 'https://commons.wikimedia.org/wiki/File:Golden_Bridge_at_Ba_Na_Hills_20250718.jpg',
    },
    video: { author: 'TuânPhạm', source: 'https://pixabay.com/videos/golden-bridge-bridge-bana-hills-184385/' },
    hub: 'danang',
    hubLabel: 'n',
  },
  {
    slug: 'lakshadweep-thinnakara',
    name: 'Lakshadweep with Thinnakara',
    short: 'Lakshadweep',
    title: 'Lakshadweep: Agatti, Thinnakara and Kalpitti',
    seoTitle: 'Lakshadweep Itinerary: Agatti and Thinnakara, 4 Days',
    group: 'lakshadweep',
    planName: 'Fixed departure: Thinnakara island and its sandbank',
    region: 'india',
    nights: 3,
    days: 4,
    summary:
      'A fixed-departure trip from a base on Agatti: a full day on Thinnakara island and its sandbank, then a glass-bottom boat and Kalpitti island.',
    start: 'Agatti airport',
    end: 'Agatti airport',
    stops: [
      { id: 'agatti', name: 'Agatti', lat: 10.8237, lon: 72.176, label: 'w' },
      { id: 'thinnakara', name: 'Thinnakara island', lat: 10.93, lon: 72.31, label: 'w' },
      { id: 'kalpitti', name: 'Kalpitti island', lat: 10.885, lon: 72.205, label: 'w' },
    ],
    plan: [
      {
        title: 'Arrive on Agatti',
        text: 'We meet you at Agatti airport and take you to your stay. After freshening up, a local tour of Agatti island with the museum and the beach. The evening is free.',
        stops: ['agatti'],
        stay: 'Agatti',
      },
      {
        title: 'Thinnakara island and the sandbank',
        text: 'A full-day boat trip to Thinnakara island, where the clear, shallow water has corals, turtles and bright fish. A packed lunch on the island, then the sandbank nearby, surrounded by turquoise lagoon, before returning to Agatti.',
        stops: ['thinnakara', 'agatti'],
        stay: 'Agatti',
      },
      {
        title: 'Glass-bottom boat and Kalpitti island',
        text: 'A glass-bottom boat ride; scuba diving is optional in the morning, at your own cost. After lunch, around 3 pm, a boat through the lagoon to Kalpitti island, then back to Agatti in the evening.',
        stops: ['kalpitti', 'agatti'],
        stay: 'Agatti',
      },
      {
        title: 'Departure',
        text: 'After breakfast, check out and transfer to Agatti airport.',
        stops: ['agatti'],
      },
    ],
    notes: [
      'Plastic is banned on the islands: no disposable bottles, bags or wrappers.',
      'Moving between islands needs permission; we plan the island visits for you.',
      'Book scuba diving or water sports early, as slots fill up.',
      'Flights to Agatti are separate; we can book them.',
    ],
    photo: lakshadweepPhoto,
    photoAlt: 'Coconut palms over a white beach and turquoise water on Agatti island, Lakshadweep',
    credit: {
      author: 'Asssagar',
      ...BY_SA_4,
      source: 'https://commons.wikimedia.org/wiki/File:Lakshadweep_-_Agatti_Islands.jpg',
    },
    hub: 'agatti',
    hubLabel: 'w',
  },
  {
    // From Fly Guide's "Lakshadweep package" quote (Island Escape)
    slug: 'lakshadweep-island-escape',
    name: 'Lakshadweep Island Escape',
    short: 'Lakshadweep',
    title: 'Lakshadweep Island Escape: Agatti, snorkelling and Kalpitti',
    seoTitle: 'Lakshadweep Island Escape: Agatti, 3 Nights, 4 Days',
    group: 'lakshadweep',
    planName: 'Snorkelling, kayaking and Kalpitti, with all meals',
    region: 'india',
    nights: 3,
    days: 4,
    summary:
      'Agatti island with snorkelling, kayaking, a glass-bottom boat and Kalpitti island, staying in a beach resort or a homestay with all meals.',
    start: 'Agatti airport',
    end: 'Agatti airport',
    stops: [
      { id: 'agatti', name: 'Agatti', lat: 10.8237, lon: 72.176, label: 'w' },
      { id: 'kalpitti', name: 'Kalpitti island', lat: 10.885, lon: 72.205, label: 'e' },
    ],
    plan: [
      {
        title: 'Arrive on Agatti',
        text: 'Our representative meets you at Agatti airport, with a welcome drink at the resort. After lunch, see Agatti: the beach, a walk around the island, the museum, and the eastern jetty, where the fishing boats go out and you can spot marine life.',
        stops: ['agatti'],
        stay: 'Agatti',
      },
      {
        title: 'Snorkelling and kayaking',
        text: 'A day in the water: shore snorkelling and coral-garden snorkelling to see the reef life, and kayaking across the clear lagoon. Scuba diving is optional, at your own cost.',
        stops: ['agatti'],
        stay: 'Agatti',
      },
      {
        title: 'Glass-bottom boat and Kalpitti island',
        text: 'A glass-bottom boat ride over the coral reef, then a visit to Kalpitti island.',
        stops: ['kalpitti', 'agatti'],
        stay: 'Agatti',
      },
      {
        title: 'Departure',
        text: 'Check out and transfer to Agatti airport.',
        stops: ['agatti'],
      },
    ],
    notes: [
      'The entry permit, all meals, the stay, sightseeing and a tour guide are included.',
      'Choose a beach resort or a homestay.',
      'Flights to Agatti, scuba diving and other water activities are separate; we can book the flights.',
      'Plastic is banned on the islands: no disposable bottles, bags or wrappers.',
    ],
    photo: lakshadweepPhoto,
    photoAlt: 'Coconut palms over a white beach and turquoise water on Agatti island, Lakshadweep',
    credit: {
      author: 'Asssagar',
      ...BY_SA_4,
      source: 'https://commons.wikimedia.org/wiki/File:Lakshadweep_-_Agatti_Islands.jpg',
    },
    hub: 'agatti',
    hubLabel: 'w',
  },
  {
    // From Fly Guide's "THAILAND PACKAGE" quote for a group of six
    slug: 'thailand-group-tour',
    name: 'Thailand group tour',
    short: 'Thailand',
    title: 'Thailand group tour: Pattaya, Alcazar show and Bangkok',
    seoTitle: 'Thailand Group Tour Itinerary: Pattaya and Bangkok, 4 Days',
    group: 'thailand',
    planName: 'For groups by van, with the Alcazar show',
    cardVideo: 'bangkok-skyline',
    region: 'international',
    nights: 3,
    days: 4,
    summary:
      'A group tour by van: the floating market, Tiger Park and the Alcazar show in Pattaya, Coral Island, then Safari World and a Bangkok temple tour.',
    start: 'Bangkok airport',
    end: 'Bangkok airport',
    stops: [
      { id: 'bkk', name: 'Bangkok airport', lat: 13.69, lon: 100.7501, label: 'e' },
      { id: 'floating', name: 'Floating market', lat: 12.868, lon: 100.904, label: 's', minor: true },
      { id: 'pattaya', name: 'Pattaya', lat: 12.9236, lon: 100.8825, label: 'e' },
      { id: 'coral', name: 'Coral Island (Koh Larn)', lat: 12.918, lon: 100.783, label: 'w' },
      { id: 'safari', name: 'Safari World', lat: 13.8604, lon: 100.7055, label: 'n' },
      { id: 'bangkok', name: 'Bangkok temples', lat: 13.7377, lon: 100.5135, label: 'w' },
    ],
    plan: [
      {
        title: 'Arrive in Bangkok, on to Pattaya: floating market, Tiger Park and the Alcazar show',
        text: 'We pick you up at Bangkok airport for the drive to Pattaya, visiting the floating market (entry and a 20-minute rowing boat) and Tiger Park (entry and tiger photos paid there). Check in around 2 pm, then the Alcazar cabaret show in the evening.',
        stops: ['bkk', 'floating', 'pattaya'],
        stay: 'Pattaya',
      },
      {
        title: 'Coral Island with lunch',
        text: 'After breakfast, a trip to Coral Island (Koh Larn) by shared van and shared speedboat, with lunch included. Water activities are paid there.',
        stops: ['coral', 'pattaya'],
        stay: 'Pattaya',
      },
      {
        title: 'To Bangkok: Safari World and Marine Park',
        text: 'Check out early for the drive to Bangkok and a day at Safari World and Marine Park, with an Indian lunch. Check in around 2 pm.',
        stops: ['safari', 'bangkok'],
        stay: 'Bangkok',
      },
      {
        title: 'Bangkok temple tour, then departure',
        text: 'After breakfast, check out and visit the Golden Temple and the Marble Temple, then on to Bangkok airport.',
        stops: ['bangkok', 'bkk'],
      },
    ],
    notes: [
      'Planned for groups: travel by van, with 3-star hotels such as Boutique City Hotel in Pattaya and Ecotel in Bangkok.',
      'Three breakfasts, two lunches and Thailand accident insurance are included.',
      'Safari World is closed on Mondays, so we plan the days around it.',
      'Flights and the Thailand visa are separate; we can arrange them.',
    ],
    photo: thailandPhoto,
    photoAlt: 'The white and orange temple buildings of Wat Arun in Bangkok, among trimmed trees',
    credit: {
      author: 'Diego Delso',
      ...BY_SA_3,
      source: 'https://commons.wikimedia.org/wiki/File:Templo_Wat_Arun,_Bangkok,_Tailandia,_2013-08-22,_DD_30.jpg',
    },
    video: { author: 'Seaderen', source: 'https://pixabay.com/videos/bangkok-thailand-cityscape-skyline-381015/', file: 'thailand' },
    hub: 'bangkok',
    hubLabel: 's',
    destinations: ['thailand'],
  },
  {
    // From Fly Guide's Munnar group trip from Mannarkad
    slug: 'munnar-group-trip',
    name: 'Munnar group trip',
    short: 'Munnar',
    title: 'Munnar group trip from Mannarkad',
    seoTitle: 'Munnar Group Trip from Mannarkad: 2 Days with Food',
    group: 'kerala',
    planName: 'Munnar in 2 days from Mannarkad, food and DJ included',
    cardVideo: 'munnar-tea',
    region: 'kerala',
    nights: 1,
    days: 2,
    summary:
      'An overnight trip from Mannarkad to Munnar: tea gardens, Mattupetty and Kundala dams, Eravikulam National Park, Kalvari Mount and Idukki Dam, with food, a tour manager and a DJ night.',
    start: 'Mannarkad, 10 pm the night before',
    end: 'Mannarkad, after dinner',
    stops: [
      { id: 'mannarkad', name: 'Mannarkad', lat: 10.9938, lon: 76.4614, label: 'w' },
      { id: 'munnar', name: 'Munnar', lat: 10.0889, lon: 77.0595, label: 'w' },
      { id: 'mattupetty', name: 'Mattupetty Dam', lat: 10.1063, lon: 77.1247, label: 'n', minor: true },
      { id: 'kundala', name: 'Kundala Dam', lat: 10.1426, lon: 77.1955, label: 'e', minor: true },
      { id: 'eravikulam', name: 'Eravikulam National Park', lat: 10.1922, lon: 77.0864, label: 'n' },
      { id: 'kalvari', name: 'Kalvari Mount', lat: 9.8315, lon: 77.0337, label: 'e' },
      { id: 'idukki', name: 'Idukki Dam', lat: 9.8432, lon: 76.9762, label: 'w' },
    ],
    plan: [
      {
        title: 'Overnight to Munnar: tea, dams, Echo Point and Gap Road',
        text: 'Leave Mannarkad at 10 pm and travel overnight to Munnar. After freshening up, see a tea research centre and tea factory, Mattupetty Dam and Kundala Dam, then lunch, Echo Point and Gap Road. Check in at the resort, with a pool and rain dance.',
        stops: ['mannarkad', 'munnar', 'mattupetty', 'kundala', 'munnar'],
        stay: 'Resort in Munnar',
      },
      {
        title: 'Eravikulam, Kalvari Mount and Idukki Dam, then home',
        text: 'After breakfast, Eravikulam National Park and Kalvari Mount, then lunch and the Idukki Dam park, with a DJ. Back to Mannarkad, with dinner on the way.',
        stops: ['eravikulam', 'kalvari', 'idukki', 'mannarkad'],
      },
    ],
    notes: [
      'Included: transport (with tolls, parking and permits), all meals, refreshments, entry fees, a tour manager and the DJ.',
      'Meals: Kerala breakfasts such as appam, idiyappam and poori with curry, chicken biryani for lunch, and chapati or porotta with alfaham or chicken for dinner.',
      'Not included: camera fees, extra activities, auto rides and tips.',
      'Eravikulam National Park is open from 9:30 am to 5:30 pm.',
    ],
    photo: keralaPhoto,
    photoAlt: 'Rolling green tea gardens in the hills of Munnar, Kerala',
    credit: { author: 'Joydeep Chakraborty', ...BY_SA_4, source: 'https://commons.wikimedia.org/wiki/File:Munnar_tea_garden_Nov-2026_1.jpg' },
    video: { author: 'RAHULKUMAR R', source: 'https://www.pexels.com/video/aerial-view-of-verdant-tea-plantations-in-munnar-38253161/' },
    hub: 'munnar',
    destinations: ['munnar'],
  },
  {
    slug: 'kochi-day-trip',
    name: 'Kochi day trip',
    short: 'Kochi',
    title: 'Kochi in a day: Water Metro, Marine Drive and Fort Kochi',
    seoTitle: 'Kochi Day Trip from Pazhayannur, Thrissur',
    region: 'kerala',
    nights: 0,
    days: 1,
    summary:
      'A one-day trip from Pazhayannur: the Kochi Water Metro, Marine Drive, Fort Kochi and the beach, with breakfast, lunch and evening tea.',
    start: 'Ambalanada, Pazhayannur, 5:30 am',
    end: 'Pazhayannur, around 10:30 pm',
    stops: [
      { id: 'pazhayannur', name: 'Pazhayannur', lat: 10.665, lon: 76.425, label: 'e' },
      { id: 'kochi', name: 'Water Metro and Marine Drive', lat: 9.982, lon: 76.276, label: 'e', labelSm: 'ne' },
      { id: 'fortkochi', name: 'Fort Kochi and the beach', lat: 9.965, lon: 76.242, label: 'w', labelSm: 'se' },
    ],
    plan: [
      {
        title: 'A day in Kochi',
        text: 'Pickup at 5:30 am from Ambalanada, Pazhayannur. Breakfast on the way, a ride on the Kochi Water Metro around 10 am, then Marine Drive. Lunch at 1 pm, Fort Kochi in the afternoon and the beach at about 4:30 pm. Back in Pazhayannur at about 10:30 pm.',
        stops: ['pazhayannur', 'kochi', 'fortkochi', 'pazhayannur'],
      },
    ],
    notes: [
      'Pickup and drop at Ambalanada, Pazhayannur, in a non-AC vehicle.',
      'Breakfast, lunch, and evening tea with snacks are included.',
      'Ask us on WhatsApp for the next date.',
    ],
    photo: kochiPhoto,
    photoAlt: 'Chinese fishing nets on wooden frames along the shore at Fort Kochi',
    credit: {
      author: 'Ingo Mehling',
      ...BY_SA_4,
      source: 'https://commons.wikimedia.org/wiki/File:Chinese_Fishing_Nets_-_3.jpg',
    },
    video: { author: 'The-Anh Pham', source: 'https://www.pexels.com/video/serene-fishing-nets-at-kochi-waterfront-38791001/' },
    hub: 'fortkochi',
    hubLabel: 'w',
  },
];

// Display order: most-asked first
const ORDER = [
  'kashmir',
  'explore-kerala',
  'munnar-group-trip',
  'dubai',
  'thailand-pattaya-bangkok',
  'thailand-group-tour',
  'europe',
  'malaysia',
  'vietnam',
  'lakshadweep-thinnakara',
  'lakshadweep-island-escape',
  'goa',
  'varanasi-prayagraj-ayodhya',
  'hyderabad',
  'bangalore',
  'kochi-day-trip',
];
itineraries.sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

// ---------- Places with more than one plan ----------
// Each gets a page at /itineraries/<slug>/ listing its plans (src/components/ItineraryGroupPage.astro).
// Its plans name it in their `group` field.

export interface ItineraryGroup {
  slug: string;
  name: string;
  title: string;
  seoTitle: string;
  summary: string;
  /** Looping clip behind the page title on large screens (a file in public/videos/itineraries) */
  video?: ItineraryVideo;
}

export const itineraryGroups: ItineraryGroup[] = [
  {
    slug: 'kerala',
    name: 'Kerala',
    title: 'Kerala: choose your plan',
    seoTitle: 'Kerala Itineraries: Munnar, Thekkady, Alleppey and Group Trips',
    summary:
      'A full Kerala tour from Kochi, with tea hills, spice gardens and a houseboat night, or a short Munnar group trip from Mannarkad.',
    video: { author: 'anijom', source: 'https://pixabay.com/videos/mountain-kerala-nature-landscape-304786/', file: 'explore-kerala' },
  },
  {
    slug: 'thailand',
    name: 'Thailand',
    title: 'Thailand: choose your plan',
    seoTitle: 'Thailand Itineraries: Pattaya and Bangkok Plans',
    summary:
      'Two ways to see Pattaya and Bangkok in four days: by private car, or as a group by van with the Alcazar show.',
    video: { author: 'Seaderen', source: 'https://pixabay.com/videos/bangkok-thailand-cityscape-skyline-381015/', file: 'thailand' },
  },
  {
    slug: 'lakshadweep',
    name: 'Lakshadweep',
    title: 'Lakshadweep: choose your plan',
    seoTitle: 'Lakshadweep Itineraries: Agatti, Thinnakara and Kalpitti',
    summary:
      'Two ways to see the lagoons from a base on Agatti: a fixed departure with a day on Thinnakara island, or an island escape with snorkelling and kayaking.',
  },
];

/** Where each plan-card clip (public/videos/cards) came from, for the Credits page */
export const cardVideoCredits: Record<string, ItineraryVideo> = {
  'bangkok-temple': { author: 'Napong', source: 'https://pixabay.com/videos/synagogue-temple-building-beauty-260376/' },
  'bangkok-skyline': { author: 'Seaderen', source: 'https://pixabay.com/videos/bangkok-thailand-cityscape-skyline-381015/' },
  'munnar-tea': { author: 'RAHULKUMAR R', source: 'https://www.pexels.com/video/aerial-view-of-verdant-tea-plantations-in-munnar-38253161/' },
  'kerala-hills': { author: 'anijom', source: 'https://pixabay.com/videos/mountain-kerala-nature-landscape-304786/' },
};

export const groupPlans = (slug: string) => itineraries.filter((it) => it.group === slug);
export const groupUrl = (g: ItineraryGroup) => `/itineraries/${g.slug}/`;
export const groupBySlug = (slug: string) => itineraryGroups.find((g) => g.slug === slug);

/** One entry per place, in the itinerary order: places with several plans appear once, as their group */
export type Listing =
  | { kind: 'plan'; it: Itinerary }
  | { kind: 'group'; group: ItineraryGroup; plans: Itinerary[]; it: Itinerary };

export function listings(): Listing[] {
  const out: Listing[] = [];
  const done = new Set<string>();
  for (const it of itineraries) {
    if (!it.group) {
      out.push({ kind: 'plan', it });
      continue;
    }
    if (done.has(it.group)) continue;
    done.add(it.group);
    const group = groupBySlug(it.group);
    if (!group) throw new Error(`Itinerary "${it.slug}" names an unknown group "${it.group}"`);
    out.push({ kind: 'group', group, plans: groupPlans(it.group), it });
  }
  return out;
}

export const listingUrl = (l: Listing) => (l.kind === 'group' ? groupUrl(l.group) : itineraryUrl(l.it));
export const listingName = (l: Listing) => (l.kind === 'group' ? l.group.name : l.it.name);

/** "3 nights, 4 days" for one plan; "1 to 5 nights" style range for a place with several */
export function listingLength(l: Listing) {
  if (l.kind === 'plan') return nightsDays(l.it);
  const days = l.plans.map((p) => p.days);
  const lo = Math.min(...days);
  const hi = Math.max(...days);
  return lo === hi ? `${lo} days` : `${lo} to ${hi} days`;
}

// ---------- Helpers ----------

export const itineraryUrl = (it: Itinerary) => `/itineraries/${it.slug}/`;

export const nightsDays = (it: Itinerary) =>
  it.nights === 0
    ? 'Day trip'
    : `${it.nights} ${it.nights === 1 ? 'night' : 'nights'}, ${it.days} ${it.days === 1 ? 'day' : 'days'}`;

export const stopById = (it: Itinerary, id: string) => {
  const s = it.stops.find((x) => x.id === id);
  if (!s) throw new Error(`Itinerary "${it.slug}" has no place with id "${id}"`);
  return s;
};

/** Main places in the order they are first visited */
export function routeNames(it: Itinerary) {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const day of it.plan)
    for (const id of day.stops) {
      const s = stopById(it, id);
      if (s.minor || seen.has(id)) continue;
      seen.add(id);
      names.push(s.name.replace(/ airport$/, ''));
    }
  return names;
}

/** Travel legs between consecutive places, tagged with the day they happen */
export function routeLegs(it: Itinerary) {
  const legs: { from: string; to: string; day: number }[] = [];
  let prev: string | null = null;
  it.plan.forEach((day, i) => {
    for (const id of day.stops) {
      stopById(it, id);
      if (prev && prev !== id) legs.push({ from: prev, to: id, day: i + 1 });
      prev = id;
    }
  });
  return legs;
}

/** The days on which each place is visited */
export function stopDays(it: Itinerary) {
  const days = new Map<string, number[]>();
  it.plan.forEach((day, i) => {
    for (const id of day.stops) {
      const list = days.get(id) ?? [];
      if (!list.includes(i + 1)) list.push(i + 1);
      days.set(id, list);
    }
  });
  return days;
}

/** WhatsApp message with this itinerary's details */
export function enquiryMessage(it: Itinerary, pageUrl: string) {
  return [
    `Hi Fly Guide, I'm interested in your ${it.name} itinerary (${nightsDays(it)}).`,
    `Route: ${routeNames(it).join(' > ')}`,
    '',
    ...it.plan.map((d, i) => `Day ${i + 1}: ${d.title}`),
    '',
    'Travel dates: ',
    'Number of travellers (adults / children): ',
    '',
    pageUrl,
  ].join('\n');
}
