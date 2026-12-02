export const REVIEW_CATEGORIES = [
  'Safari Experiences',
  'Beach Holidays',
  'Hotel Stays',
  'International Travel',
] as const;

export type ReviewCategory = (typeof REVIEW_CATEGORIES)[number];

export interface CustomerReview {
  id: string;
  name: string;
  destination: string;
  packageName: string;
  category: ReviewCategory;
  rating: number;
  text: string;
  travelDate: string;
  kind: 'sample' | 'preview';
}

// Illustrative stories only. Do not present these as verified customer feedback.
export const SAMPLE_REVIEWS: CustomerReview[] = [
  {
    id: 'mara-morning',
    name: 'Amara K. (sample)',
    destination: 'Maasai Mara, Kenya',
    packageName: 'Maasai Mara Safari Escape',
    category: 'Safari Experiences',
    rating: 5,
    text: 'Our favourite moment was watching the savannah come to life at sunrise. The slower pace gave us time to take it all in, not just tick sightings off a list.',
    travelDate: 'July 2025',
    kind: 'sample',
  },
  {
    id: 'amboseli-sky',
    name: 'Daniel M. (sample)',
    destination: 'Amboseli, Kenya',
    packageName: 'Amboseli Wildlife Journey',
    category: 'Safari Experiences',
    rating: 5,
    text: 'We had imagined elephants beneath Kilimanjaro, but the real view was even more moving. Every game drive felt different and our itinerary left space to enjoy the lodge.',
    travelDate: 'September 2025',
    kind: 'sample',
  },
  {
    id: 'diani-tides',
    name: 'Sofia L. (sample)',
    destination: 'Diani Beach, Kenya',
    packageName: 'Diani Coast Holiday',
    category: 'Beach Holidays',
    rating: 5,
    text: 'A lovely mix of easy beach days and a dhow trip out to the reef. We appreciated having a few thoughtful suggestions without every hour being planned.',
    travelDate: 'February 2025',
    kind: 'sample',
  },
  {
    id: 'watamu-reef',
    name: 'Oliver P. (sample)',
    destination: 'Watamu, Kenya',
    packageName: 'Watamu Marine Getaway',
    category: 'Beach Holidays',
    rating: 4,
    text: 'The marine park and quiet mornings on the sand made this trip feel special. The transfer from the airport was the little detail that made arriving so simple.',
    travelDate: 'November 2025',
    kind: 'sample',
  },
  {
    id: 'mara-lodge',
    name: 'Priya S. (sample)',
    destination: 'Maasai Mara, Kenya',
    packageName: 'Safari Lodge Stay',
    category: 'Hotel Stays',
    rating: 5,
    text: 'Waking up to the sound of birds outside our tent was unforgettable. We liked seeing the different room choices and understanding what each stay included.',
    travelDate: 'August 2025',
    kind: 'sample',
  },
  {
    id: 'nairobi-stay',
    name: 'Alex T. (sample)',
    destination: 'Nairobi, Kenya',
    packageName: 'Nairobi City Hotel Stay',
    category: 'Hotel Stays',
    rating: 4,
    text: 'A comfortable city stop before heading into the parks. The location suited our plans, and it was helpful to have the airport transfer considered alongside the hotel.',
    travelDate: 'June 2025',
    kind: 'sample',
  },
  {
    id: 'zanzibar-sunset',
    name: 'Maya R. (sample)',
    destination: 'Zanzibar, Tanzania',
    packageName: 'Zanzibar Spice & Sand',
    category: 'International Travel',
    rating: 5,
    text: 'Stone Town and the coast felt like two different holidays in one. We loved having time for the spice markets before slowing down by the sea.',
    travelDate: 'October 2025',
    kind: 'sample',
  },
  {
    id: 'cape-town-route',
    name: 'Ethan B. (sample)',
    destination: 'Cape Town, South Africa',
    packageName: 'Cape Town & Winelands',
    category: 'International Travel',
    rating: 5,
    text: 'The city, the coast and the winelands made a wonderfully varied week. Having the travel days mapped out in advance took the pressure off.',
    travelDate: 'December 2025',
    kind: 'sample',
  },
];