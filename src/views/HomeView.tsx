import { OptimizedImage } from '../components/OptimizedImage';
import { DestinationMarquee } from '../components/DestinationMarquee';
import React, { useState } from 'react';
import {
  Compass,
  Star,
  ShieldCheck,
  MapPin,
  Car,
  ArrowRight,
  ChevronRight,
  HeartHandshake,
  Search,
  Check,
  Headphones,
  Wallet,
  Globe2,
  PawPrint,
  BedDouble,
  PlaneTakeoff,
  Send,
  BadgeCheck,
  Camera,
  Gift,
  Timer,
} from 'lucide-react';
import { Currency, TourPackage, Destination } from '../types';
import {
  DESTINATIONS,
  BEACH_HOLIDAYS,
  SAFARI_ADVENTURES,
  INTERNATIONAL_HOLIDAYS,
  SPECIAL_OFFERS,
  formatPrice,
} from '../data/travelData';
import { PACKAGES } from '../data/packages';
import { SAMPLE_REVIEWS } from '../data/sampleReviews';
import { openSupportWidget } from '../utils/support';
import { localTodayISO } from '../utils/bookingWizard';

interface HomeViewProps {
  currency: Currency;
  setCurrentTab: (tab: string) => void;
  onSearch: (page: TabKey, search: URLSearchParams) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
  onViewItinerary?: (pkg: TourPackage) => void;
  onOpenPackage: (id: string) => void;
  onOpenDestination: (id: string) => void;
  onViewDestination: (dest: Destination) => void;
}

/* ---------------- Premium Search Panel Configuration ---------------- */
type TabKey = 'packages' | 'hotels' | 'flights' | 'transfers';
interface SearchField {
  key: string;
  label: string;
  type: 'select' | 'date';
  options?: string[];
}
interface SearchTabConfig {
  key: TabKey;
  label: string;
  icon: React.ElementType;
  nav: TabKey;
  fields: SearchField[];
}

