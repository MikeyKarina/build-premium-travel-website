export type HotelCategory = 'Luxury 5★' | 'Premium 4★' | 'Boutique' | 'Budget 3★';

export interface HotelRoom {
  id: string;
  name: string;
  sizeSqm: number;
  maxAdults: number;
  maxChildren: number;
  beds: string;
  view: string;
  indicativePriceUSD: number;
  features: string[];
  breakfastIncluded: boolean;
  cancelFree: boolean;
}

export interface HotelAmenity {
  key: string;
  label: string;
}

export interface HotelReview {
  author: string;
  country: string;
  rating: number;
  date: string;
  stayType: string;
  title: string;
  comment: string;
}

export interface HotelLocationInfo {
  address: string;
  area: string;
  coordinates: string;
  distanceToAirport: string;
  distanceToCenter: string;
  nearby: { name: string; distance: string }[];
}

export interface HotelDetail {
  id: string;
  name: string;
  destination: string;
  country: string;
  category: HotelCategory;
  starRating: number;
  guestRating: number;
  reviewCount: number;
  image: string;
  gallery: string[];
  shortDescription: string;
  overview: string;
  amenities: HotelAmenity[];
  rooms: HotelRoom[];
  location: HotelLocationInfo;
  reviews: HotelReview[];
  checkInTime: string;
  checkOutTime: string;
  minCheckInAge: number;
  cancellation: string;
  paymentPolicy: string;
  breakfastPolicy: string;
  indicativePriceUSD: number;
  popularFor: string;
  childFriendly: boolean;
  beachfront: boolean;
  hasPool: boolean;
  breakfastIncluded: boolean;
  luxury: boolean;
  budget: boolean;
}

export interface HotelSearch {
  destination: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: number;
}

export const HOTEL_DESTINATIONS = [
  'All destinations',
  'Maasai Mara',
  'Amboseli',
  'Diani Beach',
  'Watamu',
  'Nairobi',
  'Lake Naivasha',
  'Zanzibar',
];

export const HOTEL_CATEGORIES: HotelCategory[] = ['Luxury 5★', 'Premium 4★', 'Boutique', 'Budget 3★'];

export const HOTEL_FEATURE_FILTERS = [
  { key: 'hasPool', label: 'Swimming pool' },
  { key: 'beachfront', label: 'Beachfront' },
  { key: 'childFriendly', label: 'Family-friendly' },
  { key: 'breakfastIncluded', label: 'Breakfast included' },
  { key: 'luxury', label: 'Luxury' },
  { key: 'budget', label: 'Budget' },
] as const;

export type HotelFeatureKey = (typeof HOTEL_FEATURE_FILTERS)[number]['key'];

export const HOTEL_NOTICE =
  'Sample hotel data for demonstration. Room rates, reviews and policies shown are indicative sample content — not a live booking engine and no availability is claimed.';

/** Computes nights between two ISO dates; returns 1 when dates are missing. */
export const nightsBetween = (checkIn: string, checkOut: string): number => {
  if (!checkIn || !checkOut) return 1;
  const a = new Date(checkIn).getTime();
  const b = new Date(checkOut).getTime();
  const nights = Math.round((b - a) / 86400000);
  return nights > 0 ? nights : 1;
};
