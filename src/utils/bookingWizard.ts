import { ALL_DESTINATIONS } from '../data/destinations';
import { FLIGHT_OPTIONS } from '../data/flights';
import { fareForClass } from '../data/flightTypes';
import { HOTELS } from '../data/hotels';
import { PACKAGES } from '../data/packages';
import { TRANSFER_ROUTES, VEHICLES } from '../data/transfers';
import { estimateFare } from '../data/transferTypes';

export type BookingService = 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom';
export type HotelChoice = 'pending' | 'advisor' | 'hotel';
export type GroundChoice = 'pending' | 'advisor' | 'self' | 'vehicle';
export type FlightChoice = 'none' | 'advisor' | 'flight';

export interface BookingDraft {
  destinationId: string;
  packageId: string;
  startDate: string;
  endDate: string;
  adults: number;
  children: number;
  childAges: string[];
  luggage: number;
  hotelChoice: HotelChoice;
  hotelId: string;
  roomId: string;
  roomCount: number;
  groundChoice: GroundChoice;
  vehicleId: string;
  routeId: string;
  flightChoice: FlightChoice;
  flightId: string;
  flightFrom: string;
  flightTo: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  companionNames: string;
  requests: string;
  agreed: boolean;
}

export const BOOKING_STEPS = [
  'Destination',
  'Travel dates',
  'Travellers',
  'Accommodation',
  'Transport',
  'Your details',
  'Review',
  'Submit enquiry',
] as const;

export type BookingErrors = Record<string, string>;

const airportForDestination: Record<string, string> = {
  'maasai-mara': 'MRE',
  amboseli: 'ASV',
  diani: 'MBA',
  mombasa: 'MBA',
  watamu: 'MYD',
  malindi: 'MYD',
  kisumu: 'KIS',
  samburu: 'UFO',
  zanzibar: 'ZNZ',
  tanzania: 'JRO',
  uganda: 'EBB',
  rwanda: 'KGL',
  dubai: 'DXB',
  'south-africa': 'JNB',
  mauritius: 'MRU',
  maldives: 'MLE',
  thailand: 'BKK',
  europe: 'LHR',
};

const aliasDestinations: [string, string][] = [
  ['maasai mara', 'maasai-mara'],
  ['masai mara', 'maasai-mara'],
  ['diani', 'diani'],
  ['amboseli', 'amboseli'],
  ['samburu', 'samburu'],
  ['serengeti', 'tanzania'],
  ['ngoro', 'tanzania'],
  ['zanzibar', 'zanzibar'],
  ['watamu', 'watamu'],
  ['naivasha', 'naivasha'],
  ['nairobi', 'nairobi'],
  ['dubai', 'dubai'],
  ['mombasa', 'mombasa'],
  ['malindi', 'malindi'],
  ['mount kenya', 'mount-kenya'],
  ['cape town', 'south-africa'],
  ['maldives', 'maldives'],
  ['mauritius', 'mauritius'],
  ['thailand', 'thailand'],
  ['bali', 'bali'],
  ['europe', 'europe'],
  ['south africa', 'south-africa'],
  ['uganda', 'uganda'],
  ['rwanda', 'rwanda'],
  ['lamu', 'lamu'],
  ['nakuru', 'nakuru'],
  ['tsavo', 'tsavo'],
  ['kisumu', 'kisumu'],
];

function destinationIdFromText(text: string) {
  const value = text.toLowerCase();
  const exact = ALL_DESTINATIONS.find((destination) => destination.name.toLowerCase() === value);
  if (exact) return exact.id;
  return aliasDestinations.find(([alias]) => value.includes(alias))?.[1] ?? '';
}

export function getSuggestedAirport(destinationId: string) {
  return airportForDestination[destinationId] ?? 'NBO';
}

