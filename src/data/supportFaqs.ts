export const FAQ_CATEGORIES = [
  'Bookings',
  'Payments',
  'Cancellations',
  'Travel Documents',
  'Hotels',
  'Flights',
] as const;

export type SupportFaqCategory = (typeof FAQ_CATEGORIES)[number];

export interface SupportFaq {
  id: string;
  category: SupportFaqCategory;
  question: string;
  answer: string;
}

export const SUPPORT_FAQS: SupportFaq[] = [
  {
    id: 'booking-process',
    category: 'Bookings',
    question: 'How do I start planning a trip?',
    answer: 'Send an enquiry with your destination, dates, party size and interests. A travel advisor can then prepare a tailored proposal. The forms on this demo site do not submit bookings or contact a live advisor.',
  },
  {
    id: 'booking-confirmation',
    category: 'Bookings',
    question: 'Does sending an enquiry confirm a reservation?',
    answer: 'No. An enquiry is only a request. A reservation is confirmed only after the supplier verifies availability and you receive written confirmation and terms.',
  },
  {
    id: 'booking-changes',
    category: 'Bookings',
    question: 'Can I customise a package or change my dates?',
    answer: 'Yes. Packages are starting points for a conversation. Share the dates, accommodation style and experiences you prefer so an advisor can prepare a revised itinerary and quote.',
  },
  {
    id: 'payment-methods',
    category: 'Payments',
    question: 'Can I make a payment on this website?',
    answer: 'Not yet. This is a frontend demonstration and no payments are processed. Once booking is enabled, payment instructions and accepted methods should be supplied with a written quote.',
  },
  {
    id: 'payment-deposits',
    category: 'Payments',
    question: 'Is a deposit required?',
    answer: 'Deposit amounts and deadlines depend on the airline, hotel and tour operator. Always review the exact terms in your written proposal before committing to payment.',
  },
  {
    id: 'payment-price',
    category: 'Payments',
    question: 'Are prices on the site final?',
    answer: 'No. Prices on this demo site are indicative sample rates. Final pricing depends on travel dates, room types, taxes, exchange rates and supplier availability and must be confirmed in a written quote.',
  },
  {
    id: 'cancel-holiday',
    category: 'Cancellations',
    question: 'What if I need to cancel a trip?',
    answer: 'Cancellation conditions differ by package and supplier. Request and review the specific terms before confirmation; a travel advisor can explain deadlines, any applicable charges and refund rules.',
  },
  {
    id: 'cancel-flights',
    category: 'Cancellations',
    question: 'Can flights or hotel rooms be changed after booking?',
    answer: 'Some fares and room types allow changes, while others have restrictions or fees. Eligibility is set by the provider. No flight or hotel is actually booked through this demo site.',
  },
  {
    id: 'cancel-refunds',
    category: 'Cancellations',
    question: 'When would a refund be issued?',
    answer: 'Refund eligibility and timing depend on the terms of the confirmed booking and the provider. Ask for these in writing before you pay. The frontend demo does not handle payments or refunds.',
  },
  {
    id: 'documents-kenya',
    category: 'Travel Documents',
    question: 'What documents do I need for Kenya?',
    answer: 'Entry requirements vary by nationality and route. Check your passport validity and current entry authorisation rules on official government channels well before travel. An advisor can help you assemble a checklist, but travellers remain responsible for their documents.',
  },
  {
    id: 'documents-regional',
    category: 'Travel Documents',
    question: 'Do I need a visa for a multi-country safari?',
    answer: 'Possibly. Kenya, Tanzania, Uganda and Rwanda can have different entry rules. Check each country, including transit stops, using official sources for your nationality and dates.',
  },
  {
    id: 'documents-health',
    category: 'Travel Documents',
    question: 'Should I prepare health or travel insurance documents?',
    answer: 'Travel insurance is recommended. Vaccination or health-document requirements can depend on where you arrive from. Seek current advice from official health authorities or a travel medicine professional.',
  },
  {
    id: 'hotel-rates',
    category: 'Hotels',
    question: 'Is hotel availability shown live?',
    answer: 'No. Hotel listings, reviews and nightly prices are realistic samples for this frontend. A room is not held until a hotel verifies availability and confirms it in writing.',
  },
  {
    id: 'hotel-requests',
    category: 'Hotels',
    question: 'Can I request a specific room or dietary option?',
    answer: 'Yes. Add preferences to your enquiry. Requests are subject to the property and should be confirmed in writing before travel.',
  },
  {
    id: 'hotel-checkin',
    category: 'Hotels',
    question: 'What are the hotel check-in and cancellation policies?',
    answer: 'The times and policies on the demo hotel pages are sample content. Current property terms, including cancellation deadlines, must be checked and provided with the final offer.',
  },
  {
    id: 'flights-live',
    category: 'Flights',
    question: 'Are flight schedules and fares live?',
    answer: 'No. Flight search displays sample results and indicative fares. Live airline inventory and ticketing will be connected later; selecting a flight currently opens an enquiry summary only.',
  },
  {
    id: 'flights-baggage',
    category: 'Flights',
    question: 'How much baggage can I take on a bush flight?',
    answer: 'Many small safari aircraft have strict limits and require soft-sided luggage. Always confirm the exact allowance with the operating airline before packing; the limits shown here are examples.',
  },
  {
    id: 'flights-connections',
    category: 'Flights',
    question: 'Can you help with connecting flights and airport transfers?',
    answer: 'Yes, a travel advisor can plan flight and ground-transfer connections together. Leave enough connection time and confirm the final schedule and transfer details before travelling.',
  },
];