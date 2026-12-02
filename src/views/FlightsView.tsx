import { OptimizedImage } from '../components/OptimizedImage';
import { FormField as Field } from '../components/FormField';
import React, { useMemo, useState } from 'react';
import {
  Plane,
  PlaneTakeoff,
  PlaneLanding,
  Calendar,
  Users,
  Search,
  ArrowRight,
  ArrowLeftRight,
  Clock,
  Luggage,
  X,
  Info,
  Sparkles,
  Filter,
  Send,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  Phone,
  Plus,
  Trash2,
  Wallet,
  Route,
  Building2,
} from 'lucide-react';
import { Currency } from '../types';
import { useDialog } from '../hooks/useDialog';
import { usePreviewAction } from '../hooks/usePreviewAction';
import { validateLeadContact } from '../utils/formValidation';
import { formatPrice } from '../data/travelData';
import { FLIGHT_OPTIONS, POPULAR_ROUTES } from '../data/flights';
import {
  AIRPORTS,
  TRAVEL_CLASSES,
  FLIGHT_NOTICE,
  FlightOption,
  TravelClass,
  TripType,
  airportByCode,
  fareForClass,
} from '../data/flightTypes';

interface FlightsViewProps {
  currency: Currency;
  initialSearch?: URLSearchParams;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
}