export function getSuggestedRouteId(destinationId: string) {
  const routes: Record<string, string> = {
    'maasai-mara': 'jkia-mara',
    diani: 'mba-diani',
    mombasa: 'mba-diani',
    naivasha: 'jkia-naivasha',
    watamu: 'myd-watamu',
    malindi: 'myd-watamu',
    kisumu: 'kis-city',
    zanzibar: 'znz-stone',
  };
  return routes[destinationId] ?? 'jkia-cbd';
}

export function createBookingDraft(service: BookingService, title: string): BookingDraft {
  const normalised = title.toLowerCase();
  const selectedPackage = PACKAGES.find((pkg) => pkg.title.toLowerCase() === normalised);
  const selectedHotel = HOTELS.find((hotel) => hotel.name.toLowerCase() === normalised) ||
    (normalised.includes('sands at nomad') ? HOTELS.find((hotel) => hotel.id === 'sands-nomad-diani') : undefined) ||
    (normalised.includes('hemingways nairobi') ? HOTELS.find((hotel) => hotel.id === 'hemingways-nairobi') : undefined);
  const selectedFlight = FLIGHT_OPTIONS.find(
    (flight) =>
      normalised.includes(flight.flightNumber.toLowerCase()) ||
      (normalised.includes(flight.airline.toLowerCase()) &&
        normalised.includes(flight.fromCode.toLowerCase()) &&
        normalised.includes(flight.toCode.toLowerCase())),
  );
  const selectedVehicle = VEHICLES.find((vehicle) => normalised.includes(vehicle.name.toLowerCase()));
  const selectedRoute = TRANSFER_ROUTES.find(
    (route) => normalised.includes(route.pickup.toLowerCase()) && normalised.includes(route.dropoff.toLowerCase()),
  );
  const destinationId =
    selectedPackage?.destinationId ||
    (selectedHotel ? destinationIdFromText(selectedHotel.destination) : '') ||
    (selectedFlight ? destinationIdFromText(selectedFlight.toCity) : '') ||
    destinationIdFromText(title);
  const flightTo = selectedFlight?.toCode ?? getSuggestedAirport(destinationId);

  return {
    destinationId,
    packageId: service === 'tour' && selectedPackage ? selectedPackage.id : '',
    startDate: '',
    endDate: '',
    adults: 2,
    children: 0,
    childAges: [],
    luggage: 2,
    hotelChoice: selectedHotel && service === 'hotel' ? 'hotel' : 'pending',
    hotelId: service === 'hotel' ? selectedHotel?.id ?? '' : '',
    roomId: service === 'hotel' ? selectedHotel?.rooms[0]?.id ?? '' : '',
    roomCount: 1,
    groundChoice: service === 'transfer' && selectedVehicle ? 'vehicle' : 'pending',
    vehicleId: service === 'transfer' ? selectedVehicle?.id ?? '' : '',
    routeId: selectedRoute?.id ?? getSuggestedRouteId(destinationId),
    flightChoice: service === 'flight' && selectedFlight ? 'flight' : 'none',
    flightId: service === 'flight' ? selectedFlight?.id ?? '' : '',
    flightFrom: selectedFlight?.fromCode ?? (['MRE', 'ASV', 'UFO'].includes(flightTo) ? 'WIL' : 'NBO'),
    flightTo,
    fullName: '',
    email: '',
    phone: '',
    country: '',
    companionNames: '',
    requests: '',
    agreed: false,
  };
}

export function localTodayISO() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTripNights(startDate: string, endDate: string) {
  if (!startDate || !endDate) return 0;
  const first = Date.parse(`${startDate}T12:00:00`);
  const last = Date.parse(`${endDate}T12:00:00`);
  if (!Number.isFinite(first) || !Number.isFinite(last)) return 0;
  return Math.max(0, Math.round((last - first) / 86400000));
}

function isValidISODate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

