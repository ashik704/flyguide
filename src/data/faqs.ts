import { business, fullAddress, listAnd } from '../config/site';

const [ajmal, siyad] = business.phones;
const areas = listAnd(business.serviceAreas);

export const generalFaqs = [
  {
    q: 'How do I book a flight ticket with Fly Guide Travel and Tours?',
    a: `Send your route, travel dates and number of travellers on WhatsApp, call ${ajmal.display} or ${siyad.display}, or visit our office in Pazhayannur, Thrissur. We share fare options, and once you choose one we book it and send you the e-ticket.`,
  },
  {
    q: 'Where is the Fly Guide Travel and Tours office?',
    a: `Our office is at ${fullAddress}, India.`,
  },
  {
    q: 'Do you serve travellers in Palakkad, Pattambi, Ottapalam, Shoranur and Cherpulassery?',
    a: `Yes. Our office is in Pazhayannur, Thrissur, and we book flights and holidays for travellers in ${areas}, and anywhere else in Kerala. You do not need to visit the office: send your plan on WhatsApp or call ${ajmal.display} or ${siyad.display}, and we share options and send the e-ticket to your phone.`,
  },
  {
    q: 'Which airport should I fly from if I live in Palakkad or Thrissur district?',
    a: 'Travellers from Thrissur and Palakkad districts usually fly from Kochi (COK), Kozhikode (CCJ) or Coimbatore (CJB). Tell us your town and travel dates, and we will check fares from the airports that suit you.',
  },
  {
    q: 'Which airports can you book flights from?',
    a: 'We book flights from any airport in India, including Kochi (COK), Kozhikode (CCJ), Kannur (CNN) and Thiruvananthapuram (TRV), to domestic and international destinations.',
  },
  {
    q: 'Do you arrange group tours?',
    a: 'Yes. We plan trips for families, friends, colleagues and large groups. Recent group trips include Kerala to Delhi, Agra and Varanasi, Jaipur and Udaipur, and Kumarakom houseboat cruises.',
  },
  {
    q: 'Which international holidays do you plan?',
    a: 'Our travellers have recently visited Malaysia, Thailand, Egypt and the Maldives with us. Ask us about any other country and we will plan it.',
  },
  {
    q: 'Can you book only part of a trip, like just the flight or the hotel?',
    a: 'Yes. You can book only a flight, only a hotel, or a full package with flights, hotels, transfers and sightseeing.',
  },
  {
    q: 'How can I contact Fly Guide Travel and Tours?',
    a: `Call Ajmal on ${ajmal.display} or Siyad on ${siyad.display}, send us a WhatsApp message, or email ${business.email}.`,
  },
];
