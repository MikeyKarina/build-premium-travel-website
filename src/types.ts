export type Currency = 'USD' | 'KES' | 'EUR' | 'GBP';

export interface Destination {
  id: string;
  name: string;
  country: string;
  region: 'Kenya Safaris' | 'Kenyan Coast' | 'East Africa' | 'International';
  tagline: string;
  description: string;
  bestTimeToVisit: string;
  highlights: string[];
  wildlife: string[];
  climate: string;
  image: string;
  rating: number;
  startingPriceUSD: number;
  startingPriceKES: number;
  category: 'Wildlife Safari' | 'Beach & Coastal' | 'Mountain & Lakes' | 'Cultural' | 'Luxury Escape';
  popularFor: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  meals: string;
  accommodation: string;
  highlight: string;
}

export interface TourPackage {
  id: string;
  title: string;
  subtitle: string;
  durationDays: number;
  durationNights: number;
  category: 'Wildlife Safari' | 'Luxury Honeymoon' | 'Bush & Beach' | 'Adventure Trek' | 'Cultural Expedition';
  destinations: string[];
  priceUSD: number;
  priceKES: number;
  badge?: string;
  image: string;
  groupSize: string;
  rating: number;
  reviewsCount: number;
  overview: string;
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  transportType: string;
  departureDays: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  destinationRegion: string;
  type: 'Luxury Tented Camp' | 'Safari Lodge' | 'Beach Resort' | 'Boutique City Hotel';
  starRating: number;
  rating: number;
  reviewsCount: number;
  pricePerNightUSD: number;
  pricePerNightKES: number;
  image: string;
  gallery: string[];
  description: string;
  amenities: string[];
  includedHighlights: string[];
  roomType: string;
}

export interface FlightOption {
  id: string;
  airline: string;
  flightNumber: string;
  fromCode: string;
  fromCity: string;
  toCode: string;
  toCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  flightType: 'Bush Safari Charter' | 'Domestic Scheduled' | 'Regional East Africa' | 'International';
  priceUSD: number;
  priceKES: number;
  aircraft: string;
  baggageLimit: string;
  operatingDays: string;
}

export interface TransferVehicle {
  id: string;
  name: string;
  type: 'Custom Safari 4x4 Cruiser' | 'Executive Van' | 'Luxury VIP Chauffeur' | 'Standard Minibus';
  passengers: number;
  luggage: number;
  basePriceUSD: number;
  basePriceKES: number;
  image: string;
  features: string[];
  recommendedFor: string;
}

export interface TransferRoute {
  id: string;
  from: string;
  to: string;
  estimatedTime: string;
  distanceKm: number;
  standardPriceUSD: number;
  standardPriceKES: number;
  cruiserPriceUSD: number;
  cruiserPriceKES: number;
}

export interface Review {
  id: string;
  author: string;
  country: string;
  avatar: string;
  rating: number;
  date: string;
  tripTaken: string;
  title: string;
  comment: string;
  verified: boolean;
  travelerType: 'Solo' | 'Couple' | 'Family' | 'Group';
}

export interface FAQItem {
  id: string;
  category: 'Safari Planning' | 'Visas & Health' | 'Transfers & Flights' | 'Payments & Booking' | 'Wildlife & Packing';
  question: string;
  answer: string;
}

export interface BookingFormData {
  serviceType: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom';
  selectedItemTitle?: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  country: string;
  startDate: string;
  endDate?: string;
  adults: number;
  children: number;
  budgetTier: 'Luxury' | 'Premium Standard' | 'Tailored VIP';
  specialRequests?: string;
}
