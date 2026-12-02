export type PackageCategory =
  | 'Weekend Getaways'
  | 'Safari Packages'
  | 'Beach Holidays'
  | 'Family Holidays'
  | 'Honeymoon Packages'
  | 'Group Tours'
  | 'Corporate Retreats'
  | 'International Holidays'
  | 'Adventure Tours'
  | 'Luxury Holidays';

export type AccommodationCategory = 'Luxury 5★' | 'Premium 4★' | 'Boutique & Villa' | 'Comfort 3★';

export type AvailabilityStatus = 'Guaranteed Departure' | 'Limited Availability' | 'On Request' | 'Sold Out';

export type TravelMonth =
  | 'January'
  | 'February'
  | 'March'
  | 'April'
  | 'May'
  | 'June'
  | 'July'
  | 'August'
  | 'September'
  | 'October'
  | 'November'
  | 'December';

export interface PackageDay {
  day: number;
  title: string;
  activities: string[];
  meals: string;
  accommodation: string;
  transport: string;
}

export interface PackageHotel {
  name: string;
  category: string;
  location: string;
  nights: number;
  roomType: string;
  note: string;
}

export interface PackageTransport {
  segment: string;
  detail: string;
  duration: string;
}

export interface PriceLine {
  label: string;
  detail: string;
  amountUSD: number;
}

export interface FullPackage {
  id: string;
  title: string;
  subtitle: string;
  category: PackageCategory;
  destination: string;
  country: string;
  destinationId?: string;
  durationDays: number;
  durationNights: number;
  priceUSD: number;
  travelMethod: string;
  accommodationCategory: AccommodationCategory;
  accommodationStyle: string;
  highlights: string[];
  availability: AvailabilityStatus;
  rating: number;
  reviewsCount: number;
  groupSize: string;
  months: TravelMonth[];
  image: string;
  gallery: string[];
  overview: string;
  itinerary: PackageDay[];
  hotels: PackageHotel[];
  transport: PackageTransport[];
  inclusions: string[];
  exclusions: string[];
  importantInfo: string[];
}

export const PACKAGE_CATEGORIES: { key: PackageCategory; icon: string; blurb: string }[] = [
  { key: 'Weekend Getaways', icon: 'calendar', blurb: 'Short escapes for busy schedules' },
  { key: 'Safari Packages', icon: 'paw', blurb: 'Big Five wildlife expeditions' },
  { key: 'Beach Holidays', icon: 'waves', blurb: 'Indian Ocean barefoot luxury' },
  { key: 'Family Holidays', icon: 'users', blurb: 'Kid-friendly, flexible pacing' },
  { key: 'Honeymoon Packages', icon: 'heart', blurb: 'Private, romantic retreats' },
  { key: 'Group Tours', icon: 'flag', blurb: 'Small-group guaranteed departures' },
  { key: 'Corporate Retreats', icon: 'briefcase', blurb: 'Strategy, incentives & CSR' },
  { key: 'International Holidays', icon: 'globe', blurb: 'Global escapes from Nairobi' },
  { key: 'Adventure Tours', icon: 'mountain', blurb: 'Summits, gorges & wild trails' },
  { key: 'Luxury Holidays', icon: 'gem', blurb: 'Elevated, all-inclusive journeys' },
];

export const ACCOMMODATION_TYPES: AccommodationCategory[] = [
  'Luxury 5★',
  'Premium 4★',
  'Boutique & Villa',
  'Comfort 3★',
];

export const TRAVEL_MONTHS: TravelMonth[] = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const DURATION_BUCKETS = [
  { key: 'all', label: 'Any duration', min: 0, max: 99 },
  { key: 'short', label: '1 – 3 days', min: 1, max: 3 },
  { key: 'mid', label: '4 – 5 days', min: 4, max: 5 },
  { key: 'week', label: '6 – 8 days', min: 6, max: 8 },
  { key: 'grand', label: '9+ days', min: 9, max: 99 },
];

/**
 * Every price on this site is indicative sample content.
 * This helper splits a per-person "from" price into illustrative components.
 */
export const buildPriceBreakdown = (priceUSD: number): PriceLine[] => {
  const accommodation = Math.round((priceUSD * 0.48) / 5) * 5;
  const vehicle = Math.round((priceUSD * 0.22) / 5) * 5;
  const fees = Math.round((priceUSD * 0.16) / 5) * 5;
  const flights = Math.round((priceUSD * 0.09) / 5) * 5;
  const support = priceUSD - accommodation - vehicle - fees - flights;
  return [
    {
      label: 'Accommodation & full-board dining',
      detail: 'Sample lodge / resort split per person sharing',
      amountUSD: accommodation,
    },
    {
      label: 'Private guide, 4x4 vehicle & road transfers',
      detail: 'Illustrative guide, fuel and vehicle costs',
      amountUSD: vehicle,
    },
    {
      label: 'Park, conservancy & marine conservation fees',
      detail: 'Indicative statutory fees at time of writing',
      amountUSD: fees,
    },
    {
      label: 'Internal flights & airport transfers',
      detail: 'Sample domestic / bush aviation component',
      amountUSD: flights,
    },
    {
      label: '24/7 support, AMREF cover & contingency',
      detail: 'Illustrative operational and insurance costs',
      amountUSD: support,
    },
  ];
};

export const AVAILABILITY_STYLES: Record<AvailabilityStatus, string> = {
  'Guaranteed Departure': 'bg-emerald-500/90 text-white',
  'Limited Availability': 'bg-[#C99A4A] text-[#0B2420]',
  'On Request': 'bg-slate-600/90 text-white',
  'Sold Out': 'bg-rose-600/90 text-white',
};
