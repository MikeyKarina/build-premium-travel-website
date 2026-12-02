import { TransferVehicle, TransferRoute } from './transferTypes';

const px = (id: number) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200`;

export const VEHICLES: TransferVehicle[] = [
  /* ---------- Economy ---------- */
  {
    id: 'toyota-corolla',
    name: 'Toyota Corolla / Nissan Sunny',
    category: 'Economy',
    image: px(5735089),
    passengers: 3,
    luggage: 2,
    basePriceUSD: 35,
    features: ['Air conditioning', 'Clean, well-maintained fleet', 'Meet & greet at arrivals', 'Free cancellation 24h'],
    recommendedFor: 'Solo travellers and couples on city transfers',
  },
  {
    id: 'honda-fit',
    name: 'Honda Fit / Toyota Vitz',
    category: 'Economy',
    image: px(12206292),
    passengers: 3,
    luggage: 2,
    basePriceUSD: 32,
    features: ['Air conditioning', 'Compact and fuel-efficient', 'Flight tracking included', 'Free cancellation 24h'],
    recommendedFor: 'Budget city transfers and airport runs',
  },

  /* ---------- Comfort ---------- */
  {
    id: 'toyota-premio',
    name: 'Toyota Premio / Mazda Demio',
    category: 'Comfort',
    image: px(10029873),
    passengers: 3,
    luggage: 3,
    basePriceUSD: 48,
    features: ['Extra legroom', 'Air conditioning', 'Bottled water included', 'Meet & greet at arrivals'],
    recommendedFor: 'Comfortable city transfers with extra luggage',
  },
  {
    id: 'toyota-fielder',
    name: 'Toyota Fielder Estate',
    category: 'Comfort',
    image: px(5864402),
    passengers: 4,
    luggage: 4,
    basePriceUSD: 52,
    features: ['Estate boot space', 'Air conditioning', 'Child seat on request', 'Free cancellation 24h'],
    recommendedFor: 'Families with strollers and extra bags',
  },

  /* ---------- SUV ---------- */
  {
    id: 'toyota-rav4',
    name: 'Toyota RAV4 / Honda CR-V',
    category: 'SUV',
    image: px(36377058),
    passengers: 4,
    luggage: 4,
    basePriceUSD: 68,
    features: ['High ground clearance', 'All-weather capability', 'Air conditioning', 'Meet & greet at arrivals'],
    recommendedFor: 'Rough roads, upcountry and coastal transfers',
  },
  {
    id: 'land-cruiser-prado',
    name: 'Toyota Land Cruiser Prado',
    category: 'SUV',
    image: px(36377051),
    passengers: 4,
    luggage: 4,
    basePriceUSD: 85,
    features: ['Heavy-duty 4x4', 'Pop-up roof option', 'Onboard cooler box', 'Professional driver-guide'],
    recommendedFor: 'Safari road transfers and long-distance journeys',
  },

  /* ---------- Van ---------- */
  {
    id: 'toyota-hiace',
    name: 'Toyota HiAce High-Roof Van',
    category: 'Van',
    image: px(39075475),
    passengers: 8,
    luggage: 8,
    basePriceUSD: 95,
    features: ['High-roof cabin', 'Air conditioning', 'Sliding side door', 'Extra luggage bay'],
    recommendedFor: 'Groups of 5–8 with full luggage',
  },
  {
    id: 'toyota-noah',
    name: 'Toyota Noah / Voxy',
    category: 'Van',
    image: px(33693159),
    passengers: 6,
    luggage: 5,
    basePriceUSD: 78,
    features: ['Reclining seats', 'Air conditioning', 'USB charging ports', 'Meet & greet at arrivals'],
    recommendedFor: 'Mid-size groups and family transfers',
  },

  /* ---------- Luxury ---------- */
  {
    id: 'mercedes-e-class',
    name: 'Mercedes-Benz E-Class',
    category: 'Luxury',
    image: px(36498953),
    passengers: 3,
    luggage: 3,
    basePriceUSD: 120,
    features: ['Leather interior', 'Chauffeur in suit', 'Complimentary water & towels', 'Privacy glass'],
    recommendedFor: 'VIP arrivals and executive transfers',
  },
  {
    id: 'range-rover',
    name: 'Range Rover / BMW 5 Series',
    category: 'Luxury',
    image: px(15200595),
    passengers: 3,
    luggage: 3,
    basePriceUSD: 150,
    features: ['Premium leather cabin', 'Chauffeur in suit', 'Onboard Wi-Fi', 'Fast-track assistance'],
    recommendedFor: 'Celebrity, diplomatic and honeymoon transfers',
  },

  /* ---------- Group Shuttle ---------- */
  {
    id: 'nissan-civilian',
    name: 'Nissan Civilian Minibus',
    category: 'Group Shuttle',
    image: px(33384858),
    passengers: 14,
    luggage: 14,
    basePriceUSD: 140,
    features: ['14 seats', 'Air conditioning', 'Large luggage hold', 'Shared or private hire'],
    recommendedFor: 'Groups of 9–14 and conference transfers',
  },
  {
    id: 'toyota-coaster',
    name: 'Toyota Coaster (25-Seater)',
    category: 'Group Shuttle',
    image: px(39211570),
    passengers: 20,
    luggage: 20,
    basePriceUSD: 185,
    features: ['25 seats', 'Air conditioning', 'PA system', 'Dedicated driver'],
    recommendedFor: 'Large groups, weddings and corporate events',
  },
];

export const TRANSFER_ROUTES: TransferRoute[] = [
  { id: 'jkia-cbd', pickup: 'Jomo Kenyatta Intl (NBO)', pickupCode: 'NBO', dropoff: 'Nairobi CBD / Westlands hotels', distanceKm: 18, estimatedTime: '30 – 45 mins', factor: 1.0 },
  { id: 'jkia-karen', pickup: 'Jomo Kenyatta Intl (NBO)', pickupCode: 'NBO', dropoff: 'Karen / Langata', distanceKm: 24, estimatedTime: '40 – 55 mins', factor: 1.2 },
  { id: 'jkia-wil', pickup: 'Jomo Kenyatta Intl (NBO)', pickupCode: 'NBO', dropoff: 'Wilson Airport (WIL)', distanceKm: 16, estimatedTime: '30 – 45 mins', factor: 1.0 },
  { id: 'wil-cbd', pickup: 'Wilson Airport (WIL)', pickupCode: 'WIL', dropoff: 'Nairobi CBD / Westlands hotels', distanceKm: 7, estimatedTime: '20 – 30 mins', factor: 0.8 },
  { id: 'jkia-naivasha', pickup: 'Jomo Kenyatta Intl (NBO)', pickupCode: 'NBO', dropoff: 'Lake Naivasha resorts', distanceKm: 95, estimatedTime: '2 hrs', factor: 2.8 },
  { id: 'jkia-mara', pickup: 'Jomo Kenyatta Intl (NBO)', pickupCode: 'NBO', dropoff: 'Maasai Mara (road transfer)', distanceKm: 260, estimatedTime: '5 – 6 hrs', factor: 5.5 },
  { id: 'mba-diani', pickup: 'Moi International, Mombasa (MBA)', pickupCode: 'MBA', dropoff: 'Diani Beach resorts', distanceKm: 42, estimatedTime: '1 hr 15 mins', factor: 1.8 },
  { id: 'uka-diani', pickup: 'Ukunda Airstrip, Diani (UKA)', pickupCode: 'UKA', dropoff: 'Diani Beach resorts', distanceKm: 10, estimatedTime: '20 mins', factor: 0.7 },
  { id: 'kis-city', pickup: 'Kisumu International (KIS)', pickupCode: 'KIS', dropoff: 'Kisumu city', distanceKm: 12, estimatedTime: '25 mins', factor: 0.8 },
  { id: 'edl-city', pickup: 'Eldoret International (EDL)', pickupCode: 'EDL', dropoff: 'Eldoret city', distanceKm: 15, estimatedTime: '30 mins', factor: 0.9 },
  { id: 'myd-watamu', pickup: 'Malindi Airport (MYD)', pickupCode: 'MYD', dropoff: 'Watamu', distanceKm: 28, estimatedTime: '40 mins', factor: 1.1 },
  { id: 'znz-stone', pickup: 'Zanzibar Airport (ZNZ)', pickupCode: 'ZNZ', dropoff: 'Zanzibar — Stone Town', distanceKm: 6, estimatedTime: '20 mins', factor: 0.9 },
];

export const getRouteFor = (pickup: string, dropoff: string): TransferRoute | undefined =>
  TRANSFER_ROUTES.find((r) => r.pickup === pickup && r.dropoff === dropoff);
