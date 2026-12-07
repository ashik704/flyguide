// Sends the trip form's details to Fly Guide by email (functions/api/lead.ts) when a visitor presses
// "Send on WhatsApp" or "Send by email", in case they never press Send in WhatsApp. Best effort: a failure
// is never shown to the visitor, and nothing is sent until the email service is set up (README).

export interface Enquiry {
  trip: string;
  from: string;
  to: string;
  date: string;
  ret: string;
  adults: number;
  children: number;
  infants: number;
  /** cabin class, empty for holidays */
  cabin: string;
  name: string;
  phone: string;
  notes: string;
  page: string;
}

export function sendLead(enquiry: Enquiry) {
  try {
    fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // "website" is a hidden trap for bots and must stay empty
      body: JSON.stringify({ ...enquiry, website: '' }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
