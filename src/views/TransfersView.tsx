import { OptimizedImage } from '../components/OptimizedImage';
import { FormField as Field } from '../components/FormField';
import React, { useMemo, useState } from 'react';
import {
  Car,
  MapPin,
  Calendar,
  Clock,
  Users,
  Luggage,
  Search,
  Check,
  X,
  Info,
  Sparkles,
  ShieldCheck,
  Phone,
  MessageSquare,
  Send,
  CheckCircle2,
  Wallet,
  Route,
  Gauge,
  Timer,
  ArrowRight,
} from 'lucide-react';
import { Currency } from '../types';
import { useDialog } from '../hooks/useDialog';
import { usePreviewAction } from '../hooks/usePreviewAction';
import { validateLeadContact } from '../utils/formValidation';
import { formatPrice } from '../data/travelData';
import { VEHICLES, getRouteFor } from '../data/transfers';
import {
  VEHICLE_CATEGORIES,
  PICKUP_AIRPORTS,
  DROPOFF_LOCATIONS,
  TRANSFER_NOTICE,
  TransferVehicle,
  VehicleCategory,
  estimateFare,
} from '../data/transferTypes';

interface TransfersViewProps {
  currency: Currency;
  initialSearch?: URLSearchParams;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
}

const todayISO = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const pickupFromSearch = (label: string) => {
  if (label.includes('JKIA')) return PICKUP_AIRPORTS[0];
  if (label.includes('WIL')) return PICKUP_AIRPORTS[1];
  if (label.includes('MBA')) return PICKUP_AIRPORTS[2];
  if (label.includes('UKA')) return PICKUP_AIRPORTS[3];
  return PICKUP_AIRPORTS[0];
};

const dropoffFromSearch = (label: string) => {
  if (label.includes('Nairobi City')) return DROPOFF_LOCATIONS[0];
  if (label.includes('Lake Naivasha')) return DROPOFF_LOCATIONS[3];
  if (label.includes('Maasai Mara')) return DROPOFF_LOCATIONS[4];
  if (label.includes('Diani Beach')) return DROPOFF_LOCATIONS[5];
  if (label.includes('Mombasa')) return DROPOFF_LOCATIONS[6];
  return DROPOFF_LOCATIONS.find((location) => location === label) ?? DROPOFF_LOCATIONS[0];
};

