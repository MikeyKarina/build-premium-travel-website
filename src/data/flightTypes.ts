export type TripType = 'one-way' | 'return' | 'multi-city';

export type TravelClass = 'Economy' | 'Premium Economy' | 'Business' | 'First';

export interface Airport {
  code: string;
  city: string;
  name: string;
  country: string;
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
  stops: number;
  layoverCity?: string;
  layoverDuration?: string;
  routeType: 'Domestic' | 'Regional' | 'International' | 'Bush Charter';
  aircraft: string;
  baggage: string;
  fareEconomyUSD: number;
  fareBusinessUSD: number;
  operatingDays: string;
  popular?: boolean;
}

export interface FlightSearch {
  tripType: TripType;
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  travelClass: TravelClass;
  legs?: { from: string; to: string; date: string }[];
}

export const AIRPORTS: Airport[] = [
  { code: 'NBO', city: 'Nairobi', name: 'Jomo Kenyatta International', country: 'Kenya' },
  { code: 'WIL', city: 'Nairobi', name: 'Wilson Airport', country: 'Kenya' },
  { code: 'MBA', city: 'Mombasa', name: 'Moi International', country: 'Kenya' },
  { code: 'UKA', city: 'Ukunda (Diani)', name: 'Ukunda Airstrip', country: 'Kenya' },
  { code: 'KIS', city: 'Kisumu', name: 'Kisumu International', country: 'Kenya' },
  { code: 'EDL', city: 'Eldoret', name: 'Eldoret International', country: 'Kenya' },
  { code: 'MYD', city: 'Malindi', name: 'Malindi Airport', country: 'Kenya' },
  { code: 'MRE', city: 'Maasai Mara', name: 'Keekorok / Mara Serena Airstrip', country: 'Kenya' },
  { code: 'ASV', city: 'Amboseli', name: 'Amboseli Airstrip', country: 'Kenya' },
  { code: 'UFO', city: 'Samburu', name: 'Samburu Airstrip', country: 'Kenya' },
  { code: 'ZNZ', city: 'Zanzibar', name: 'Abeid Amani Karume Intl', country: 'Tanzania' },
  { code: 'JRO', city: 'Kilimanjaro', name: 'Kilimanjaro International', country: 'Tanzania' },
  { code: 'DAR', city: 'Dar es Salaam', name: 'Julius Nyerere International', country: 'Tanzania' },
  { code: 'EBB', city: 'Entebbe', name: 'Entebbe International', country: 'Uganda' },
  { code: 'KGL', city: 'Kigali', name: 'Kigali International', country: 'Rwanda' },
  { code: 'ADD', city: 'Addis Ababa', name: 'Bole International', country: 'Ethiopia' },
  { code: 'JNB', city: 'Johannesburg', name: 'O.R. Tambo International', country: 'South Africa' },
  { code: 'CPT', city: 'Cape Town', name: 'Cape Town International', country: 'South Africa' },
  { code: 'DXB', city: 'Dubai', name: 'Dubai International', country: 'UAE' },
  { code: 'DOH', city: 'Doha', name: 'Hamad International', country: 'Qatar' },
  { code: 'LHR', city: 'London', name: 'Heathrow', country: 'United Kingdom' },
  { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', country: 'Netherlands' },
  { code: 'JFK', city: 'New York', name: 'John F. Kennedy Intl', country: 'United States' },
  { code: 'BKK', city: 'Bangkok', name: 'Suvarnabhumi', country: 'Thailand' },
  { code: 'MRU', city: 'Mauritius', name: 'Sir Seewoosagur Ramgoolam Intl', country: 'Mauritius' },
  { code: 'MLE', city: 'Malé', name: 'Velana International', country: 'Maldives' },
];

export const TRAVEL_CLASSES: TravelClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];

export const FLIGHT_NOTICE =
  'Sample flight data for demonstration. Fares, schedules and availability shown are indicative sample content — live airline inventory will be connected later. No seats are held or guaranteed.';

export const airportByCode = (code: string): Airport | undefined =>
  AIRPORTS.find((a) => a.code === code);

export const fareForClass = (f: FlightOption, cls: TravelClass): number => {
  if (cls === 'Business' || cls === 'First') return f.fareBusinessUSD;
  if (cls === 'Premium Economy') return Math.round(f.fareEconomyUSD * 1.45);
  return f.fareEconomyUSD;
};
