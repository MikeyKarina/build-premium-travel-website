import { OptimizedImage } from '../components/OptimizedImage';
import React, { useMemo, useState } from 'react';
import {
  CalendarRange,
  PawPrint,
  Waves,
  Users,
  Heart,
  Flag,
  BriefcaseBusiness,
  Globe2,
  Mountain,
  Gem,
  Search,
  MapPin,
  Clock,
  Moon,
  PlaneTakeoff,
  BedDouble,
  Check,
  Star,
  ArrowRight,
  SlidersHorizontal,
  X,
  Sparkles,
  Calendar,
  Wallet,
  ShieldCheck,
  Info,
  ArrowUpDown,
  Phone,
} from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { PACKAGES } from '../data/packages';
import {
  PACKAGE_CATEGORIES,
  TRAVEL_MONTHS,
  ACCOMMODATION_TYPES,
  DURATION_BUCKETS,
  AVAILABILITY_STYLES,
  PackageCategory,
  AccommodationCategory,
  TravelMonth,
} from '../data/packageTypes';

interface TourPackagesViewProps {
  currency: Currency;
  initialSearch?: URLSearchParams;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
  onOpenPackage: (id: string) => void;
  setCurrentTab: (tab: string) => void;
}

const CATEGORY_ICONS: Record<PackageCategory, React.ElementType> = {
  'Weekend Getaways': CalendarRange,
  'Safari Packages': PawPrint,
  'Beach Holidays': Waves,
  'Family Holidays': Users,
  'Honeymoon Packages': Heart,
  'Group Tours': Flag,
  'Corporate Retreats': BriefcaseBusiness,
  'International Holidays': Globe2,
  'Adventure Tours': Mountain,
  'Luxury Holidays': Gem,
};

const PRICE_MAX = 5000;