export const TransfersView: React.FC<TransfersViewProps> = ({ currency, initialSearch, openBookingModal }) => {
  /* ---------- booking form state ---------- */
  const [pickup, setPickup] = useState(() => pickupFromSearch(initialSearch?.get('from') ?? ''));
  const [dropoff, setDropoff] = useState(() => dropoffFromSearch(initialSearch?.get('dest') ?? ''));
  const [date, setDate] = useState(initialSearch?.get('date') || todayISO(1));
  const [time, setTime] = useState('10:00');
  const [passengers, setPassengers] = useState(Number(initialSearch?.get('veh')?.match(/\d+-([0-9]+)/)?.[1]) || 2);
  const [luggage, setLuggage] = useState(2);
  const [category, setCategory] = useState<'All' | VehicleCategory>(() => {
    const vehicle = initialSearch?.get('veh') ?? '';
    return vehicle.includes('SUV') ? 'SUV' : vehicle.includes('Van') ? 'Van' : vehicle.includes('Minibus') || vehicle.includes('Safari 4x4') ? 'Group Shuttle' : 'All';
  });
  const [searchError, setSearchError] = useState('');
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high' | 'capacity'>('recommended');

  /* ---------- summary modal ---------- */
  const [selected, setSelected] = useState<TransferVehicle | null>(null);
  const dialogRef = useDialog(Boolean(selected), () => setSelected(null));
  const [form, setForm] = useState({ name: '', email: '', phone: '', country: 'United States', notes: '' });
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');
  const [formError, setFormError] = useState('');
  const { pending, prepare } = usePreviewAction();

  const route = getRouteFor(pickup, dropoff);
  const routeFactor = route ? route.factor : 1.0;
  const routeDistance = route ? route.distanceKm : 0;
  const routeTime = route ? route.estimatedTime : 'Quote required';

  const vehicles = useMemo(() => {
    const list = VEHICLES.filter((v) => category === 'All' || v.category === category);
    switch (sort) {
      case 'price-low':
        return [...list].sort((a, b) => a.basePriceUSD - b.basePriceUSD);
      case 'price-high':
        return [...list].sort((a, b) => b.basePriceUSD - a.basePriceUSD);
      case 'capacity':
        return [...list].sort((a, b) => b.passengers - a.passengers);
      default:
        return list;
    }
  }, [category, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || date < todayISO()) {
      setSearchError('Choose a pickup date of today or later.');
      return;
    }
    if (!time) {
      setSearchError('Choose a pickup time.');
      return;
    }
    setSearchError('');
    document.getElementById('vehicle-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openSummary = (v: TransferVehicle) => {
    setSelected(v);
    setSubmitted(false);
    setFormError('');
  };

  const submitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateLeadContact(form.name, form.email, form.phone, form.country);
    if (error) { setFormError(error); return; }
    if (!date || date < todayISO() || !time) { setFormError('Choose a valid future pickup date and time.'); return; }
    setFormError('');
    prepare(() => {
      setReference(`TNT-DEMO-TRF-${Math.floor(100000 + Math.random() * 900000)}`);
      setSubmitted(true);
    });
  };

  const fare = selected ? estimateFare(selected.basePriceUSD, routeFactor) : 0;
  const tolls = selected && route ? Math.round(fare * 0.08) : 0;
  const total = fare + tolls;

  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[48vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src="https://images.pexels.com/photos/36377051/pexels-photo-36377051.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="Professional chauffeur standing beside a luxury SUV"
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
                12 Vehicles · 6 Categories · Fixed Sample Rates
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.08] mt-5">
              Airport Transfers,
              <br />
              <span className="gold-text-gradient italic">Perfectly On Time.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
              Meet-and-greet chauffeurs at every Kenyan and regional airport, with flight tracking,
              expressway tolls and a fixed indicative price before you travel.
            </p>
          </div>
        </div>
      </section>

      {/* ================= SAMPLE NOTICE ================= */}
      <div className="bg-[#C99A4A] text-[#0B2420]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-start gap-2 text-[11px] font-semibold">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{TRANSFER_NOTICE}</span>
        </div>
      </div>

      {/* ================= BOOKING FORM ================= */}
      <section className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#123B35] flex items-center mb-4">
            <Car className="w-4 h-4 mr-2 text-[#C99A4A]" /> Book Your Transfer
          </h2>

          <form onSubmit={handleSearch} noValidate className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" /> Pickup airport
              </label>
              <select
                aria-label="Pickup airport"
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {PICKUP_AIRPORTS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" /> Drop-off location
              </label>
              <select
                aria-label="Drop-off location"
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {DROPOFF_LOCATIONS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" /> Pickup date
              </label>
              <input
                type="date"
                aria-label="Pickup date"
                min={todayISO()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Clock className="w-3 h-3 mr-1 text-[#C99A4A]" /> Pickup time
              </label>
              <input
                type="time"
                aria-label="Pickup time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Users className="w-3 h-3 mr-1 text-[#C99A4A]" /> Passengers
              </label>
              <select
                aria-label="Number of passengers"
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'passenger' : 'passengers'}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Luggage className="w-3 h-3 mr-1 text-[#C99A4A]" /> Luggage
              </label>
              <select
                aria-label="Number of bags"
                value={luggage}
                onChange={(e) => setLuggage(Number(e.target.value))}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {[0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'bag' : 'bags'}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" /> Find Vehicles
            </button>
          </form>
          {searchError && <p role="alert" className="mt-3 text-xs font-semibold text-[#A34430]">{searchError}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5 text-[#C99A4A]" />
              {pickup} → {dropoff}
            </span>
            <span className="hidden sm:inline text-gray-300">|</span>
            <span className="flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-[#C99A4A]" />
              {route ? `Approx. ${routeDistance} km / ${routeTime}` : 'Custom route - quote required'}
            </span>
            <span className="hidden sm:inline text-gray-300">|</span>
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#C99A4A]" />
              Rates are indicative sample prices — live dispatch coming later.
            </span>
          </div>
        </div>
      </section>

      {/* ================= CATEGORY FILTERS ================= */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">Vehicle type:</span>
            {(['All', ...VEHICLE_CATEGORIES] as const).map((c) => {
              const count = c === 'All' ? VEHICLES.length : VEHICLES.filter((v) => v.category === c).length;
              const active = category === c;
              return (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#123B35] border-[#123B35] text-[#DFB25E] shadow-sm'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#C99A4A] hover:text-[#123B35]'
                  }`}
                >
                  {c} <span className={active ? 'text-gray-300' : 'text-gray-400'}>({count})</span>
                </button>
              );
            })}
            <select
              aria-label="Sort transfer vehicles"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="ml-auto bg-[#F7F5EF] border border-gray-200 rounded-full px-3 py-1.5 text-[11px] font-semibold text-gray-700 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
            >
              <option value="recommended">Recommended</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="capacity">Largest capacity</option>
            </select>
          </div>
        </div>
      </section>

      {/* ================= VEHICLE RESULTS ================= */}
      <section id="vehicle-results" className="py-12 bg-[#F7F5EF] scroll-mt-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A]">
                {category === 'All' ? 'All Vehicle Types' : category}
              </span>
              <h2 aria-live="polite" className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">
                {vehicles.length} sample {vehicles.length === 1 ? 'vehicle' : 'vehicles'}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {route ? `Indicative options for ${pickup} to ${dropoff} (${routeDistance} km)` : `No sample fare for ${pickup} to ${dropoff}. Displaying base vehicle rates; request a custom quote.`}
              </p>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#123B35] font-medium bg-white px-3.5 py-2 rounded-full border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[#C99A4A]" />
              <span>Licensed drivers · flight tracking</span>
            </div>
          </div>

          {vehicles.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl p-8 border border-gray-200">
              <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-gray-700">No vehicles in this category</h3>
              <p className="text-xs text-gray-500 mt-1">Try another vehicle type or reset the filter.</p>
              <button
                onClick={() => setCategory('All')}
                className="mt-5 px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Show All Vehicles
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {vehicles.map((v) => {
                const price = estimateFare(v.basePriceUSD, routeFactor);
                const fits = v.passengers >= passengers && v.luggage >= luggage;
                return (
                  <article
                    key={v.id}
                    className="premium-card group bg-white rounded-3xl overflow-hidden border border-gray-100 transition-all duration-300 flex flex-col"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <OptimizedImage
                        src={v.image}
                        alt={v.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-[10px] font-extrabold uppercase tracking-wider shadow">
                        {v.category}
                      </span>
                      {!fits && (
                        <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-rose-600/90 text-white text-[10px] font-bold">
                          Too small for party
                        </span>
                      )}
                      <div className="absolute bottom-3 left-4 right-4 flex items-center gap-3 text-white text-[11px]">
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-[#DFB25E]" /> {v.passengers} passengers
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Luggage className="w-3.5 h-3.5 text-[#DFB25E]" /> {v.luggage} bags
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#0B2420] group-hover:text-[#123B35] transition-colors">
                          {v.name}
                        </h3>
                        <p className="text-[11px] text-gray-500 mt-0.5">{v.recommendedFor}</p>
                        <ul className="mt-3 space-y-1.5">
                          {v.features.slice(0, 3).map((f) => (
                            <li key={f} className="flex items-start gap-2 text-[11px] text-gray-700">
                              <Check className="w-3.5 h-3.5 text-[#C99A4A] shrink-0 mt-0.5" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 pt-4 border-t border-gray-100 flex items-end justify-between gap-3">
                        <div>
                          <span className="text-[10px] text-gray-400 block">{route ? 'Indicative route price' : 'Indicative base fare only'}</span>
                          <span className="font-display text-xl font-bold text-[#123B35]">
                            {formatPrice(price, currency)}
                          </span>
                          <span className="text-[10px] text-gray-500 block">per vehicle · one way</span>
                        </div>
                        <button
                          onClick={() => openSummary(v)}
                          disabled={!fits}
                          className="btn-depth px-4 py-2.5 rounded-xl bg-[#123B35] hover:bg-gradient-to-r hover:from-[#DFB25E] hover:to-[#C99A4A] hover:text-[#0B2420] text-white text-[11px] font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {fits ? 'Request Transfer' : 'Not enough capacity'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="mt-8 p-4 rounded-2xl bg-white border border-dashed border-[#C99A4A]/50 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-600 leading-relaxed">
              <strong className="text-[#0B2420]">Sample data notice:</strong> {TRANSFER_NOTICE} All vehicles
              include a licensed driver, meet &amp; greet at arrivals, flight tracking and Nairobi Expressway
              tolls where applicable.
            </p>
          </div>
        </div>
      </section>

      {/* ================= PERKS ================= */}
      <section className="py-14 bg-[#123B35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'Meet & Greet Included',
              text: 'Your chauffeur waits inside the arrivals terminal with a name board and assists with luggage and customs.',
            },
            {
              icon: Timer,
              title: 'Flight Tracking & 60-Min Free Wait',
              text: 'We monitor your flight in real time and include a free 60-minute waiting period after landing.',
            },
            {
              icon: Gauge,
              title: 'Fixed Indicative Prices',
              text: 'Prices on this demo are indicative. A final route price and any fees would be confirmed in writing.',
            },
          ].map((p) => (
            <div key={p.title} className="p-6 rounded-2xl bg-[#0B2420] border border-[#C99A4A]/25">
              <p.icon className="w-7 h-7 text-[#DFB25E] mb-3" />
              <h3 className="font-display text-base font-bold">{p.title}</h3>
              <p className="text-[11px] text-gray-300 mt-1.5 leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center mb-2">
              <Sparkles className="w-4 h-4 mr-2" /> Multi-Vehicle & Corporate Groups
            </span>
            <h2 className="font-display text-3xl font-bold text-[#0B2420]">
              Need a Fleet for a Group or Event?
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2 max-w-xl">
              We coordinate multi-vehicle convoys for weddings, conferences and safari groups, with a
              dedicated coordinator and consolidated invoicing.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => openBookingModal('transfer', 'Multi-Vehicle Fleet Request')}
              className="w-full py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowRight className="w-4 h-4" /> Request a Fleet Quote
            </button>
            <a
              href="#support"
              className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4" /> WhatsApp Transfer Desk
            </a>
            <a href="#support" className="text-center text-[11px] text-[#123B35] hover:text-[#C99A4A] flex items-center justify-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Contact details to be added
            </a>
          </div>
        </div>
      </section>

      {/* ================= BOOKING SUMMARY MODAL ================= */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Transfer enquiry for ${selected.name}`} tabIndex={-1} className="relative w-full max-w-2xl bg-[#0B2420] text-white rounded-3xl shadow-2xl border border-[#C99A4A]/40 overflow-hidden my-6 max-h-[90vh] overflow-y-auto">
            <div className="bg-[#123B35] px-6 py-5 border-b border-[#C99A4A]/30 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-[#C99A4A]/20 flex items-center justify-center border border-[#C99A4A]/40">
                  <Car className="w-5 h-5 text-[#DFB25E]" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">Transfer Booking Summary</h3>
                  <p className="text-xs text-[#DFB25E]">Sample request · indicative fare</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close transfer summary" className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="p-8 text-center space-y-5">
                <CheckCircle2 className="w-14 h-14 text-[#DFB25E] mx-auto" />
                <h4 className="font-display text-2xl font-bold">Asante Sana, {form.name.split(' ')[0]}!</h4>
                <p className="text-xs text-gray-300 max-w-md mx-auto">
                  Your transfer enquiry preview is ready. No vehicle was dispatched or reserved.
                  A final route price would need to be confirmed in writing.
                </p>
                <div className="inline-block text-left text-[11px] bg-[#123B35]/80 border border-[#C99A4A]/30 rounded-xl p-4 space-y-1.5">
                  <p><strong>Reference:</strong> <span className="font-mono text-[#DFB25E]">{reference}</span></p>
                  <p><strong>Vehicle:</strong> {selected.name}</p>
                  <p><strong>Route:</strong> {pickup} → {dropoff}</p>
                  <p><strong>Pickup:</strong> {date} at {time}</p>
                   <p><strong>{route ? 'Indicative total' : 'Indicative base fare only'}:</strong> {formatPrice(total, currency)}</p>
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
              <form onSubmit={submitRequest} noValidate aria-busy={pending} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                {formError && <p role="alert" className="rounded-lg border border-rose-400/40 bg-rose-950/40 px-4 py-2 text-xs text-rose-100">{formError}</p>}
                {/* Vehicle + trip summary */}
                <div className="p-4 rounded-2xl bg-[#123B35]/70 border border-[#C99A4A]/25 flex gap-4">
                  <OptimizedImage src={selected.image} alt={selected.name} className="w-24 h-20 rounded-xl object-cover shrink-0" />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-white">{selected.name}</h4>
                      <span className="px-2 py-0.5 rounded-md bg-[#C99A4A] text-[#0B2420] text-[9px] font-extrabold uppercase tracking-wider">
                        {selected.category}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-300">
                      <span className="flex items-center"><Users className="w-3 h-3 mr-1 text-[#C99A4A]" />{selected.passengers} passengers</span>
                      <span className="flex items-center"><Luggage className="w-3 h-3 mr-1 text-[#C99A4A]" />{selected.luggage} bags</span>
                       <span className="flex items-center"><Route className="w-3 h-3 mr-1 text-[#C99A4A]" />{route ? `${routeDistance} km / ${routeTime}` : 'Custom route / quote required'}</span>
                    </div>
                    <div className="mt-2 flex items-start gap-1.5 text-[10px] text-gray-300">
                      <MapPin className="w-3 h-3 text-[#C99A4A] shrink-0 mt-0.5" />
                      <span>{pickup} → {dropoff}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-[10px] text-gray-300">
                      <span className="flex items-center"><Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" />{date}</span>
                      <span className="flex items-center"><Clock className="w-3 h-3 mr-1 text-[#C99A4A]" />{time}</span>
                      <span className="flex items-center"><Users className="w-3 h-3 mr-1 text-[#C99A4A]" />{passengers} pax · {luggage} bags</span>
                    </div>
                  </div>
                </div>

                {/* Fare breakdown */}
                <div className="p-4 rounded-2xl bg-[#123B35]/70 border border-[#C99A4A]/25">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#DFB25E] mb-3 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5" /> Indicative Fare Breakdown
                  </h4>
                  <div className="space-y-2 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-gray-300">Base vehicle fare ({selected.category})</span>
                      <span className="text-white font-semibold">{formatPrice(selected.basePriceUSD, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                       <span className="text-gray-300">{route ? `Illustrative route factor x${routeFactor.toFixed(1)} (${routeDistance} km)` : 'Route price to be confirmed'}</span>
                      <span className="text-white font-semibold">{formatPrice(fare, currency)}</span>
                    </div>
                    <div className="flex justify-between">
                       <span className="text-gray-300">{route ? 'Illustrative tolls and fees (8%)' : 'Tolls to be confirmed'}</span>
                      <span className="text-white font-semibold">{formatPrice(tolls, currency)}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/15">
                       <span className="font-bold text-white">{route ? 'Indicative total' : 'Base fare only'}</span>
                      <span className="font-display text-lg font-bold text-[#DFB25E]">{formatPrice(total, currency)}</span>
                    </div>
                  </div>
                  <p className="mt-2 text-[9px] text-gray-500 flex items-start gap-1">
                    <Info className="w-3 h-3 shrink-0 mt-0.5" />
                    {route ? 'Sample pricing only. Live taxi availability and real-time dispatch will be connected later.' : 'This route is not priced in the sample catalogue. The base fare above is not a route quote; ask an advisor for an estimate.'}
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
                <Field dark label="Special requests (flight number, child seats, extra stops)">
                  <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Flight KQ 602, 2 child seats, stop for lunch…" className={`${inputCls} resize-none`} />
                </Field>

                <div className="flex flex-wrap gap-3">
                  <button type="submit" disabled={pending} className="flex-1 py-3 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-wait disabled:opacity-70">
                    <Send className="w-4 h-4" /> {pending ? 'Preparing preview...' : 'Prepare transfer enquiry'}
                  </button>
                  <button type="button" onClick={() => openBookingModal('transfer', `Vehicle Hire: ${selected.name} | ${pickup} to ${dropoff}`)} className="px-5 py-3 bg-[#123B35] text-[#DFB25E] border border-[#C99A4A]/40 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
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

const inputCls =
  'w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-gray-400 focus:outline-none';

export default TransfersView;