export function validateBookingStep(step: number, draft: BookingDraft): BookingErrors {
  const errors: BookingErrors = {};
  const guestCount = draft.adults + draft.children;
  if (step === 1) {
    if (!draft.destinationId && !draft.packageId) errors.destination = 'Select a destination or a tour package to continue.';
  }
  if (step === 2) {
    if (!draft.startDate) errors.startDate = 'Select your departure date.';
    else if (!isValidISODate(draft.startDate)) errors.startDate = 'Enter a valid departure date.';
    else if (draft.startDate < localTodayISO()) errors.startDate = 'Choose today or a future departure date.';
    if (!draft.endDate) errors.endDate = 'Select your return date.';
    else if (!isValidISODate(draft.endDate)) errors.endDate = 'Enter a valid return date.';
    else if (draft.startDate && isValidISODate(draft.startDate) && draft.endDate <= draft.startDate) errors.endDate = 'Your return must be after your departure.';
  }
  if (step === 3) {
    if (!Number.isInteger(draft.adults) || draft.adults < 1 || draft.adults > 12) errors.adults = 'Choose between 1 and 12 adults.';
    if (!Number.isInteger(draft.children) || draft.children < 0 || draft.children > 10) errors.children = 'Choose between 0 and 10 children.';
    if (!Number.isInteger(draft.luggage) || draft.luggage < 0 || draft.luggage > 24) errors.luggage = 'Choose a valid bag count between 0 and 24.';
    if (draft.children > 0 && (draft.childAges.length !== draft.children || draft.childAges.some((age) => age === '' || !Number.isInteger(Number(age)) || Number(age) < 0 || Number(age) > 17))) {
      errors.childAges = 'Enter an age from 0 to 17 for every child.';
    }
  }
  if (step === 4) {
    if (draft.hotelChoice === 'pending') errors.hotelChoice = 'Choose a hotel or ask an advisor to recommend one.';
    if (draft.hotelChoice === 'hotel') {
      const hotel = HOTELS.find((item) => item.id === draft.hotelId);
      const room = hotel?.rooms.find((item) => item.id === draft.roomId);
      if (!hotel) errors.hotelChoice = 'Select a hotel from the available sample stays.';
      if (hotel && !room) errors.roomId = 'Choose a room type for this hotel.';
      if (!Number.isInteger(draft.roomCount) || draft.roomCount < 1 || draft.roomCount > 12) errors.roomCount = 'Choose between 1 and 12 rooms.';
      if (room && draft.roomCount >= 1 && (room.maxAdults * draft.roomCount < draft.adults || room.maxChildren * draft.roomCount < draft.children)) {
        errors.roomCount = 'This room type cannot accommodate your party. Add rooms or choose a larger room.';
      }
    }
  }
  if (step === 5) {
    if (draft.groundChoice === 'pending') errors.groundChoice = 'Choose a ground transport option or select self-arranged.';
    if (draft.groundChoice === 'vehicle') {
      const vehicle = VEHICLES.find((item) => item.id === draft.vehicleId);
      if (!vehicle) errors.vehicleId = 'Choose a vehicle for your transfer.';
      if (!TRANSFER_ROUTES.some((item) => item.id === draft.routeId)) errors.routeId = 'Choose a transfer route.';
      if (vehicle && (vehicle.passengers < guestCount || vehicle.luggage < draft.luggage)) errors.vehicleId = 'Choose a vehicle with enough seats and luggage space.';
    }
    if (draft.flightChoice === 'flight' && !FLIGHT_OPTIONS.some((item) => item.id === draft.flightId)) errors.flightId = 'Select a sample flight, or ask an advisor to find one.';
  }
  if (step === 6) {
    if (draft.fullName.trim().length < 2) errors.fullName = 'Enter the lead traveller\'s full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) errors.email = 'Enter a valid email address.';
    if (draft.phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a phone number with at least 7 digits.';
    if (!draft.country.trim()) errors.country = 'Enter your country of residence.';
  }
  if (step === 7 && !draft.agreed) errors.agreed = 'Acknowledge the demo terms before continuing.';
  return errors;
}

export function getBookingEstimate(draft: BookingDraft) {
  const travellerCount = draft.adults + draft.children;
  const tripNights = getTripNights(draft.startDate, draft.endDate);
  const pkg = PACKAGES.find((item) => item.id === draft.packageId);
  const hotel = HOTELS.find((item) => item.id === draft.hotelId);
  const room = hotel?.rooms.find((item) => item.id === draft.roomId);
  const vehicle = VEHICLES.find((item) => item.id === draft.vehicleId);
  const route = TRANSFER_ROUTES.find((item) => item.id === draft.routeId);
  const flight = FLIGHT_OPTIONS.find((item) => item.id === draft.flightId);
  const packageEstimate = pkg ? pkg.priceUSD * travellerCount : 0;
  // Package sample prices include accommodation; a chosen hotel is a preference, not a second charge.
  const hotelEstimate = draft.hotelChoice === 'hotel' && room && !pkg ? room.indicativePriceUSD * tripNights * draft.roomCount : 0;
  const transferEstimate = draft.groundChoice === 'vehicle' && vehicle && route ? estimateFare(vehicle.basePriceUSD, route.factor) : 0;
  const flightEstimate = draft.flightChoice === 'flight' && flight ? fareForClass(flight, 'Economy') * travellerCount : 0;
  return {
    packageEstimate,
    hotelEstimate,
    transferEstimate,
    flightEstimate,
    total: packageEstimate + hotelEstimate + transferEstimate + flightEstimate,
    tripNights,
    travellerCount,
  };
}

export function createBookingReference() {
  return `TNT-DEMO-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function getBookingSummaryText(draft: BookingDraft, reference: string) {
  const destination = ALL_DESTINATIONS.find((item) => item.id === draft.destinationId);
  const pkg = PACKAGES.find((item) => item.id === draft.packageId);
  const hotel = HOTELS.find((item) => item.id === draft.hotelId);
  const room = hotel?.rooms.find((item) => item.id === draft.roomId);
  const vehicle = VEHICLES.find((item) => item.id === draft.vehicleId);
  const route = TRANSFER_ROUTES.find((item) => item.id === draft.routeId);
  const flight = FLIGHT_OPTIONS.find((item) => item.id === draft.flightId);
  const estimate = getBookingEstimate(draft);
  return [
    `Trip to N' Tours - DEMO enquiry ${reference}`,
    `Destination: ${destination?.name ?? 'To be advised'}`,
    `Package: ${pkg?.title ?? 'Tailor-made trip requested'}`,
    `Dates: ${draft.startDate} to ${draft.endDate} (${estimate.tripNights} nights)`,
    `Travellers: ${draft.adults} adults, ${draft.children} children${draft.children ? ` (ages ${draft.childAges.join(', ')})` : ''}`,
    `Accommodation: ${draft.hotelChoice === 'advisor' ? 'Advisor recommendation requested' : `${hotel?.name ?? 'Not selected'} - ${room?.name ?? ''}, ${draft.roomCount} room(s)`}`,
    `Ground transport: ${draft.groundChoice === 'vehicle' ? `${vehicle?.name ?? ''}, ${route?.pickup ?? ''} to ${route?.dropoff ?? ''}` : draft.groundChoice === 'advisor' ? 'Advisor recommendation requested' : 'Self-arranged'}`,
    `Additional flight: ${draft.flightChoice === 'flight' ? `${flight?.airline ?? ''} ${flight?.fromCode ?? ''}-${flight?.toCode ?? ''}` : draft.flightChoice === 'advisor' ? 'Advisor recommendation requested' : 'Not requested'}`,
    `Lead traveller: ${draft.fullName}`,
    `Email: ${draft.email}`,
    `Phone: ${draft.phone}`,
    `Country: ${draft.country}`,
    draft.companionNames ? `Other traveller names: ${draft.companionNames}` : '',
    draft.requests ? `Requests: ${draft.requests}` : '',
    `Indicative selected-services estimate: ${estimate.total ? `$${estimate.total.toLocaleString()} USD` : 'To be quoted'}`,
    'DEMO ONLY: No booking was confirmed, no payment was processed, and this enquiry was not sent.',
  ].filter(Boolean).join('\n');
}