const SEARCH_TABS: SearchTabConfig[] = [
  {
    key: 'packages',
    label: 'Holiday Packages',
    icon: Compass,
    nav: 'packages',
    fields: [
      {
        key: 'dest',
        label: 'Destination',
        type: 'select',
        options: ['Maasai Mara', 'Amboseli', 'Diani Beach', 'Samburu', 'Serengeti & Ngorongoro', 'Zanzibar', 'Dubai'],
      },
      {
        key: 'from',
        label: 'Departure Location',
        type: 'select',
        options: ['Nairobi (WIL / NBO)', 'Mombasa (MBA)', 'Dubai (DXB)', 'London (LHR)', 'New York (JFK)', 'Other / International'],
      },
      { key: 'date', label: 'Travel Dates', type: 'date' },
      {
        key: 'trav',
        label: 'Number of Travellers',
        type: 'select',
        options: ['1 Traveller', '2 Adults', '2 Adults + 1 Child', '2 Adults + 2 Children', 'Family (4+ Guests)', 'Group (6+ Guests)'],
      },
    ],
  },
  {
    key: 'hotels',
    label: 'Hotels',
    icon: BedDouble,
    nav: 'hotels',
    fields: [
      {
        key: 'dest',
        label: 'Resort / Destination',
        type: 'select',
        options: ['Maasai Mara Lodges', 'Amboseli Lodges', 'Diani Beach Resorts', 'Mombasa & Malindi', 'Nairobi City', 'Zanzibar'],
      },
      { key: 'date', label: 'Check-In Date', type: 'date' },
      {
        key: 'rooms',
        label: 'Number of Rooms',
        type: 'select',
        options: ['1 Room', '2 Rooms', '3 Rooms', '4 Rooms', '5+ Rooms'],
      },
      {
        key: 'guests',
        label: 'Guest Details (Adults / Children)',
        type: 'select',
        options: ['2 Adults', '2 Adults + 1 Child', '2 Adults + 2 Children', '3 Adults + 1 Child', '4 Adults', 'Custom Party'],
      },
    ],
  },
  {
    key: 'flights',
    label: 'Flights',
    icon: PlaneTakeoff,
    nav: 'flights',
    fields: [
      {
        key: 'from',
        label: 'From (Departure)',
        type: 'select',
        options: ['Nairobi (WIL)', 'Nairobi (NBO)', 'Mombasa (MBA)', 'Dubai (DXB)', 'London (LHR)', 'New York (JFK)'],
      },
      {
        key: 'dest',
        label: 'To (Destination)',
        type: 'select',
        options: ['Maasai Mara', 'Amboseli', 'Diani Beach (UKA)', 'Zanzibar (ZNZ)', 'Dubai (DXB)', 'Nairobi (NBO)'],
      },
      { key: 'date', label: 'Departure Date', type: 'date' },
      {
        key: 'pax',
        label: 'Passengers',
        type: 'select',
        options: ['1 Passenger', '2 Passengers', '3 Passengers', '4 Passengers', '5+ Passengers'],
      },
    ],
  },
  {
    key: 'transfers',
    label: 'Airport Transfers',
    icon: Car,
    nav: 'transfers',
    fields: [
      {
        key: 'from',
        label: 'Pickup Location',
        type: 'select',
        options: ['Jomo Kenyatta Int. (JKIA)', 'Wilson Airport (WIL)', 'Mombasa Int. (MBA)', 'Ukunda / Diani (UKA)', 'My Hotel / Anywhere in Kenya'],
      },
      {
        key: 'dest',
        label: 'Drop-off Location',
        type: 'select',
        options: ['Nairobi City / Westlands', 'Karen / Langata', 'Lake Naivasha', 'Maasai Mara', 'Diani Beach', 'Mombasa / Malindi'],
      },
      { key: 'date', label: 'Transfer Date', type: 'date' },
      {
        key: 'veh',
        label: 'Passengers & Vehicle',
        type: 'select',
        options: ['1-2 Guests (Executive SUV)', '3-4 Guests (Luxury Van)', '5-6 Guests (Minibus)', '7-8 Guests (Safari 4x4)'],
      },
    ],
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  currency,
  setCurrentTab,
  onSearch,
  openBookingModal,
  onOpenPackage,
  onOpenDestination,
  onViewDestination,
}) => {
  const [searchTab, setSearchTab] = useState<TabKey>('packages');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [searchError, setSearchError] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const activeConfig = SEARCH_TABS.find((t) => t.key === searchTab)!;

  const getField = (fk: string, index: number): string => {
    const k = `${searchTab}.${fk}`;
    if (fieldValues[k]) return fieldValues[k];
    const cfg = SEARCH_TABS.find((t) => t.key === searchTab)!;
    const f = cfg.fields[index];
    return f.type === 'select' ? f.options![0] : '';
  };

  const setField = (fk: string, v: string) => setFieldValues((p) => ({ ...p, [`${searchTab}.${fk}`]: v }));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const date = fieldValues[`${searchTab}.date`];
    if (date && date < localTodayISO()) {
      setSearchError('Choose a future travel date or leave it blank to browse sample results.');
      return;
    }
    const params = new URLSearchParams();
    activeConfig.fields.forEach((field, index) => {
      const value = getField(field.key, index);
      if (value) params.set(field.key, value);
    });
    setSearchError('');
    onSearch(activeConfig.nav, params);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.includes('@')) {
      setNewsletterDone(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterDone(false), 4000);
    }
  };

  const go = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src={`${import.meta.env.BASE_URL}images/hero-mara.jpg`}
            alt="Hot air balloons floating over the Maasai Mara savannah at sunrise, Kenya"
            className="w-full h-full object-cover object-center animate-kenburns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/75 to-[#123B35]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420]/90 via-transparent to-[#0B2420]/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-24">
          <div className="max-w-3xl">
            <div className="animate-fade-up flex items-center space-x-4">
              <span className="gold-rule hero-accent-line" />
              <span className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Trip to N' Tours
              </span>
            </div>

            <h1 className="mt-7 font-display text-[clamp(2.6rem,5.5vw,5.5rem)] font-semibold leading-[1.12] text-white tracking-tight">
              <span className="animate-fade-up anim-delay-1 block">Discover Kenya.</span>
              <span className="animate-fade-up anim-delay-2 block">Experience Africa.</span>
              <span className="animate-fade-up anim-delay-3 gold-text-gradient block italic">Explore the World.</span>
            </h1>

            <p className="animate-fade-up anim-delay-4 mt-6 text-base sm:text-xl text-gray-200 font-light max-w-xl leading-relaxed">
              Unforgettable journeys, carefully planned for you.
            </p>

            <div className="animate-fade-up anim-delay-5 mt-9 flex flex-wrap items-center gap-4">
              <button
                onClick={() => go('destinations')}
                className="btn-depth group px-8 py-4 rounded-full bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] hover:from-[#E8BC6E] hover:to-[#DFB25E] text-[#0B2420] text-sm font-bold uppercase tracking-wider shadow-xl hover:shadow-[#C99A4A]/40 transition-all cursor-pointer flex items-center space-x-2"
              >
                <span>Explore Destinations</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => openBookingModal('tour', 'Plan My Trip')}
                className="btn-depth px-8 py-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/50 text-white text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                Plan My Trip
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PREMIUM SEARCH PANEL ================= */}
      <div className="search-float relative z-30 max-w-6xl mx-auto px-4 sm:px-6 -mt-20 md:-mt-24">
        <div className="bg-white rounded-3xl shadow-[0_24px_65px_rgba(10,37,31,.21),0_5px_18px_rgba(10,37,31,.09)] border border-[#C99A4A]/25 overflow-hidden">
          {/* Tab Pills */}
          <div className="flex border-b border-gray-100 overflow-x-auto">
            {SEARCH_TABS.map((t) => {
              const Icon = t.icon;
              const active = searchTab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => { setSearchTab(t.key); setSearchError(''); }}
                  type="button"
                  aria-pressed={active}
                  className={`flex items-center space-x-2 px-5 py-4 text-xs font-bold whitespace-nowrap transition-all cursor-pointer border-b-2 -mb-px ${
                    active
                      ? 'text-[#123B35] border-[#C99A4A] bg-[#F7F5EF]'
                      : 'text-gray-500 border-transparent hover:text-[#123B35] hover:bg-gray-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-[#C99A4A]' : ''}`} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Fields */}
          <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-5 sm:p-6 items-end">
            {activeConfig.fields.map((f, i) => (
              <div key={f.key} className="lg:col-span-1">
                <label htmlFor={`home-${searchTab}-${f.key}`} className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1.5">
                  {f.label}
                </label>
                {f.type === 'select' ? (
                  <select
                    id={`home-${searchTab}-${f.key}`}
                    value={getField(f.key, i)}
                    onChange={(e) => setField(f.key, e.target.value)}
                    className="w-full bg-[#F7F5EF] border border-gray-200 hover:border-[#C99A4A] focus:border-[#C99A4A] rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none cursor-pointer transition-colors"
                  >
                    {f.options!.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`home-${searchTab}-${f.key}`}
                    type="date"
                    min={localTodayISO()}
                    value={getField(f.key, i)}
                    onChange={(e) => setField(f.key, e.target.value)}
                    className="w-full bg-[#F7F5EF] border border-gray-200 hover:border-[#C99A4A] focus:border-[#C99A4A] rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none transition-colors"
                  />
                )}
              </div>
            ))}

            <button
              type="submit"
              className="btn-depth lg:col-span-1 w-full py-2.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] hover:from-[#E8BC6E] hover:to-[#DFB25E] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search Now</span>
            </button>
            {searchError && <p role="alert" className="text-xs text-[#A34430] sm:col-span-2 lg:col-span-5">{searchError}</p>}
          </form>
        </div>
      </div>

      <DestinationMarquee onOpenDestination={onOpenDestination} onExploreAll={() => go('destinations')} />

      {/* ================= 1. POPULAR DESTINATIONS ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2">
                Handpicked by Our Travel Directors
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">Popular Destinations</h2>
              <p className="text-sm text-gray-600 mt-2 max-w-xl">
                From thundering wildebeest crossings to powdery coral-sand coves — the journeys our travelers ask for, year after year.
              </p>
            </div>
            <button
              onClick={() => go('destinations')}
              className="mt-4 md:mt-0 inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] transition-colors cursor-pointer"
            >
              <span>View All Destinations</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {DESTINATIONS.slice(0, 6).map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => onViewDestination(dest)}
                aria-label={`Explore ${dest.name}, ${dest.country}`}
                className="premium-card group relative h-80 w-full overflow-hidden rounded-3xl text-left transition-all duration-300 cursor-pointer"
              >
                <OptimizedImage
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-[#0B2420]/30 to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-[#123B35]/90 backdrop-blur-md text-[#DFB25E] text-[11px] font-bold border border-[#C99A4A]/30">
                    {dest.region}
                  </span>
                </div>

                <div className="absolute top-4 right-4 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-[#DFB25E] text-[11px] font-bold">
                  <Star className="w-3 h-3 fill-[#DFB25E]" />
                  <span>{dest.rating}</span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-white group-hover:text-[#DFB25E] transition-colors">
                    {dest.name}
                  </h3>
                  <p className="text-[11px] text-gray-300 line-clamp-1">{dest.tagline}</p>
                  <div className="pt-2 flex items-center justify-between border-t border-white/15 text-xs">
                    <span className="text-gray-200">
                      From <strong className="text-[#DFB25E]">{formatPrice(dest.startingPriceUSD, currency)}</strong>
                    </span>
                    <span className="text-[#DFB25E] font-bold flex items-center opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all">
                      Explore Guide
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 2. FEATURED TOUR PACKAGES ================= */}
      <section className="py-20 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2">
                All-Inclusive Signature Safaris
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">Featured Tour Packages</h2>
              <p className="text-sm text-gray-600 mt-2 max-w-xl">
                Flights, lodges, private 4x4 game drives and park fees — fully orchestrated so all you do is pack.
              </p>
            </div>
            <button
              onClick={() => go('packages')}
              className="mt-4 md:mt-0 inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] transition-colors cursor-pointer"
            >
              <span>View All 20 Packages</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {['mara-luxury-fly-in', 'kenya-family-bush-beach', 'zanzibar-spice-sand']
              .map((id) => PACKAGES.find((p) => p.id === id))
              .filter((pkg): pkg is NonNullable<typeof pkg> => Boolean(pkg))
              .map((pkg) => (
              <div
                key={pkg.id}
                className="premium-card bg-white rounded-3xl overflow-hidden transition-all duration-300 border border-[#C99A4A]/20 flex flex-col group"
              >
                <div className="relative h-56 overflow-hidden">
                  <OptimizedImage
                    src={pkg.image}
                    alt={pkg.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-[11px] font-bold shadow">
                    {pkg.availability}
                  </span>
                  <span className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#DFB25E] text-[11px] font-bold border border-white/20">
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </span>
                  <div className="absolute bottom-3 left-4 flex items-center space-x-1.5 text-[11px] text-white">
                    <Star className="w-3.5 h-3.5 fill-[#DFB25E] text-[#DFB25E]" />
                    <span className="font-bold">{pkg.rating}</span>
                    <span className="text-gray-300">· {pkg.reviewsCount} reviews</span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-[#C99A4A] uppercase tracking-wider block mb-1">
                      {pkg.category}
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#0B2420] leading-snug group-hover:text-[#123B35] transition-colors">
                      {pkg.title}
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {[pkg.destination, pkg.country, pkg.travelMethod].map((d, i) => (
                        <span key={i} className="px-2.5 py-0.5 rounded-md bg-[#F7F5EF] text-gray-700 text-[10px] font-medium border border-gray-200">
                          {i === 0 && <MapPin className="w-2.5 h-2.5 inline mr-1 text-[#C99A4A]" />}
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block">From · indicative</span>
                      <span className="font-display text-lg font-bold text-[#123B35]">{formatPrice(pkg.priceUSD, currency)}</span>
                      <span className="text-[10px] text-gray-400 block">/ person sharing</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onOpenPackage(pkg.id)}
                        className="px-3.5 py-2 rounded-xl border border-[#123B35]/25 hover:border-[#123B35] text-[#123B35] text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        View Details
                      </button>
                      <button
                        onClick={() => openBookingModal('tour', pkg.title)}
                        className="px-4 py-2 rounded-xl bg-[#123B35] hover:bg-[#1A5048] text-white text-[11px] font-bold shadow-md transition-all cursor-pointer"
                      >
                        Book
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 3. BEACH HOLIDAYS ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 items-start">
            {/* Feature Image */}
            <div className="lg:col-span-2 relative rounded-3xl overflow-hidden h-[420px] lg:h-[560px] shadow-2xl">
              <OptimizedImage
                src="https://images.pexels.com/photos/27742235/pexels-photo-27742235.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400"
                alt="Palm trees over white sand on Diani Beach, Kenya"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420]/90 via-transparent to-transparent" />
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex items-center gap-2 text-[#DFB25E] text-[11px] font-bold uppercase tracking-widest mb-2">
                  <SunIcon />
                  <span>Indian Ocean · Swahili Coast</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Barefoot Luxury on Kenya's World-Famous Shores
                </h3>
                <p className="text-xs text-gray-200 mt-2">
                  Diani, Mombasa, Lamu & Zanzibar — coral reefs, dhow sails and sunset Swahili dining, moments from safari.
                </p>
              </div>
            </div>

            {/* Beach Holiday List */}
            <div className="lg:col-span-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2">
                Ocean, Sand & Sun
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] mb-8">Beach Holidays</h2>

              <div className="space-y-4">
                {BEACH_HOLIDAYS.map((b) => (
                  <div
                    key={b.id}
                    className="premium-card group bg-[#F7F5EF] hover:bg-white rounded-2xl border border-gray-100 transition-all duration-300 p-3 flex flex-col sm:flex-row sm:items-center gap-4"
                  >
                    <div className="w-full sm:w-44 h-36 sm:h-28 rounded-xl overflow-hidden shrink-0">
                      <OptimizedImage
                        src={b.image}
                        alt={b.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="flex-1 px-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#C99A4A]">
                          {b.nights} Nights
                        </span>
                        <span className="text-gray-300">·</span>
                        <span className="text-[11px] text-gray-500">{b.location}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#0B2420] group-hover:text-[#123B35] transition-colors">
                        {b.name}
                      </h3>
                      <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">{b.tagline}</p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {b.perks.map((p, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md bg-white text-gray-600 text-[10px] border border-gray-200">
                            ✓ {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 px-2">
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-gray-400 block">from</span>
                        <span className="font-display text-lg font-bold text-[#123B35]">{formatPrice(b.priceUSD, currency)}</span>
                        <span className="text-[10px] text-gray-400 block">/ person</span>
                      </div>
                      <button
                        onClick={() => openBookingModal('hotel', b.name)}
                        className="px-4 py-2 rounded-xl bg-[#123B35] hover:bg-[#C99A4A] hover:text-[#0B2420] text-white text-[11px] font-bold transition-all cursor-pointer"
                      >
                        Book Stay
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => go('hotels')}
                className="mt-6 inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] transition-colors cursor-pointer"
              >
                <span>Browse All Coastal Resorts</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. SAFARI ADVENTURES ================= */}
      <section className="py-20 bg-[#0B2420] relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#C99A4A]/10 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFB25E] block mb-2 flex items-center justify-center">
              <PawPrint className="w-4 h-4 mr-2" />
              Into the Wild
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Safari Adventures</h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-3">
              Big Five encounters, endless plains and expert Kenyan guides — the raw thrill of Africa, tailored to your pace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SAFARI_ADVENTURES.map((s) => (
              <div
                key={s.id}
                className="premium-card group bg-[#123B35] rounded-3xl overflow-hidden border border-[#C99A4A]/20 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-48 overflow-hidden">
                  <OptimizedImage
                    src={s.image}
                    alt={s.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#DFB25E] text-[10px] font-bold">
                    {s.days} Days
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white group-hover:text-[#DFB25E] transition-colors">
                      {s.name}
                    </h3>
                    <span className="text-[11px] text-gray-400 flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" />
                      {s.location}
                    </span>
                    <p className="text-xs text-gray-300 mt-2 line-clamp-2">{s.tagline}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {s.wildlife.map((w, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-[#0B2420] text-[#DFB25E] text-[10px] border border-[#C99A4A]/25">
                        {w}
                      </span>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block">from</span>
                      <span className="font-display text-base font-bold text-[#DFB25E]">{formatPrice(s.priceUSD, currency)}</span>
                    </div>
                    <button
                      onClick={() => openBookingModal('tour', `${s.name} Safari`)}
                      className="px-3.5 py-1.5 rounded-lg border border-[#C99A4A] text-[#DFB25E] hover:bg-[#C99A4A] hover:text-[#0B2420] text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Plan Safari
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 5. INTERNATIONAL HOLIDAYS ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2 flex items-center justify-center">
              <Globe2 className="w-4 h-4 mr-2" />
              Beyond the Equator
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">International Holidays</h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-3">
              Extend your African journey with global escapes — direct flights from Nairobi with our trusted airline partners.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {INTERNATIONAL_HOLIDAYS.map((h) => (
              <div
                key={h.id}
                className="premium-card group bg-white rounded-3xl overflow-hidden border border-gray-100 transition-all duration-300 flex flex-col"
              >
                <div className="relative h-52 overflow-hidden">
                  <OptimizedImage
                    src={h.image}
                    alt={h.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <span className="absolute bottom-3 left-4 px-3 py-1 rounded-full bg-white/90 text-[#123B35] text-[11px] font-bold backdrop-blur">
                    {h.country} · {h.days} Days
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0B2420] group-hover:text-[#123B35] transition-colors">
                      {h.name}
                    </h3>
                    <p className="text-xs text-gray-600 mt-1.5 line-clamp-2">{h.tagline}</p>

                    <ul className="mt-4 space-y-1.5">
                      {h.highlights.map((hl, i) => (
                        <li key={i} className="flex items-center space-x-2 text-xs text-gray-700">
                          <Check className="w-3.5 h-3.5 text-[#C99A4A] shrink-0" />
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-400 block">from</span>
                      <span className="font-display text-lg font-bold text-[#123B35]">{formatPrice(h.priceUSD, currency)}</span>
                      <span className="text-[10px] text-gray-400 block">/ person</span>
                    </div>
                    <button
                      onClick={() => openBookingModal('custom', h.name)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-[11px] font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 6. WHY TRAVEL WITH US ================= */}
      <section className="py-20 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2">
              The Trip to N' Tours Advantage
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">Why Travel With Us</h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-3">
              We bring together thoughtful planning, local perspective, and clear information for every trip.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: 'Thoughtfully Planned Trips',
                desc: 'We connect the details - routes, stays, transport, and experiences - into a journey designed around you.',
              },
              {
                icon: Compass,
                title: 'Kenya-Based Perspective',
                desc: 'Our travel planning starts with a love of Kenya and respect for the places and people you visit.',
              },
              {
                icon: BadgeCheck,
                title: 'Clear Travel Information',
                desc: 'Explore indicative sample prices here; final prices and terms should be confirmed in writing before booking.',
              },
              {
                icon: Headphones,
                title: 'Travel Support',
                desc: 'Ask questions, prepare an enquiry, and read helpful planning answers in our support centre.',
              },
              {
                icon: Wallet,
                title: 'Flexible Journeys',
                desc: 'We make space for your travel style, budget, and schedule instead of assuming one route fits everyone.',
              },
              {
                icon: HeartHandshake,
                title: 'Responsible Tourism',
                desc: 'Thoughtful travel considers local communities, wildlife, and the places that welcome us.',
              },
            ].map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="bg-white rounded-3xl p-7 shadow-sm hover:shadow-xl border border-gray-100 hover:border-[#C99A4A]/40 transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center mb-4 group-hover:bg-[#C99A4A] group-hover:text-[#0B2420] transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B2420]">{f.title}</h3>
                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ================= 7. HOW BOOKING WORKS ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2">
              Effortless From Dream to Departure
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">How Booking Works</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-10 left-[12%] right-[12%] h-px bg-gradient-to-r from-[#C99A4A]/60 via-[#C99A4A] to-[#C99A4A]/60" />

            {[
              {
                n: '01',
                icon: Search,
                title: 'Tell Us Your Dream',
                desc: 'Use our search tools or prepare an enquiry with your dates, destinations, and travel style.',
              },
              {
                n: '02',
                icon: Camera,
                title: 'Receive a Tailored Proposal',
                desc: 'Once the contact service is connected, an advisor can put together a tailored proposal and explain the details.',
              },
              {
                n: '03',
                icon: BadgeCheck,
                title: 'Review and Confirm',
                desc: 'Review final supplier terms and prices before confirming. No payments are processed in this frontend demo.',
              },
              {
                n: '04',
                icon: PlaneTakeoff,
                title: 'Pack & Depart',
                desc: 'When arrangements are confirmed in writing, you can set off with an itinerary that is yours.',
              },
            ].map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={i} className="text-center relative z-10 group">
                  <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-white border-2 border-[#C99A4A] shadow-lg mb-5 group-hover:bg-[#123B35] group-hover:border-[#123B35] transition-colors duration-300">
                    <Icon className="w-7 h-7 text-[#C99A4A] group-hover:text-[#DFB25E] transition-colors" />
                    <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-[#C99A4A] text-[#0B2420] text-[11px] font-extrabold flex items-center justify-center shadow">
                      {s.n.slice(1)}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#0B2420]">{s.title}</h3>
                  <p className="text-xs text-gray-600 mt-2 leading-relaxed max-w-[240px] mx-auto">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 8. CUSTOMER REVIEWS ================= */}
      <section className="bg-[#0B2420] py-20 text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFB25E]">Illustrative travel stories</span>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">The moments a journey can make.</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/70">These testimonials are sample stories for this frontend preview, not verified customer reviews. Real feedback will be published when it is available.</p>
            <button type="button" onClick={() => go('reviews')} className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#C99A4A] px-6 py-3 text-xs font-bold text-[#0B2420] transition-colors hover:bg-[#DFB25E] cursor-pointer">Explore sample stories <ArrowRight className="h-4 w-4" /></button>
          </div>
          <div className="space-y-4">
            {SAMPLE_REVIEWS.slice(0, 2).map((review) => (
              <div key={review.id} className="border-t border-white/20 pt-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#DFB25E]">Sample testimonial / {review.category}</p>
                  <div className="flex gap-0.5 text-[#DFB25E]" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-current' : 'text-white/20'}`} />)}</div>
                </div>
                <p className="mt-3 font-display text-lg leading-relaxed text-white/90">&ldquo;{review.text}&rdquo;</p>
                <p className="mt-3 text-xs text-white/55">{review.name} / {review.destination} / {review.travelDate}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 9. SPECIAL OFFERS ================= */}
      <section className="py-20 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-2 flex items-center justify-center">
              <Gift className="w-4 h-4 mr-2" />
              Limited-Time Travel Rewards
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">Special Offers</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {SPECIAL_OFFERS.map((o) => (
              <div
                key={o.id}
                className="premium-card bg-white rounded-3xl overflow-hidden border border-[#C99A4A]/25 flex flex-col group transition-all duration-300"
              >
                <div className="relative h-48 overflow-hidden">
                  <OptimizedImage
                    src={o.image}
                    alt={o.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420]/80 to-transparent" />
                  <span className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-[#C99A4A] text-[#0B2420] text-[11px] font-extrabold shadow-lg animate-float-soft">
                    {o.discount}
                  </span>
                  <h3 className="absolute bottom-3 left-4 right-4 font-display text-xl font-bold text-white">
                    {o.title}
                  </h3>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-gray-600 leading-relaxed">{o.description}</p>

                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-gray-500 flex items-center">
                        <Timer className="w-3.5 h-3.5 mr-1.5 text-[#C99A4A]" />
                        {o.expiry}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-[#F7F5EF] border border-dashed border-[#C99A4A] text-[#A57832] font-mono font-bold">
                        {o.code}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        openBookingModal(o.id === 'family-save' ? 'hotel' : 'tour', `${o.title} (Code ${o.code})`)
                      }
                      className="w-full py-2.5 bg-[#123B35] hover:bg-gradient-to-r hover:from-[#DFB25E] hover:to-[#C99A4A] hover:text-[#0B2420] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                    >
                      Claim This Offer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 10. NEWSLETTER ================= */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0">
          <OptimizedImage
            src="https://images.pexels.com/photos/15948257/pexels-photo-15948257.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=800&w=1600"
            alt="White sand beach with palm trees"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0B2420]/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#123B35]/90 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#DFB25E] block mb-3">
            The Safari Journal
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Receive First-Look Offers & Travel Inspiration
          </h2>
          <p className="text-xs sm:text-sm text-gray-200 mt-3 max-w-lg mx-auto">
            Travel inspiration and seasonal ideas. Newsletter delivery is not connected in this frontend preview.
          </p>

          <form onSubmit={handleNewsletter} className="mt-8 max-w-md mx-auto">
            {newsletterDone ? (
              <div className="bg-[#123B35]/80 border border-[#C99A4A]/60 rounded-2xl p-4 flex items-center justify-center space-x-2 text-[#DFB25E] text-sm font-semibold">
                <Check className="w-5 h-5" />
                <span>Signup preview only. No email was sent or stored.</span>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 bg-white/95 rounded-xl px-5 py-3.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#C99A4A]"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] hover:from-[#E8BC6E] hover:to-[#DFB25E] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-xl transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Preview signup</span>
                </button>
              </div>
            )}
            <p className="mt-3 text-[10px] text-gray-400">
              Frontend preview only. No address is subscribed or stored.
            </p>
          </form>
        </div>
      </section>

      {/* ================= 11. CONTACT TRAVEL ADVISOR ================= */}
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A57832]">Travel support</span>
            <h2 className="mt-3 font-display text-3xl leading-tight text-[#123B35] sm:text-4xl">Let's talk about your next journey.</h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-[#52635c]">Have a destination in mind or still deciding? Start an enquiry draft and explore the information you need to plan confidently.</p>
            <p className="mt-5 max-w-md border-l-2 border-[#C99A4A] pl-4 text-xs leading-6 text-[#66756d]">Phone, email, WhatsApp, and business-hour details are placeholders until confirmed by the company.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => openSupportWidget('I would like help planning a trip.', 'advisor')} className="rounded-full bg-[#123B35] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1A5048] cursor-pointer">Ask a travel advisor</button>
              <button type="button" onClick={() => go('contact')} className="rounded-full border border-[#123B35]/25 px-6 py-3 text-xs font-semibold text-[#123B35] transition-colors hover:border-[#123B35] cursor-pointer">Visit contact page</button>
            </div>
          </div>
          <div className="h-[360px] overflow-hidden rounded-2xl sm:h-[430px]">
            <OptimizedImage src="https://images.pexels.com/photos/37475788/pexels-photo-37475788.jpeg?auto=compress&cs=tinysrgb&w=1200" alt="Sunrise above the Maasai Mara savannah" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </div>
  );
};

/* Small inline sun glyph used in the beach feature card */
const SunIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export default HomeView;