export const TourPackagesView: React.FC<TourPackagesViewProps> = ({
  currency,
  initialSearch,
  openBookingModal,
  onOpenPackage,
  setCurrentTab,
}) => {
  const requestedDestination = initialSearch?.get('dest') ?? '';
  const exactDestination = PACKAGES.some((pkg) => pkg.destination === requestedDestination);
  const [category, setCategory] = useState<'All' | PackageCategory>(() => {
    const style = initialSearch?.get('style');
    return PACKAGE_CATEGORIES.some((item) => item.key === style) ? style as PackageCategory : 'All';
  });
  const [destination, setDestination] = useState(exactDestination ? requestedDestination : 'All');
  const [maxPrice, setMaxPrice] = useState(PRICE_MAX);
  const [duration, setDuration] = useState('all');
  const [accommodation, setAccommodation] = useState<'All' | AccommodationCategory>('All');
  const [month, setMonth] = useState<'All' | TravelMonth>(() => {
    const date = initialSearch?.get('date');
    const monthName = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? TRAVEL_MONTHS[Number(date.slice(5, 7)) - 1] : undefined;
    return monthName ?? 'All';
  });
  const [query, setQuery] = useState(initialSearch?.get('q') ?? (exactDestination ? '' : requestedDestination));
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high' | 'duration'>('recommended');
  const [showFilters, setShowFilters] = useState(false);

  const destinations = useMemo(
    () => ['All', ...Array.from(new Set(PACKAGES.map((p) => p.destination))).sort()],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bucket = DURATION_BUCKETS.find((b) => b.key === duration) ?? DURATION_BUCKETS[0];

    const list = PACKAGES.filter((p) => {
      const inCategory = category === 'All' || p.category === category;
      const inDestination = destination === 'All' || p.destination === destination;
      const inPrice = p.priceUSD <= maxPrice;
      const inDuration = p.durationDays >= bucket.min && p.durationDays <= bucket.max;
      const inAccommodation = accommodation === 'All' || p.accommodationCategory === accommodation;
      const inMonth = month === 'All' || p.months.includes(month);
      const searchTerms = q.split(/[^a-z0-9]+/).filter((term) => term.length > 2);
      const searchContent = `${p.title} ${p.destination} ${p.country} ${p.category} ${p.highlights.join(' ')}`.toLowerCase();
      const inQuery = !searchTerms.length || searchTerms.every((term) => searchContent.includes(term));
      return inCategory && inDestination && inPrice && inDuration && inAccommodation && inMonth && inQuery;
    });

    switch (sort) {
      case 'price-low':
        return [...list].sort((a, b) => a.priceUSD - b.priceUSD);
      case 'price-high':
        return [...list].sort((a, b) => b.priceUSD - a.priceUSD);
      case 'duration':
        return [...list].sort((a, b) => a.durationDays - b.durationDays);
      default:
        return [...list].sort((a, b) => b.rating - a.rating);
    }
  }, [category, destination, maxPrice, duration, accommodation, month, query, sort]);

  const hasFilters =
    category !== 'All' ||
    destination !== 'All' ||
    maxPrice < PRICE_MAX ||
    duration !== 'all' ||
    accommodation !== 'All' ||
    month !== 'All' ||
    query.trim() !== '';

  const resetFilters = () => {
    setCategory('All');
    setDestination('All');
    setMaxPrice(PRICE_MAX);
    setDuration('all');
    setAccommodation('All');
    setMonth('All');
    setQuery('');
    setSort('recommended');
  };

  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[54vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src="https://images.pexels.com/photos/37475786/pexels-photo-37475786.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="Hot air balloons over the Maasai Mara at sunrise"
            className="w-full h-full object-cover object-center animate-kenburns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/70 to-[#123B35]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-[#0B2420]/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-20 pb-12">
          <div className="max-w-3xl">
            <div className="flex items-center space-x-3">
              <span className="gold-rule" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E]">
                20 Curated Journeys · Ten Travel Styles
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mt-5">
              Tour Packages Crafted
              <br />
              <span className="gold-text-gradient italic">Around You.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
              Weekend escapes, once-in-a-lifetime safaris, honeymoons, family adventures and global
              holidays — every itinerary fully customisable and led by Kenyan experts.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center space-x-2 px-3.5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-[11px] text-gray-100">
                <Info className="w-3.5 h-3.5 text-[#DFB25E]" />
                <span>Sample itineraries · All prices clearly marked as indicative</span>
              </span>
              <a
                href="#support"
                className="inline-flex items-center space-x-1.5 text-[11px] text-[#DFB25E] hover:underline"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Contact details to be added</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORY RAIL ================= */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#123B35] flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-[#C99A4A]" />
              Browse by Travel Style
            </h2>
            <button
              onClick={() => setCategory('All')}
              className={`text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                category === 'All' ? 'text-[#C99A4A]' : 'text-gray-400 hover:text-[#123B35]'
              }`}
            >
              All {PACKAGES.length} packages
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {PACKAGE_CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICONS[c.key];
              const count = PACKAGES.filter((p) => p.category === c.key).length;
              const active = category === c.key;
              return (
                <button
                  key={c.key}
                  onClick={() => setCategory(active ? 'All' : c.key)}
                  aria-pressed={active}
                  className={`group flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#123B35] border-[#123B35] shadow-md'
                      : 'bg-[#F7F5EF] border-gray-100 hover:border-[#C99A4A]/60 hover:bg-white'
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      active ? 'bg-[#C99A4A] text-[#0B2420]' : 'bg-white text-[#123B35] border border-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-[11px] font-bold leading-tight ${active ? 'text-white' : 'text-[#0B2420]'}`}>
                      {c.key}
                    </span>
                    <span className={`block text-[10px] ${active ? 'text-[#DFB25E]' : 'text-gray-500'}`}>
                      {count} {count === 1 ? 'journey' : 'journeys'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FILTERS & RESULTS ================= */}
      <section className="py-10 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-sm font-bold text-[#0B2420] flex items-center">
                <SlidersHorizontal className="w-4 h-4 mr-2 text-[#C99A4A]" />
                Refine Your Search
              </h3>
              <div className="flex items-center gap-3">
                {hasFilters && (
                  <button
                    onClick={resetFilters}
                    className="text-[11px] font-semibold text-[#123B35] hover:text-[#C99A4A] underline underline-offset-2 cursor-pointer"
                  >
                    Reset all
                  </button>
                )}
                <button
                  onClick={() => setShowFilters((s) => !s)}
                  className="lg:hidden text-[11px] font-bold text-[#123B35] flex items-center gap-1 cursor-pointer"
                >
                  {showFilters ? 'Hide' : 'Show'} filters
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Search + sort always visible */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  aria-label="Search tour packages, destinations and highlights"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search package, destination or highlight..."
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl pl-10 pr-9 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#C99A4A]"
                />
                {query && (
                  <button onClick={() => setQuery('')} aria-label="Clear package search" className="absolute right-3 top-2.5 text-gray-400 hover:text-[#123B35] cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div>
                <select
                  aria-label="Sort tour packages"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  <option value="recommended">Sort: Recommended (highest rated)</option>
                  <option value="price-low">Sort: Price — low to high</option>
                  <option value="price-high">Sort: Price — high to low</option>
                  <option value="duration">Sort: Shortest duration</option>
                </select>
              </div>
            </div>

            <div className={`${showFilters ? 'block' : 'hidden'} lg:block mt-4 pt-4 border-t border-gray-100`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                    <MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" /> Destination
                  </label>
                  <select
                    aria-label="Filter by destination"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                  >
                    {destinations.map((d) => (
                      <option key={d} value={d}>
                        {d === 'All' ? 'All destinations' : d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                    <Clock className="w-3 h-3 mr-1 text-[#C99A4A]" /> Duration
                  </label>
                  <select
                    aria-label="Filter by duration"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                  >
                    {DURATION_BUCKETS.map((b) => (
                      <option key={b.key} value={b.key}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                    <BedDouble className="w-3 h-3 mr-1 text-[#C99A4A]" /> Accommodation type
                  </label>
                  <select
                    aria-label="Filter by accommodation type"
                    value={accommodation}
                    onChange={(e) => setAccommodation(e.target.value as 'All' | AccommodationCategory)}
                    className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                  >
                    <option value="All">All categories</option>
                    {ACCOMMODATION_TYPES.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                    <Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" /> Travel month
                  </label>
                  <select
                    aria-label="Filter by travel month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value as 'All' | TravelMonth)}
                    className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                  >
                    <option value="All">Any month</option>
                    {TRAVEL_MONTHS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                    <Wallet className="w-3 h-3 mr-1 text-[#C99A4A]" /> Price range
                  </label>
                  <div className="bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2">
                    <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                      <span>Up to</span>
                      <span className="font-bold text-[#123B35]">{formatPrice(maxPrice, currency)}</span>
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={PRICE_MAX}
                      step={100}
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(Number(e.target.value))}
                      className="w-full accent-[#C99A4A] h-1.5 cursor-pointer"
                      aria-label="Maximum price"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results header */}
          <div className="flex flex-wrap items-end justify-between gap-3 mt-8 mb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A]">
                {category === 'All' ? 'All Travel Styles' : category}
              </span>
              <h2 aria-live="polite" className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">
                {filtered.length} {filtered.length === 1 ? 'Package' : 'Packages'} Found
              </h2>
              {initialSearch?.get('from') && <p className="mt-1 text-xs text-gray-500">Departure preference: {initialSearch.get('from')}. Exact departures require confirmation.</p>}
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#123B35] font-medium bg-white px-3.5 py-2 rounded-full border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[#C99A4A]" />
              <span>Indicative sample prices · no booking fee</span>
            </div>
          </div>

          {/* Cards */}
          {filtered.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl p-8 border border-gray-200">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-gray-700">No packages match these filters</h3>
              <p className="text-xs text-gray-500 mt-1">Try widening your price range, month or duration.</p>
              <button
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((p) => (
                <article
                  key={p.id}
                  className="premium-card group bg-white rounded-3xl overflow-hidden border border-gray-100 transition-all duration-300 flex flex-col"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden">
                    <OptimizedImage
                      src={p.image}
                      alt={`${p.title} — ${p.destination}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className={`absolute top-4 left-4 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider shadow ${AVAILABILITY_STYLES[p.availability]}`}>
                      {p.availability}
                    </span>
                    <span className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[#123B35] text-[10px] font-bold">
                      {p.category}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                      <span className="flex items-center text-[11px] font-medium">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-[#DFB25E]" />
                        {p.destination}
                      </span>
                      <span className="flex items-center text-[11px] font-bold text-[#DFB25E]">
                        <Star className="w-3.5 h-3.5 fill-[#DFB25E] mr-1" />
                        {p.rating} <span className="text-gray-300 font-normal ml-1">({p.reviewsCount})</span>
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#0B2420] leading-snug group-hover:text-[#123B35] transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-[11px] text-[#C99A4A] font-medium mt-0.5">{p.subtitle}</p>

                      {/* Meta grid */}
                      <div className="grid grid-cols-2 gap-2 mt-4 text-[10px]">
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F5EF] border border-gray-100">
                          <CalendarRange className="w-3.5 h-3.5 text-[#C99A4A] shrink-0" />
                          <span className="text-gray-700 font-semibold">{p.durationDays}D / {p.durationNights}N</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F5EF] border border-gray-100">
                          <Moon className="w-3.5 h-3.5 text-[#C99A4A] shrink-0" />
                          <span className="text-gray-700 font-semibold">{p.durationNights} nights</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F5EF] border border-gray-100">
                          <PlaneTakeoff className="w-3.5 h-3.5 text-[#C99A4A] shrink-0" />
                          <span className="text-gray-700 font-semibold truncate" title={p.travelMethod}>{p.travelMethod}</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F5EF] border border-gray-100">
                          <BedDouble className="w-3.5 h-3.5 text-[#C99A4A] shrink-0" />
                          <span className="text-gray-700 font-semibold">{p.accommodationCategory}</span>
                        </div>
                      </div>

                      {/* Highlights */}
                      <div className="mt-4">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Package highlights</span>
                        <ul className="mt-1.5 space-y-1.5">
                          {p.highlights.slice(0, 3).map((h) => (
                            <li key={h} className="flex items-start text-[11px] text-gray-700">
                              <Check className="w-3.5 h-3.5 text-[#C99A4A] mr-1.5 shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-5 pt-4 border-t border-gray-100">
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <span className="text-[10px] text-gray-400 block">Starting price · indicative</span>
                          <span className="font-display text-xl font-bold text-[#123B35]">
                            {formatPrice(p.priceUSD, currency)}
                          </span>
                          <span className="text-[10px] text-gray-500 block">per person sharing</span>
                        </div>
                        <div className="text-right text-[10px] text-gray-500">
                          <span className="block font-semibold text-[#0B2420]">{p.groupSize}</span>
                          <span>Sample departure</span>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          onClick={() => onOpenPackage(p.id)}
                          className="btn-depth py-2.5 rounded-xl border border-[#123B35]/25 hover:border-[#123B35] hover:bg-[#F7F5EF] text-[#123B35] text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1"
                        >
                          View Details
                          <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => openBookingModal('tour', p.title)}
                          disabled={p.availability === 'Sold Out'}
                          className={`btn-depth py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center ${
                            p.availability === 'Sold Out'
                              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                              : 'bg-[#123B35] hover:bg-gradient-to-r hover:from-[#DFB25E] hover:to-[#C99A4A] hover:text-[#0B2420] text-white cursor-pointer shadow-sm'
                          }`}
                        >
                          {p.availability === 'Sold Out' ? 'Sold Out' : 'Book This Package'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-8 p-4 rounded-2xl bg-white border border-dashed border-[#C99A4A]/50 flex items-start space-x-3">
            <Info className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-600 leading-relaxed">
              <strong className="text-[#0B2420]">Indicative pricing notice:</strong> all package content on this
              page is sample content for demonstration. Starting prices are indicative per person sharing and
              exclude international flights unless stated. Final quotations are confirmed by a travel director
              based on dates, availability and party size.
            </p>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-16 bg-[#123B35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFB25E] flex items-center mb-2">
              <Sparkles className="w-4 h-4 mr-2" />
              Every Itinerary Is Customisable
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              Can’t See Exactly What You Want?
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl">
              Add nights, upgrade lodges, swap destinations or build a journey from scratch. Tell us your
              dates and budget and we will design a package around you.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => openBookingModal('custom', 'Custom Package Design')}
              className="w-full py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowUpDown className="w-4 h-4" />
              Design My Own Package
            </button>
            <button
              onClick={() => setCurrentTab('destinations')}
              className="w-full py-3.5 bg-white/10 hover:bg-white/20 border border-white/25 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              Explore Destinations
            </button>
            <a
              href="#support"
              className="text-center text-[11px] text-[#DFB25E] hover:underline"
            >
              Or message us on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TourPackagesView;