const todayISO = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const dateAfter = (value: string, days: number) => {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const homeDestinationCodes: Record<string, string> = {
  'Maasai Mara': 'MRE', Amboseli: 'ASV', 'Diani Beach (UKA)': 'UKA',
  'Zanzibar (ZNZ)': 'ZNZ', 'Dubai (DXB)': 'DXB', 'Nairobi (NBO)': 'NBO',
};

const durationMinutes = (value: string) =>
  (Number(value.match(/(\d+)h/)?.[1]) || 0) * 60 + (Number(value.match(/(\d+)m/)?.[1]) || 0);

const TRIP_TYPES: { key: TripType; label: string }[] = [
  { key: 'one-way', label: 'One-way' },
  { key: 'return', label: 'Return' },
  { key: 'multi-city', label: 'Multi-city' },
];

const ROUTE_TYPES = ['All', 'Domestic', 'Regional', 'International', 'Bush Charter'] as const;

export const FlightsView: React.FC<FlightsViewProps> = ({ currency, initialSearch, openBookingModal }) => {
  /* ---------- search state ---------- */
  const [tripType, setTripType] = useState<TripType>('return');
  const [from, setFrom] = useState(() => initialSearch?.get('from')?.match(/\(([A-Z]{3})\)/)?.[1] ?? 'NBO');
  const [to, setTo] = useState(() => homeDestinationCodes[initialSearch?.get('dest') ?? ''] ?? 'MBA');
  const [depDate, setDepDate] = useState(initialSearch?.get('date') || todayISO(14));
  const [retDate, setRetDate] = useState(dateAfter(initialSearch?.get('date') || todayISO(14), 5));
  const [adults, setAdults] = useState(Number(initialSearch?.get('pax')?.match(/\d+/)?.[0]) || 2);
  const [children, setChildren] = useState(0);
  const [searchError, setSearchError] = useState('');
  const [travelClass, setTravelClass] = useState<TravelClass>('Economy');
  const [legs, setLegs] = useState([
    { from: 'NBO', to: 'MBA', date: todayISO(14) },
    { from: 'MBA', to: 'ZNZ', date: todayISO(19) },
  ]);

  /* ---------- filter state ---------- */
  const [routeType, setRouteType] = useState<string>('All');
  const [stops, setStops] = useState<'any' | 'direct' | 'one-stop'>('any');
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high' | 'duration'>('recommended');

  /* ---------- summary modal ---------- */
  const [selected, setSelected] = useState<FlightOption | null>(null);
  const dialogRef = useDialog(Boolean(selected), () => setSelected(null));
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: 'United States', notes: '' });
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');
  const [formError, setFormError] = useState('');
  const { pending, prepare } = usePreviewAction();

  const effectiveFrom = tripType === 'multi-city' ? legs[0].from : from;
  const effectiveTo = tripType === 'multi-city' ? legs[0].to : to;

  const results = useMemo(() => {
    const list = FLIGHT_OPTIONS.filter((f) => {
      const inRoute = f.fromCode === effectiveFrom && f.toCode === effectiveTo;
      const inType = routeType === 'All' || f.routeType === routeType;
      const inStops = stops === 'any' || (stops === 'direct' ? f.stops === 0 : f.stops >= 1);
      return inRoute && inType && inStops;
    });

    switch (sort) {
      case 'price-low':
        return [...list].sort((a, b) => fareForClass(a, travelClass) - fareForClass(b, travelClass));
      case 'price-high':
        return [...list].sort((a, b) => fareForClass(b, travelClass) - fareForClass(a, travelClass));
      case 'duration':
        return [...list].sort((a, b) => durationMinutes(a.duration) - durationMinutes(b.duration));
      default:
        return [...list].sort((a, b) => Number(b.popular ?? false) - Number(a.popular ?? false));
    }
  }, [effectiveFrom, effectiveTo, routeType, stops, sort, travelClass]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (tripType === 'multi-city') {
      if (legs.some((leg) => leg.from === leg.to || !leg.date || leg.date < todayISO())) {
        setSearchError('Each leg needs a different origin and destination and a future departure date.');
        return;
      }
      if (legs.some((leg, index) => index > 0 && leg.date < legs[index - 1].date)) {
        setSearchError('Multi-city travel dates must follow the order of your legs.');
        return;
      }
    } else if (from === to || !depDate || depDate < todayISO()) {
      setSearchError('Choose two different airports and a departure date of today or later.');
      return;
    } else if (tripType === 'return' && (!retDate || retDate <= depDate)) {
      setSearchError('Your return flight must be after the departure date.');
      return;
    }
    setSearchError('');
    document.getElementById('flight-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const swap = () => {
    if (tripType === 'multi-city') return;
    setFrom(to);
    setTo(from);
  };

  const setLeg = (i: number, field: 'from' | 'to' | 'date', value: string) =>
    setLegs((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));

  const addLeg = () => {
    if (legs.length >= 4) return;
    const last = legs[legs.length - 1];
    setLegs((prev) => [...prev, { from: last.to, to: 'NBO', date: todayISO(14 + prev.length * 3) }]);
  };

  const removeLeg = (i: number) => setLegs((prev) => prev.filter((_, idx) => idx !== i));

  const openSummary = (f: FlightOption) => {
    setSelected(f);
    setSubmitted(false);
    setFormError('');
  };

  const submitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateLeadContact(form.name, form.email, form.phone, form.country);
    if (error) { setFormError(error); return; }
    setFormError('');
    prepare(() => {
      setReference(`TNT-DEMO-FLT-${Math.floor(100000 + Math.random() * 900000)}`);
      setSubmitted(true);
    });
  };

  const passengers = adults + children;
  const farePerPerson = selected ? fareForClass(selected, travelClass) : 0;
  const childFare = Math.round(farePerPerson * 0.75);
  const baseTotal = selected ? farePerPerson * adults + childFare * children : 0;
  const taxes = Math.round(baseTotal * 0.12);
  const grandTotal = baseTotal + taxes;

  const fromAirport = airportByCode(effectiveFrom);
  const toAirport = airportByCode(effectiveTo);

  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[48vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src="https://images.pexels.com/photos/39003449/pexels-photo-39003449.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="Aircraft flying against a sunset sky"
            className="w-full h-full object-cover animate-kenburns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/70 to-[#123B35]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-[#0B2420]/40" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-20 pb-10">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-3">
              <span className="gold-rule" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E]">
                25 Sample Routes · Kenya & Beyond
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.08] mt-5">
              Flights, Perfectly
              <br />
              <span className="gold-text-gradient italic">Planned.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
              From Nairobi’s bush airstrips to the world’s great cities — search scheduled flights,
              safari charters and international connections in one place.
            </p>
          </div>
        </div>
      </section>

      {/* ================= SAMPLE NOTICE ================= */}
      <div className="bg-[#C99A4A] text-[#0B2420]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-start gap-2 text-[11px] font-semibold">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{FLIGHT_NOTICE}</span>
        </div>
      </div>

      {/* ================= SEARCH PANEL ================= */}
      <section className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Trip type tabs */}
          <div className="flex items-center gap-1.5 mb-5 overflow-x-auto">
            {TRIP_TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTripType(t.key)}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  tripType === t.key
                    ? 'bg-[#123B35] text-[#DFB25E] shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
            <span className="ml-auto hidden md:flex items-center gap-1.5 text-[11px] text-gray-500">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C99A4A]" />
              IATA-accredited partner airlines
            </span>
          </div>

          {tripType !== 'multi-city' ? (
            <form onSubmit={handleSearch} noValidate className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
              <div className="relative">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <PlaneTakeoff className="w-3 h-3 mr-1 text-[#C99A4A]" /> From
                </label>
                <select
                  aria-label="Departure airport"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  {AIRPORTS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.city} ({a.code})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={swap}
                  aria-label="Swap origin and destination"
                  className="absolute -right-2.5 top-7 z-10 w-6 h-6 rounded-full bg-[#C99A4A] text-[#0B2420] flex items-center justify-center shadow hover:bg-[#DFB25E] transition-colors cursor-pointer"
                >
                  <ArrowLeftRight className="w-3 h-3" />
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <PlaneLanding className="w-3 h-3 mr-1 text-[#C99A4A]" /> To
                </label>
                <select
                  aria-label="Arrival airport"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  {AIRPORTS.map((a) => (
                    <option key={a.code} value={a.code}>
                      {a.city} ({a.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" /> Departure date
                </label>
                <input
                  type="date"
                  aria-label="Departure date"
                  min={todayISO()}
                  value={depDate}
                  onChange={(e) => setDepDate(e.target.value)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" /> Return date
                </label>
                <input
                  type="date"
                  aria-label="Return date"
                  min={depDate || todayISO()}
                  value={retDate}
                  disabled={tripType === 'one-way'}
                  onChange={(e) => setRetDate(e.target.value)}
                  className={`w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] ${
                    tripType === 'one-way' ? 'opacity-40 cursor-not-allowed' : ''
                  }`}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <Users className="w-3 h-3 mr-1 text-[#C99A4A]" /> Passengers
                </label>
                <select
                  aria-label="Number of passengers"
                  value={`${adults}-${children}`}
                  onChange={(e) => {
                    const [a, c] = e.target.value.split('-').map(Number);
                    setAdults(a);
                    setChildren(c);
                  }}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  <option value="1-0">1 adult</option>
                  <option value="2-0">2 adults</option>
                  <option value="2-1">2 adults, 1 child</option>
                  <option value="2-2">2 adults, 2 children</option>
                  <option value="3-0">3 adults</option>
                  <option value="4-0">4 adults</option>
                  <option value="4-2">4 adults, 2 children</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <Building2 className="w-3 h-3 mr-1 text-[#C99A4A]" /> Travel class
                </label>
                <select
                  aria-label="Travel class"
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value as TravelClass)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  {TRAVEL_CLASSES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" /> Search Flights
              </button>
            </form>
          ) : (
            <form onSubmit={handleSearch} noValidate className="space-y-3">
              {legs.map((leg, i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end p-3 rounded-2xl bg-[#F7F5EF] border border-gray-100">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#C99A4A] lg:col-span-4 flex items-center justify-between">
                    <span>Leg {i + 1}</span>
                    {legs.length > 2 && (
                      <button type="button" onClick={() => removeLeg(i)} className="text-rose-500 hover:text-rose-700 flex items-center gap-1 cursor-pointer">
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    )}
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">From</label>
                    <select aria-label={`Leg ${i + 1} departure airport`} value={leg.from} onChange={(e) => setLeg(i, 'from', e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer">
                      {AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">To</label>
                    <select aria-label={`Leg ${i + 1} arrival airport`} value={leg.to} onChange={(e) => setLeg(i, 'to', e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer">
                      {AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Date</label>
                    <input type="date" aria-label={`Leg ${i + 1} travel date`} min={todayISO()} value={leg.date} onChange={(e) => setLeg(i, 'date', e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A]" />
                  </div>
                  <div className="flex items-end gap-2">
                    <div className="flex-1">
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Passengers & class</label>
                      <select aria-label="Passengers for multi-city search" value={`${adults}-${children}`} onChange={(e) => { const [a, c] = e.target.value.split('-').map(Number); setAdults(a); setChildren(c); }} className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer">
                        <option value="1-0">1 adult</option>
                        <option value="2-0">2 adults</option>
                        <option value="2-1">2 adults, 1 child</option>
                        <option value="2-2">2 adults, 2 children</option>
                        <option value="4-0">4 adults</option>
                      </select>
                    </div>
                    <select aria-label="Travel class for multi-city search" value={travelClass} onChange={(e) => setTravelClass(e.target.value as TravelClass)} className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer">
                      {TRAVEL_CLASSES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center gap-3">
                {legs.length < 4 && (
                  <button type="button" onClick={addLeg} className="px-4 py-2.5 rounded-xl border border-dashed border-[#C99A4A] text-[#A57832] text-[11px] font-bold uppercase tracking-wider hover:bg-[#F7F5EF] transition-colors cursor-pointer flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5" /> Add another leg
                  </button>
                )}
                <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all flex items-center gap-2 cursor-pointer">
                  <Search className="w-4 h-4" /> Search Multi-city
                </button>
                <span className="text-[10px] text-gray-500">Sample options shown for leg 1 — our team prices all legs on request.</span>
              </div>
            </form>
          )}
          {searchError && <p role="alert" className="mt-3 text-xs font-semibold text-[#A34430]">{searchError}</p>}

          {/* Popular routes */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" /> Popular routes:
            </span>
            {POPULAR_ROUTES.map((r) => (
              <button
                key={r.label}
                type="button"
                onClick={() => {
                  setTripType('return');
                  setFrom(r.from);
                  setTo(r.to);
                  setSearchError('');
                  document.getElementById('flight-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="px-3 py-1.5 rounded-full bg-[#F7F5EF] border border-gray-200 text-[11px] font-semibold text-[#123B35] hover:border-[#C99A4A] hover:bg-white transition-colors cursor-pointer"
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RESULTS ================= */}
      <section id="flight-results" className="py-12 bg-[#F7F5EF] scroll-mt-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A]">
                {tripType === 'multi-city' ? 'Multi-city · showing leg 1' : TRIP_TYPES.find((t) => t.key === tripType)?.label}
              </span>
              <h2 aria-live="polite" className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">
                {fromAirport?.city} ({effectiveFrom}) → {toAirport?.city} ({effectiveTo})
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {results.length} sample {results.length === 1 ? 'flight' : 'flights'} · {travelClass} · {passengers} {passengers === 1 ? 'passenger' : 'passengers'} · fares are indicative
              </p>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#123B35] font-medium bg-white px-3.5 py-2 rounded-full border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[#C99A4A]" />
              <span>Live airline inventory coming soon</span>
            </div>
          </div>

          {/* Filter bar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-6 flex flex-col lg:flex-row lg:items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center shrink-0">
              <Filter className="w-3.5 h-3.5 mr-1.5 text-[#C99A4A]" /> Filters
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ROUTE_TYPES.map((t) => (
                <button
                  key={t}
                  onClick={() => setRouteType(t)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    routeType === t
                      ? 'bg-[#123B35] border-[#123B35] text-[#DFB25E]'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#C99A4A]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 lg:ml-auto">
              {(['any', 'direct', 'one-stop'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStops(s)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    stops === s
                      ? 'bg-[#C99A4A] border-[#C99A4A] text-[#0B2420]'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#C99A4A]'
                  }`}
                >
                  {s === 'any' ? 'Any stops' : s === 'direct' ? 'Direct only' : '1 stop'}
                </button>
              ))}
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="bg-[#F7F5EF] border border-gray-200 rounded-full px-3 py-1.5 text-[11px] font-semibold text-gray-700 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                <option value="recommended">Recommended</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="duration">Shortest duration</option>
              </select>
            </div>
          </div>

          {/* Cards */}
          {results.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl p-8 border border-gray-200">
              <Plane className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-gray-700">No sample flights match this search</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                Try a popular route above, remove the stops or route-type filter, or prepare an enquiry for this route.
              </p>
              {(routeType !== 'All' || stops !== 'any') && <button type="button" onClick={() => { setRouteType('All'); setStops('any'); }} className="mt-4 mr-3 rounded-xl border border-[#123B35]/30 px-5 py-2.5 text-xs font-semibold text-[#123B35] cursor-pointer">Clear flight filters</button>}
              <button
                onClick={() => openBookingModal('flight', `Flight enquiry: ${effectiveFrom} to ${effectiveTo}`)}
                className="mt-5 px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Request This Route
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((f) => (
                <FlightCard
                  key={f.id}
                  flight={f}
                  travelClass={travelClass}
                  currency={currency}
                  onSelect={() => openSummary(f)}
                />
              ))}
            </div>
          )}

          <div className="mt-8 p-4 rounded-2xl bg-white border border-dashed border-[#C99A4A]/50 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-600 leading-relaxed">
              <strong className="text-[#0B2420]">Sample data notice:</strong> {FLIGHT_NOTICE} Bush charter
              flights allow 15 kg in soft duffel bags; we offer complimentary luggage storage in Nairobi.
            </p>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-16 bg-[#123B35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFB25E] flex items-center mb-2">
              <Sparkles className="w-4 h-4 mr-2" /> Private Charters & Group Travel
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Need a Private Aircraft or Group Booking?</h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl">
              We coordinate private charters, helicopters and group blocks across East Africa with Wilson
              Airport VIP lounge access. Tell us your dates and party size.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => openBookingModal('flight', 'Private Air Charter')}
              className="w-full py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowRight className="w-4 h-4" /> Request Private Charter
            </button>
            <a
              href="#support"
              className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" /> WhatsApp Flight Desk
            </a>
            <a href="#support" className="text-center text-[11px] text-[#DFB25E] hover:underline flex items-center justify-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Contact details to be added
            </a>
          </div>
        </div>
      </section>

      {/* ================= BOOKING SUMMARY MODAL ================= */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Flight enquiry for ${selected.airline}`} tabIndex={-1} className="relative w-full max-w-2xl bg-[#0B2420] text-white rounded-3xl shadow-2xl border border-[#C99A4A]/40 overflow-hidden my-6 max-h-[90vh] overflow-y-auto">
            <div className="bg-[#123B35] px-6 py-5 border-b border-[#C99A4A]/30 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-[#C99A4A]/20 flex items-center justify-center border border-[#C99A4A]/40">
                  <Plane className="w-5 h-5 text-[#DFB25E]" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">Booking Summary</h3>
                  <p className="text-xs text-[#DFB25E]">Sample itinerary · indicative fare</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close flight summary" className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="p-8 text-center space-y-5">
                <CheckCircle2 className="w-14 h-14 text-[#DFB25E] mx-auto" />
                <h4 className="font-display text-2xl font-bold">Asante Sana, {form.name.split(' ')[0]}!</h4>
                <p className="text-xs text-gray-300 max-w-md mx-auto">
                  Your flight enquiry preview is ready. No airline was contacted and no seat was held.
                  Live fares and ticketing will be connected later.
                </p>
                <div className="inline-block text-left text-[11px] bg-[#123B35]/80 border border-[#C99A4A]/30 rounded-xl p-4 space-y-1.5">
                  <p><strong>Reference:</strong> <span className="font-mono text-[#DFB25E]">{reference}</span></p>
                  <p><strong>Flight:</strong> {selected.airline} {selected.flightNumber}</p>
                  <p><strong>Route:</strong> {selected.fromCode} → {selected.toCode} · {selected.departureTime}</p>
                  <p><strong>Passengers:</strong> {passengers} · {travelClass}</p>
                  <p><strong>Indicative total:</strong> {formatPrice(grandTotal, currency)}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <a href="#support" className="px-5 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5" /> Open WhatsApp support
                  </a>
                  <button onClick={() => setSelected(null)} className="px-5 py-2.5 bg-[#123B35] text-white border border-white/20 rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer">
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitEnquiry} noValidate aria-busy={pending} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                {formError && <p role="alert" className="rounded-lg border border-rose-400/40 bg-rose-950/40 px-4 py-2 text-xs text-rose-100">{formError}</p>}
                {/* Flight summary */}
                <div className="p-4 rounded-2xl bg-[#123B35]/70 border border-[#C99A4A]/25">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold text-white">{selected.airline}</span>
                    <span className="text-[10px] font-mono text-gray-400">{selected.flightNumber} · {selected.aircraft}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xl font-bold text-white">{selected.fromCode}</span>
                      <span className="block text-xs font-semibold text-[#DFB25E]">{selected.departureTime}</span>
                      <span className="block text-[10px] text-gray-400">{selected.fromCity}</span>
                    </div>
                    <div className="flex flex-col items-center px-2">
                      <span className="text-[10px] text-gray-400">{selected.duration}</span>
                      <div className="flex items-center gap-1 my-1">
                        <span className="w-8 h-0.5 bg-[#C99A4A]" />
                        <Plane className="w-3.5 h-3.5 text-[#C99A4A] rotate-90" />
                        <span className="w-8 h-0.5 bg-[#C99A4A]" />
                      </div>
                      <span className={`text-[10px] font-semibold ${selected.stops === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selected.stops === 0 ? 'Direct' : `1 stop · ${selected.layoverCity}`}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-xl font-bold text-white">{selected.toCode}</span>
                      <span className="block text-xs font-semibold text-[#DFB25E]">{selected.arrivalTime}</span>
                      <span className="block text-[10px] text-gray-400">{selected.toCity}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-300">
                    <span className="flex items-center"><Clock className="w-3 h-3 mr-1 text-[#C99A4A]" />{selected.duration}</span>
                    <span className="flex items-center"><Luggage className="w-3 h-3 mr-1 text-[#C99A4A]" />{selected.baggage}</span>
                    <span className="flex items-center"><Route className="w-3 h-3 mr-1 text-[#C99A4A]" />{selected.operatingDays}</span>
                  </div>
                </div>

                {/* Fare breakdown */}
                <div className="p-4 rounded-2xl bg-[#123B35]/70 border border-[#C99A4A]/25">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#DFB25E] mb-3 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" /> Indicative Fare Breakdown
                  </h4>
                  <div className="space-y-2 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-gray-300">{travelClass} fare × {adults} {adults === 1 ? 'adult' : 'adults'}</span>
                      <span className="text-white font-semibold">{formatPrice(farePerPerson * adults, currency)}</span>
                    </div>
                    {children > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-300">Child fare (75%) × {children}</span>
                        <span className="text-white font-semibold">{formatPrice(childFare * children, currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-300">Sample taxes & airport fees (12%)</span>
                      <span className="text-white font-semibold">{formatPrice(taxes, currency)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/15">
                      <span className="font-bold text-white">Indicative total</span>
                      <span className="font-display text-lg font-bold text-[#DFB25E]">{formatPrice(grandTotal, currency)}</span>
                    </div>
                  </div>
                  <p className="mt-2 text-[9px] text-gray-500 flex items-start gap-1">
                    <Info className="w-3 h-3 shrink-0 mt-0.5" />
                    Sample pricing only. Live airline availability and confirmed fares will be connected later.
                  </p>
                </div>

                {/* Traveller details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field dark label="Lead traveller name *">
                    <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Amelia Carter" className={inputCls} />
                  </Field>
                  <Field dark label="Email *">
                    <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={inputCls} />
                  </Field>
                  <Field dark label="Phone / WhatsApp *">
                    <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 010 2030" className={inputCls} />
                  </Field>
                  <Field dark label="Country of residence *">
                    <select required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className={inputCls}>
                      {['United States', 'United Kingdom', 'Canada', 'Germany', 'France', 'Netherlands', 'South Africa', 'UAE', 'Kenya', 'Australia', 'Other'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </Field>
                </div>
                <Field dark label="Special requests (seats, assistance, extra baggage)">
                  <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Window seats, wheelchair assistance, extra bag…" className={`${inputCls} resize-none`} />
                </Field>

                <div className="flex flex-wrap gap-3">
                  <button type="submit" disabled={pending} className="flex-1 py-3 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait disabled:opacity-70">
                    <Send className="w-4 h-4" /> {pending ? 'Preparing preview...' : 'Prepare flight enquiry'}
                  </button>
                  <button type="button" onClick={() => openBookingModal('flight', `${selected.airline} ${selected.fromCode} to ${selected.toCode}`)} className="px-5 py-3 bg-[#123B35] text-[#DFB25E] border border-[#C99A4A]/40 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
                    Add to trip plan
                  </button>
                  <button type="button" onClick={() => setSelected(null)} className="px-5 py-3 bg-[#123B35] text-white border border-white/20 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
                    Back
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ===================== FLIGHT CARD ===================== */
const FlightCard: React.FC<{
  flight: FlightOption;
  travelClass: TravelClass;
  currency: Currency;
  onSelect: () => void;
}> = ({ flight, travelClass, currency, onSelect }) => {
  const fare = fareForClass(flight, travelClass);
  return (
    <article className="premium-card bg-white rounded-3xl border border-gray-100 transition-all duration-300 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center gap-5">
      {/* Airline */}
      <div className="lg:w-44 shrink-0 flex lg:flex-col items-center lg:items-start gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center shrink-0">
          <Plane className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-[#0B2420] leading-tight">{flight.airline}</h3>
          <span className="text-[10px] font-mono text-gray-500">{flight.flightNumber}</span>
          <span className="block text-[10px] text-gray-500 mt-0.5">{flight.aircraft}</span>
          {flight.popular && (
            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-[#C99A4A]/15 text-[#A57832] text-[9px] font-bold uppercase tracking-wider border border-[#C99A4A]/30">
              Popular
            </span>
          )}
        </div>
      </div>

      {/* Route */}
      <div className="flex-1 flex items-center justify-between gap-3 py-3 border-y lg:border-y-0 lg:border-x border-gray-100 px-2 lg:px-6">
        <div>
          <span className="font-mono text-2xl font-bold text-[#123B35]">{flight.fromCode}</span>
          <span className="block text-sm font-bold text-[#0B2420]">{flight.departureTime}</span>
          <span className="block text-[10px] text-gray-500">{flight.fromCity}</span>
        </div>
        <div className="flex flex-col items-center px-2 min-w-[110px]">
          <span className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" /> {flight.duration}
          </span>
          <div className="flex items-center gap-1 my-1.5 w-full">
            <span className="flex-1 h-0.5 bg-[#C99A4A]" />
            <Plane className="w-4 h-4 text-[#C99A4A] rotate-90 shrink-0" />
            <span className="flex-1 h-0.5 bg-[#C99A4A]" />
          </div>
          <span className={`text-[10px] font-bold ${flight.stops === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
            {flight.stops === 0 ? 'Direct' : `1 stop · ${flight.layoverCity} (${flight.layoverDuration})`}
          </span>
        </div>
        <div className="text-right">
          <span className="font-mono text-2xl font-bold text-[#123B35]">{flight.toCode}</span>
          <span className="block text-sm font-bold text-[#0B2420]">{flight.arrivalTime}</span>
          <span className="block text-[10px] text-gray-500">{flight.toCity}</span>
        </div>
      </div>

      {/* Meta + fare */}
      <div className="lg:w-52 shrink-0 flex lg:flex-col items-center lg:items-end justify-between gap-3">
        <div className="text-[10px] text-gray-500 space-y-1 lg:text-right">
          <span className="flex lg:justify-end items-center gap-1"><Luggage className="w-3 h-3 text-[#C99A4A]" />{flight.baggage}</span>
          <span className="flex lg:justify-end items-center gap-1"><Route className="w-3 h-3 text-[#C99A4A]" />{flight.operatingDays}</span>
          <span className="flex lg:justify-end items-center gap-1"><Building2 className="w-3 h-3 text-[#C99A4A]" />{flight.routeType}</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-gray-400 block">Indicative fare · {travelClass}</span>
          <span className="font-display text-2xl font-bold text-[#123B35]">{formatPrice(fare, currency)}</span>
          <span className="text-[10px] text-gray-500 block">per person</span>
        </div>
        <button
          onClick={onSelect}
          className="btn-depth px-5 py-2.5 rounded-xl bg-[#123B35] hover:bg-gradient-to-r hover:from-[#DFB25E] hover:to-[#C99A4A] hover:text-[#0B2420] text-white text-[11px] font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer whitespace-nowrap"
        >
          Select Flight
        </button>
      </div>
    </article>
  );
};

const inputCls =
  'w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-400 focus:outline-none';

export default FlightsView;
