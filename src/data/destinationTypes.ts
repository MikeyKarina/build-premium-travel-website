export type DestinationRegion = 'Kenya' | 'East Africa' | 'International';

export type DestinationStyle =
  | 'Beach'
  | 'Safari'
  | 'Adventure'
  | 'Culture'
  | 'Family'
  | 'Honeymoon'
  | 'International';

export interface DestinationExperience {
  title: string;
  desc: string;
}

export interface DestinationHotel {
  name: string;
  area: string;
  stars: number;
  note: string;
}

export interface DestinationTransport {
  mode: string;
  detail: string;
  time: string;
}

export interface DestinationDetail {
  id: string;
  name: string;
  country: string;
  region: DestinationRegion;
  styles: DestinationStyle[];
  image: string;
  gallery: string[];
  description: string;
  overview: string;
  bestTime: string;
  idealStay: string;
  airport: string;
  priceFromUSD: number;
  thingsToDo: string[];
  experiences: DestinationExperience[];
  tips: string[];
  transport: DestinationTransport[];
  hotels: DestinationHotel[];
}

export const DESTINATION_STYLES: { key: DestinationStyle; label: string }[] = [
  { key: 'Beach', label: 'Beach' },
  { key: 'Safari', label: 'Safari' },
  { key: 'Adventure', label: 'Adventure' },
  { key: 'Culture', label: 'Culture' },
  { key: 'Family', label: 'Family' },
  { key: 'Honeymoon', label: 'Honeymoon' },
  { key: 'International', label: 'International' },
];
