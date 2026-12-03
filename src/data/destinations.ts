export type Region = 'international' | 'india' | 'kerala';

export const regionLabels: Record<Region, string> = {
  international: 'International',
  india: 'Across India',
  kerala: 'Kerala',
};

export interface Destination {
  slug: string;
  name: string;
  /** Optional custom page title for search results */
  seoTitle?: string;
  region: Region;
  country: string;
  places: string[];
  /** Airport code shown on the departure board, if the trip starts with a flight */
  code?: string;
  boardCity?: string;
  summary: string;
  intro: string;
  highlights: { title: string; text: string }[];
  bestTime: string;
  gettingThere: string;
  goodFor: string[];
  /** File name in src/assets/gallery */
  photo?: string;
  photoAlt?: string;
  photoPosition?: string;
  tripNote?: string;
  faqs: { q: string; a: string }[];
}

export const destinations: Destination[] = [
  {
    slug: 'malaysia',
    name: 'Malaysia',
    region: 'international',
    country: 'Malaysia',
    places: ['Kuala Lumpur', 'Genting Highlands', 'Putrajaya', 'Langkawi'],
    code: 'KUL',
    boardCity: 'KUALA LUMPUR',
    summary:
      "Kuala Lumpur's city sights, the cool air of Genting Highlands and the beaches of Langkawi, planned as one family-friendly trip.",
    intro:
      'Malaysia is one of the easiest international holidays from Kerala: the flights are short, the food is familiar, and the trip works as well for grandparents as it does for children. We put the flights, hotels, transfers and daily sightseeing together so the whole family travels on one plan.',
    highlights: [
      { title: 'Kuala Lumpur', text: 'The Petronas Twin Towers, Batu Caves, Merdeka Square and evening food streets.' },
      { title: 'Genting Highlands', text: 'A cable car ride up to the cool hilltop resort, with theme parks and shopping.' },
      { title: 'Putrajaya', text: "Malaysia's planned capital, with the pink-domed Putra Mosque and lakeside drives." },
      { title: 'Langkawi', text: 'Beaches, island-hopping boat trips and the Langkawi Sky Bridge.' },
    ],
    bestTime:
      'Malaysia is warm and humid all year, with short tropical showers. Kuala Lumpur is fine to visit in any month; December to March is the driest stretch for Langkawi.',
    gettingThere: 'We book flights from Kochi (COK) and other Kerala airports to Kuala Lumpur (KUL), and onward to Langkawi if it is on your plan.',
    goodFor: ['Families', 'Couples', 'Friends'],
    photo: 'malaysia-sajeer-family.jpg',
    photoAlt: 'Sajeer and family, happy customers of Fly Guide Travel and Tours, after their Malaysia trip',
    photoPosition: '50% 55%',
    tripNote: 'Sajeer and family travelled to Malaysia with us.',
    faqs: [
      {
        q: 'Is Malaysia a good choice for a family trip from Kerala?',
        a: 'Yes. Kuala Lumpur, Genting Highlands and Langkawi suit all ages, and the travel time from Kerala is short. The Sajeer family trip we arranged covered flights, hotels and daily tours.',
      },
      {
        q: 'Can you book the Malaysia flights and hotels together?',
        a: 'Yes. We can book flights, hotels, airport transfers and sightseeing as one package, or only the part you need.',
      },
    ],
  },
  {
    slug: 'thailand',
    name: 'Thailand',
    region: 'international',
    country: 'Thailand',
    places: ['Bangkok', 'Pattaya', 'Phuket', 'Krabi'],
    code: 'BKK',
    boardCity: 'BANGKOK',
    summary: "Bangkok's temples and markets, Pattaya's beaches, or the islands around Phuket and Krabi.",
    intro:
      'Thailand works for a short friends trip as well as a longer holiday. Most first visits combine Bangkok with Pattaya; if you want islands, we plan Phuket or Krabi instead. Tell us how many days you have and we will suggest a route that fits.',
    highlights: [
      { title: 'Bangkok', text: 'The Grand Palace, Wat Arun, river boats on the Chao Phraya and the night markets.' },
      { title: 'Pattaya', text: 'Beaches, a day trip to Coral Island and evening shows.' },
      { title: 'Phuket and Krabi', text: 'Boat trips to the Phi Phi islands, longtail boats and limestone cliffs.' },
      { title: 'Food and shopping', text: 'Street food, floating markets and malls for every budget.' },
    ],
    bestTime:
      'November to February is cool and dry across most of Thailand. March to May is hot, and June to October is the monsoon season.',
    gettingThere: 'We book flights from Kerala to Bangkok and onward flights to Phuket or Krabi.',
    goodFor: ['Friends', 'Couples', 'Families'],
    photo: 'thailand-arrival.jpg',
    photoAlt: 'Three travellers with their bags outside the airport on arrival in Thailand',
    photoPosition: '50% 40%',
    tripNote: 'A group of friends landing in Thailand for a trip we arranged.',
    faqs: [
      {
        q: 'How many days do I need for Thailand?',
        a: 'Five to six days covers Bangkok and Pattaya. Add three or four days if you want to include Phuket or Krabi.',
      },
      {
        q: 'Do you plan Thailand trips for groups of friends?',
        a: 'Yes. We book flights, hotels and transfers for the whole group and share one plan with everyone.',
      },
    ],
  },
  {
    slug: 'egypt',
    name: 'Egypt',
    region: 'international',
    country: 'Egypt',
    places: ['Cairo', 'Giza', 'Luxor', 'Aswan'],
    code: 'CAI',
    boardCity: 'CAIRO',
    summary: 'The Pyramids of Giza, the museums of Cairo and a cruise along the Nile between Luxor and Aswan.',
    intro:
      'Egypt is a trip people plan for years. Standing next to the Great Pyramid is as big as it looks in photos. We plan the flights through a convenient connection, the hotels in Cairo, and the Nile section if you want to see Luxor and Aswan.',
    highlights: [
      { title: 'Giza', text: 'The Great Pyramid, the other pyramids of the Giza plateau and the Sphinx.' },
      { title: 'Cairo', text: 'The Grand Egyptian Museum, Khan el-Khalili bazaar and the mosques of Islamic Cairo.' },
      { title: 'Luxor', text: 'Karnak Temple, Luxor Temple and the tombs of the Valley of the Kings.' },
      { title: 'The Nile', text: 'A cruise between Luxor and Aswan, stopping at riverside temples.' },
    ],
    bestTime:
      'October to April, when days are warm rather than hot. Summer in Luxor and Aswan is very hot.',
    gettingThere: 'Flights from Kerala to Cairo (CAI) usually connect through a Gulf hub. We compare the connections and book the one that suits you.',
    goodFor: ['Friends', 'Couples', 'History lovers'],
    photo: 'egypt-giza-pyramids.jpg',
    photoAlt: 'A group of friends taking a selfie in front of the Great Pyramid of Giza, Egypt',
    photoPosition: '50% 35%',
    tripNote: 'Friends at the Great Pyramid of Giza on a trip we arranged.',
    faqs: [
      {
        q: 'When is the best time to visit Egypt?',
        a: 'October to April. The weather is comfortable for walking around the pyramids and temples. Summers are very hot, especially in Luxor and Aswan.',
      },
      {
        q: 'Can you include a Nile cruise in an Egypt trip?',
        a: 'Yes. Tell us how many days you have and we will plan Cairo and Giza, with a Luxor to Aswan cruise if it fits.',
      },
    ],
  },
  {
    slug: 'maldives',
    name: 'Maldives',
    region: 'international',
    country: 'Maldives',
    places: ['Malé', 'Resort islands', 'Maafushi'],
    code: 'MLE',
    boardCity: 'MALE',
    summary: 'Island resorts, clear lagoons and reef snorkelling, close to Kerala.',
    intro:
      'The Maldives is close to Kerala, so it suits a short break as well as a honeymoon. You can stay at a resort island, or on a local island like Maafushi for a lower budget. We book the flights, the stay and the boat or seaplane transfer from the airport.',
    highlights: [
      { title: 'Resort islands', text: 'Beach and water villas on private islands, with meals included on many plans.' },
      { title: 'Snorkelling and diving', text: 'House reefs, turtle spotting and boat trips to dive sites.' },
      { title: 'Local islands', text: 'Guesthouses on islands like Maafushi, for a lower-cost stay.' },
      { title: 'Sandbanks and sunsets', text: 'Boat trips to sandbanks and sunset cruises.' },
    ],
    bestTime:
      'December to April is the dry season with calm seas. May to November is wetter, but stays are often cheaper.',
    gettingThere: "Malé's Velana International Airport (MLE) is close to Kerala. Resorts transfer guests from the airport by speedboat or seaplane.",
    goodFor: ['Couples', 'Honeymoon', 'Friends'],
    tripNote: 'Our travellers have shared videos from their Maldives trip.',
    faqs: [
      {
        q: 'Is the Maldives only for luxury budgets?',
        a: 'No. Resort islands cost more, but local islands such as Maafushi have guesthouses at lower prices. Tell us your budget and we will suggest options.',
      },
      {
        q: 'How do I get from Malé airport to the resort?',
        a: 'Resorts near Malé use speedboats; resorts further away use seaplanes or a domestic flight and boat. We book the transfer along with your stay.',
      },
    ],
  },
  {
    slug: 'delhi-agra-varanasi',
    name: 'Delhi, Agra and Varanasi',
    seoTitle: 'Delhi, Agra and Varanasi Tours from Kerala',
    region: 'india',
    country: 'India',
    places: ['Delhi', 'Agra', 'Varanasi', 'Sarnath'],
    code: 'DEL',
    boardCity: 'DELHI',
    summary: "Delhi's monuments, the Taj Mahal at Agra and the ghats of Varanasi, on a route our Kerala group tours have travelled.",
    intro:
      'We have taken large groups from Kerala on this north India route. It covers the capital, the Taj Mahal and the ghats of Varanasi in one trip. For groups we plan the flights, trains or coaches, hotels and meals, so everyone moves together on one schedule.',
    highlights: [
      { title: 'Delhi', text: 'The Red Fort, Qutub Minar, India Gate and Jama Masjid.' },
      { title: 'Agra', text: 'The Taj Mahal and Agra Fort.' },
      { title: 'Varanasi', text: 'The evening Ganga aarti at Dashashwamedh Ghat, a sunrise boat ride and Kashi Vishwanath Temple.' },
      { title: 'Sarnath', text: 'Where the Buddha gave his first sermon, a short drive from Varanasi.' },
    ],
    bestTime:
      'October to March. December and January are cold, and morning fog can delay trains and flights.',
    gettingThere: 'Fly from Kochi to Delhi (DEL), travel to Agra by road or train, then continue to Varanasi (VNS) by flight or train.',
    goodFor: ['Large groups', 'Senior citizens', 'Families'],
    photo: 'north-india-agra-group-tour.jpg',
    photoAlt: 'A large Kerala tour group in matching orange caps at the great gate of the Taj Mahal, Agra',
    photoPosition: '50% 60%',
    tripNote: 'A Kerala group at the Taj Mahal gate, on our Kerala to Delhi and Varanasi tour.',
    faqs: [
      {
        q: 'Do you run group tours from Kerala to Delhi, Agra and Varanasi?',
        a: 'Yes. We have taken large groups from Kerala on this route, with travel, hotels and sightseeing planned for everyone together.',
      },
      {
        q: 'Is this tour suitable for senior citizens?',
        a: 'Yes. We plan the pace, hotels and transport with older travellers in mind. Tell us about any special needs when you enquire.',
      },
    ],
  },
  {
    slug: 'jaipur-udaipur',
    name: 'Jaipur and Udaipur',
    region: 'india',
    country: 'India',
    places: ['Jaipur', 'Udaipur'],
    code: 'JAI',
    boardCity: 'JAIPUR',
    summary: "Jaipur's forts and palaces and Udaipur's lakes, two of Rajasthan's best-known cities in one trip.",
    intro:
      "Rajasthan is colour, forts and food. Jaipur gives you the big palaces and bazaars; Udaipur slows things down with lake views. It's a favourite with groups of friends and young families, and we plan the road journey between the two cities.",
    highlights: [
      { title: 'Jaipur', text: 'Amber Fort, Hawa Mahal, City Palace and Jantar Mantar.' },
      { title: 'Udaipur', text: 'A boat ride on Lake Pichola, the City Palace and Saheliyon ki Bari garden.' },
      { title: 'Bazaars', text: "Jaipur's markets for textiles, jewellery and handicrafts." },
      { title: 'Rajasthani food', text: 'Dal baati churma, kachori and thalis.' },
    ],
    bestTime: 'October to March. Summers in Rajasthan are very hot.',
    gettingThere: 'Fly from Kochi to Jaipur (JAI) or Udaipur (UDR); the two cities are connected by road.',
    goodFor: ['Friends', 'Families', 'Groups'],
    photo: 'jaipur-udaipur-group-trip.jpg',
    photoAlt: 'A group of young travellers posing in front of their tour van on a Jaipur and Udaipur trip',
    photoPosition: '50% 50%',
    tripNote: 'A group on the road during their Jaipur and Udaipur trip.',
    faqs: [
      {
        q: 'How many days do I need for Jaipur and Udaipur?',
        a: 'Five to six days is comfortable for both cities, including the drive between them.',
      },
    ],
  },
  {
    slug: 'goa',
    name: 'Goa',
    region: 'india',
    country: 'India',
    places: ['North Goa', 'South Goa', 'Old Goa'],
    code: 'GOI',
    boardCity: 'GOA',
    summary: 'Beaches, scuba diving and water sports, Old Goa churches and Goan food.',
    intro:
      'Goa is the classic friends trip from Kerala. Choose North Goa for busy beaches and nightlife, South Goa for quieter sands, and add a scuba session or water sports if the sea is open. We book the travel, stay and activities.',
    highlights: [
      { title: 'Beaches', text: 'Baga, Calangute and Anjuna in the north; Palolem and Colva in the south.' },
      { title: 'Scuba and water sports', text: 'Beginner scuba dives, parasailing and jet skis in season.' },
      { title: 'Old Goa', text: 'The Basilica of Bom Jesus and Se Cathedral.' },
      { title: 'Forts and food', text: 'Fort Aguada, Chapora Fort, and Goan fish curry.' },
    ],
    bestTime:
      'November to February is dry and pleasant. Water sports usually pause during the June to September monsoon.',
    gettingThere: 'Goa has two airports, Dabolim (GOI) and Manohar International at Mopa (GOX). Trains from Kerala run along the Konkan line.',
    goodFor: ['Friends', 'Couples', 'College groups'],
    photo: 'goa-beach-friends.jpg',
    photoAlt: 'Five friends standing together on a beach in Goa',
    photoPosition: '50% 30%',
    tripNote: 'Friends on the beach in Goa.',
    faqs: [
      {
        q: 'Can you include scuba diving in a Goa trip?',
        a: 'Yes, during the season when the sea is open (usually October to May). We book it with a dive operator as part of your plan.',
      },
    ],
  },
  {
    slug: 'munnar',
    name: 'Munnar',
    region: 'kerala',
    country: 'India',
    places: ['Munnar', 'Eravikulam', 'Mattupetty', 'Top Station'],
    summary: 'Tea estates, misty hills and Eravikulam National Park in the high ranges of Idukki.',
    intro:
      'Munnar is the easy hill escape from Thrissur: rolling tea gardens, cool weather and viewpoints at every bend. We arrange the stay and the vehicle for families, friends and groups.',
    highlights: [
      { title: 'Tea estates', text: 'Walks through the tea gardens and a visit to the tea museum.' },
      { title: 'Eravikulam National Park', text: 'Home of the Nilgiri tahr, with views of Anamudi peak.' },
      { title: 'Mattupetty and Echo Point', text: 'Lakes and dam views on the road to Top Station.' },
      { title: 'Top Station', text: 'A viewpoint at the Kerala and Tamil Nadu border.' },
    ],
    bestTime: 'September to March for clear, cool days. June to August is lush but very wet.',
    gettingThere: 'Munnar is a road trip from Thrissur. We arrange a vehicle with a driver for your group.',
    goodFor: ['Friends', 'Families', 'Couples'],
    photo: 'munnar-friends-trip.jpg',
    photoAlt: 'Six friends standing on a grassy slope in the hills of Munnar',
    photoPosition: '50% 60%',
    tripNote: 'Friends on a Munnar trip with us.',
    faqs: [
      {
        q: 'How many days do I need for Munnar?',
        a: 'Two nights covers the main sights. Add a night if you want a slower trip or a stop at Thekkady.',
      },
    ],
  },
  {
    slug: 'wayanad',
    name: 'Wayanad',
    region: 'kerala',
    country: 'India',
    places: ['Kalpetta', 'Edakkal Caves', 'Banasura Sagar', 'Chembra Peak'],
    summary: 'Green hills, caves, dams and treks in north Kerala.',
    intro:
      'Wayanad suits groups who want a bit of adventure with their hill station: caves, treks and riverside stays. Some trails and parks close for parts of the year, so we check what is open before you travel.',
    highlights: [
      { title: 'Edakkal Caves', text: 'Ancient rock carvings, reached by a short climb.' },
      { title: 'Banasura Sagar Dam', text: 'Boating on the reservoir and views of the surrounding hills.' },
      { title: 'Chembra Peak', text: 'A trek to the heart-shaped lake, when the trail is open.' },
      { title: 'Wildlife', text: 'Jeep safaris at Muthanga and Tholpetty wildlife sanctuaries.' },
    ],
    bestTime: 'October to May. The monsoon is beautiful but some trails and parks close.',
    gettingThere: 'Wayanad is reached by road from Kozhikode through the Thamarassery ghat road.',
    goodFor: ['Friends', 'College groups', 'Families'],
    photo: 'wayanad-friends-trip.jpg',
    photoAlt: 'A group of nine friends giving thumbs up by the river in Wayanad',
    photoPosition: '50% 55%',
    tripNote: 'Friends on a Wayanad trip with us.',
    faqs: [
      {
        q: 'Is Wayanad good for a group trip?',
        a: 'Yes. Wayanad has resorts and homestays that suit groups, plus treks and caves for a full day out.',
      },
    ],
  },
  {
    slug: 'kumarakom',
    name: 'Kumarakom houseboats',
    seoTitle: 'Kumarakom Houseboat Cruises from Thrissur',
    region: 'kerala',
    country: 'India',
    places: ['Kumarakom', 'Vembanad Lake'],
    summary: 'Houseboat cruises on Vembanad Lake, with Kerala lunch served on board.',
    intro:
      'A houseboat day on Vembanad Lake is one of the best ways to spend time together in Kerala. We book double-decker boats for large groups, with a Kerala lunch on board, and overnight houseboats for families and couples.',
    highlights: [
      { title: 'Houseboat cruises', text: 'Day cruises and overnight stays on Vembanad Lake.' },
      { title: 'Lunch on board', text: 'Kerala meals served while you cruise, for small or large groups.' },
      { title: 'Kumarakom Bird Sanctuary', text: 'Migratory birds along the lake shore.' },
      { title: 'Village life', text: 'Canals, paddy fields and lakeside villages.' },
    ],
    bestTime: 'September to March. The bird sanctuary is busiest with migratory birds from November to February.',
    gettingThere: 'Kumarakom is near Kottayam and is reached by road. We arrange transport for groups.',
    goodFor: ['Large groups', 'Families', 'Senior citizens'],
    photo: 'kumarakom-houseboat-group.jpg',
    photoAlt: 'A large group having lunch at a long table on a Kumarakom houseboat',
    photoPosition: '50% 60%',
    tripNote: 'A group lunch on board a Kumarakom houseboat.',
    faqs: [
      {
        q: 'Can you book a houseboat for a large group?',
        a: 'Yes. Large double-decker houseboats seat big groups for a day cruise with lunch. Tell us your group size and date.',
      },
    ],
  },
];

export const getDestination = (slug: string) => destinations.find((d) => d.slug === slug);
