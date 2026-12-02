export type VehicleCategory =
  | 'Economy'
  | 'Comfort'
  | 'SUV'
  | 'Van'
  | 'Luxury'
  | 'Group Shuttle';

export interface TransferVehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  image: string;
  passengers: number;
  luggage: number;
  basePriceUSD: number;
  features: string[];
  recommendedFor: string;
}

export interface TransferRoute {
  id: string;
  pickup: string;
  pickupCode: string;
  dropoff: string;
  distanceKm: number;
  estimatedTime: string;
  factor: number;
}

export interface TransferSearch {
  pickupAirport: string;
  dropoff: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  vehicleCategory: 'All' | VehicleCategory;
}

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  'Economy',
  'Comfort',
  'SUV',
  'Van',
  'Luxury',
  'Group Shuttle',
];

export const PICKUP_AIRPORTS = [
  'Jomo Kenyatta Intl (NBO)',
  'Wilson Airport (WIL)',
  'Moi International, Mombasa (MBA)',
  'Ukunda Airstrip, Diani (UKA)',
  'Kisumu International (KIS)',
  'Eldoret International (EDL)',
  'Malindi Airport (MYD)',
  'Zanzibar Airport (ZNZ)',
  'Kilimanjaro Airport (JRO)',
  'Other / Hotel pickup',
];

export const DROPOFF_LOCATIONS = [
  'Nairobi CBD / Westlands hotels',
  'Karen / Langata',
  'Wilson Airport (WIL)',
  'Lake Naivasha resorts',
  'Maasai Mara (road transfer)',
  'Diani Beach resorts',
  'Mombasa city / Nyali',
  'Watamu',
  'Kisumu city',
  'Eldoret city',
  'Zanzibar — Stone Town',
  'Other / Custom address',
];

export const TRANSFER_NOTICE =
  'Sample transfer data for demonstration. Vehicle rates, routes and availability shown are indicative sample content — live taxi inventory and real-time dispatch will be connected later.';

export const estimateFare = (basePriceUSD: number, factor: number): number =>
  Math.round((basePriceUSD * factor) / 5) * 5;
