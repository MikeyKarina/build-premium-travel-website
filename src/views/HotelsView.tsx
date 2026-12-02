import { OptimizedImage } from '../components/OptimizedImage';
import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Star,
  Calendar,
  Users,
  Bed,
  Check,
  Filter,
  Sparkles,
  Info,
  ArrowRight,
  Wallet,
  ShieldCheck,
  Image as ImageIcon,
  ChevronRight,
  Phone,
  Clock,
} from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { HOTELS } from '../data/hotels';
import {
  HOTEL_DESTINATIONS,
  HOTEL_CATEGORIES,
  HOTEL_FEATURE_FILTERS,
  HotelCategory,
  HotelDetail,
  HotelFeatureKey,
  HOTEL_NOTICE,
  nightsBetween,
} from '../data/hotelTypes';

interface HotelsViewProps {
  currency: Currency;
  initialSearch?: URLSearchParams;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
  onOpenHotel: (id: string) => void;
}

const todayISO = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const nextDay = (value: string, days: number) => {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const HotelsView: React.FC<HotelsViewProps> = ({
  currency,
  initialSearch,
  openBookingModal,
  onOpenHotel,
}) => {
  /* ---------- search state ---------- */
  const requestedDestination = initialSearch?.get('dest') ?? '';
  const initialDate = initialSearch?.get('date') || todayISO(14);
  const guestNumbers = initialSearch?.get('guests')?.match(/\d+/g)?.map(Number) ?? [];
  const [destination, setDestination] = useState(() => HOTEL_DESTINATIONS.find((item) => item !== 'All destinations' && requestedDestination.toLowerCase().includes(item.toLowerCase())) ?? 'All destinations');
  const [checkIn, setCheckIn] = useState(initialDate);
  const [checkOut, setCheckOut] = useState(nextDay(initialDate, 3));
  const [adults, setAdults] = useState(guestNumbers[0] ?? 2);
  const [children, setChildren] = useState(guestNumbers[1] ?? 0);
  const [rooms, setRooms] = useState(Number(initialSearch?.get('rooms')?.match(/\d+/)?.[0]) || 1);
  const [searchError, setSearchError] = useState('');

  /* ---------- filter state ---------- */
  const [maxPrice, setMaxPrice] = useState(2000);
  const [category, setCategory] = useState<'All' | HotelCategory>('All');
  const [minRating, setMinRating] = useState(0);
  const [features, setFeatures] = useState<HotelFeatureKey[]>([]);
  const [sort, setSort] = useState<'recommended' | 'price-low' | 'price-high' | 'rating'>('recommended');
  const [showFilters, setShowFilters] = useState(false);
  const [searched, setSearched] = useState(Boolean(initialSearch?.get('dest')));

  const nights = nightsBetween(checkIn, checkOut);

  const toggleFeature = (k: HotelFeatureKey) =>
    setFeatures((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));

  const resetFilters = () => {
    setDestination('All destinations');
    setMaxPrice(2000);
    setCategory('All');
    setMinRating(0);
    setFeatures([]);
    setSort('recommended');
  };

  const hasFilters =
    maxPrice < 2000 || category !== 'All' || minRating > 0 || features.length > 0;

  const filtered = useMemo(() => {
    const list = HOTELS.filter((h) => {
      const inDest = destination === 'All destinations' || h.destination === destination;
      const inPrice = h.indicativePriceUSD <= maxPrice;
      const inCat = category === 'All' || h.category === category;
      const inRating = h.guestRating >= minRating;
      const inFeatures = features.every((f) => h[f] === true);
      return inDest && inPrice && inCat && inRating && inFeatures;
    });

    switch (sort) {
      case 'price-low':
        return [...list].sort((a, b) => a.indicativePriceUSD - b.indicativePriceUSD);
      case 'price-high':
        return [...list].sort((a, b) => b.indicativePriceUSD - a.indicativePriceUSD);
      case 'rating':
        return [...list].sort((a, b) => b.guestRating - a.guestRating);
      default:
        return [...list].sort((a, b) => b.reviewCount - a.reviewCount);
    }
  }, [destination, maxPrice, category, minRating, features, sort]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkIn || checkIn < todayISO()) {
      setSearchError('Choose a check-in date of today or later.');
      return;
    }
    if (!checkOut || checkOut <= checkIn) {
      setSearchError('Check-out must be after check-in.');
      return;
    }
    setSearchError('');
    setSearched(true);
    document.getElementById('hotel-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[48vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src="https://images.pexels.com/photos/4300117/pexels-photo-4300117.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="Luxury resort pool at dusk"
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
                16 Curated Hotels · Kenya & Zanzibar
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.08] mt-5">
              Find Your Perfect
              <br />
              <span className="gold-text-gradient italic">Stay.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
              Safari lodges, beachfront resorts, boutique hotels and city hideaways — all personally
              inspected by our Kenyan travel directors.
            </p>
          </div>
        </div>
      </section>

      {/* ================= SAMPLE DATA NOTICE ================= */}
      <div className="bg-[#C99A4A] text-[#0B2420]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-start gap-2 text-[11px] font-semibold">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{HOTEL_NOTICE}</span>
        </div>
      </div>

      {/* ================= SEARCH PANEL ================= */}
      <section className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <form onSubmit={handleSearch} noValidate className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 items-end">
            <div className="lg:col-span-1">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" /> Destination
              </label>
              <select
                aria-label="Hotel destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {HOTEL_DESTINATIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" /> Check-in
              </label>
              <input
                type="date"
                aria-label="Check-in date"
                min={todayISO()}
                aria-invalid={!!searchError && checkIn < todayISO()}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Calendar className="w-3 h-3 mr-1 text-[#C99A4A]" /> Check-out
              </label>
              <input
                type="date"
                aria-label="Check-out date"
                min={checkIn ? nextDay(checkIn, 1) : todayISO()}
                aria-invalid={!!searchError && checkOut <= checkIn}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Users className="w-3 h-3 mr-1 text-[#C99A4A]" /> Adults
              </label>
              <select
                aria-label="Number of adults"
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'adult' : 'adults'}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Users className="w-3 h-3 mr-1 text-[#C99A4A]" /> Children
              </label>
              <select
                aria-label="Number of children"
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {[0, 1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'child' : 'children'}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                <Bed className="w-3 h-3 mr-1 text-[#C99A4A]" /> Rooms
              </label>
              <select
                aria-label="Number of rooms"
                value={rooms}
                onChange={(e) => setRooms(Number(e.target.value))}
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n} {n === 1 ? 'room' : 'rooms'}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="lg:col-span-1 w-full py-2.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" /> Search
            </button>
          </form>
          {searchError && <p role="alert" className="mt-3 text-xs font-semibold text-[#A34430]">{searchError}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#C99A4A]" />
              <strong className="text-[#123B35]">{nights}</strong> {nights === 1 ? 'night' : 'nights'} ·
              {adults} adults{children > 0 && `, ${children} children`} · {rooms} {rooms === 1 ? 'room' : 'rooms'}
            </span>
            <span className="hidden sm:inline text-gray-300">|</span>
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-[#C99A4A]" />
              Rates shown are indicative sample prices — no live availability is claimed.
            </span>
          </div>
        </div>
      </section>

      {/* ================= FILTERS ================= */}
      <section className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#123B35] flex items-center">
              <Filter className="w-4 h-4 mr-2 text-[#C99A4A]" /> Refine Results
            </h2>
            <div className="flex items-center gap-3">
              {hasFilters && (
                <button
                  onClick={resetFilters}
                  className="text-[11px] font-semibold text-[#123B35] hover:text-[#C99A4A] underline underline-offset-2 cursor-pointer"
                >
                  Reset filters
                </button>
              )}
              <button
                onClick={() => setShowFilters((s) => !s)}
                className="lg:hidden text-[11px] font-bold text-[#123B35] cursor-pointer"
              >
                {showFilters ? 'Hide filters' : 'Show filters'}
              </button>
            </div>
          </div>

          <div className={`${showFilters ? 'block' : 'hidden'} lg:block space-y-4`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Price */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <Wallet className="w-3 h-3 mr-1 text-[#C99A4A]" /> Price per night (indicative)
                </label>
                <div className="bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2">
                  <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                    <span>Up to</span>
                    <span className="font-bold text-[#123B35]">{formatPrice(maxPrice, currency)}</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={2000}
                    step={50}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full accent-[#C99A4A] h-1.5 cursor-pointer"
                    aria-label="Maximum price per night"
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Hotel category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as 'All' | HotelCategory)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  <option value="All">All categories</option>
                  {HOTEL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Guest rating */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5 flex items-center">
                  <Star className="w-3 h-3 mr-1 text-[#C99A4A]" /> Minimum guest rating
                </label>
                <div className="flex gap-1.5">
                  {[0, 4.5, 4.8, 4.9].map((r) => (
                    <button
                      key={r}
                      onClick={() => setMinRating(r)}
                      className={`flex-1 py-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        minRating === r
                          ? 'bg-[#123B35] border-[#123B35] text-[#DFB25E]'
                          : 'bg-[#F7F5EF] border-gray-200 text-gray-600 hover:border-[#C99A4A]'
                      }`}
                    >
                      {r === 0 ? 'Any' : `${r}+`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Sort results
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                  className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 focus:outline-none focus:border-[#C99A4A] cursor-pointer"
                >
                  <option value="recommended">Recommended (most reviewed)</option>
                  <option value="rating">Highest guest rating</option>
                  <option value="price-low">Price — low to high</option>
                  <option value="price-high">Price — high to low</option>
                </select>
              </div>
            </div>

            {/* Feature filters */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mr-1">Filters:</span>
              {HOTEL_FEATURE_FILTERS.map((f) => {
                const active = features.includes(f.key);
                return (
                  <button
                    key={f.key}
                    onClick={() => toggleFeature(f.key)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#C99A4A] border-[#C99A4A] text-[#0B2420] shadow-sm'
                        : 'bg-white border-gray-200 text-gray-600 hover:border-[#C99A4A] hover:text-[#123B35]'
                    }`}
                  >
                    {active ? <Check className="w-3 h-3" /> : <span className="w-3 h-3" />}
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================= RESULTS ================= */}
      <section id="hotel-results" className="py-12 bg-[#F7F5EF] scroll-mt-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A]">
                {destination === 'All destinations' ? 'All Destinations' : destination}
              </span>
              <h2 aria-live="polite" className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">
                {filtered.length} {filtered.length === 1 ? 'Hotel' : 'Hotels'} Found
              </h2>
              {searched && (
                <p className="text-xs text-gray-500 mt-1">
                  Sample search for {nights} {nights === 1 ? 'night' : 'nights'} · {adults} adults
                  {children > 0 && `, ${children} children`} · {rooms} {rooms === 1 ? 'room' : 'rooms'}
                </p>
              )}
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#123B35] font-medium bg-white px-3.5 py-2 rounded-full border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[#C99A4A]" />
              <span>Sample rates · not live availability</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl p-8 border border-gray-200">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-gray-700">No hotels match your filters</h3>
              <p className="text-xs text-gray-500 mt-1">Try widening the price range or removing a feature filter.</p>
              <button
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {filtered.map((h) => (
                <HotelCard
                  key={h.id}
                  hotel={h}
                  currency={currency}
                  nights={nights}
                  onOpen={() => onOpenHotel(h.id)}
                  onBook={() => openBookingModal('hotel', h.name)}
                />
              ))}
            </div>
          )}

          <div className="mt-8 p-4 rounded-2xl bg-white border border-dashed border-[#C99A4A]/50 flex items-start gap-3">
            <Info className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
            <p className="text-[11px] text-gray-600 leading-relaxed">
              <strong className="text-[#0B2420]">Sample data notice:</strong> {HOTEL_NOTICE} To confirm rates,
              rooms and policies, a travel director will contact the property directly on your behalf.
            </p>
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-16 bg-[#123B35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-2">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFB25E] flex items-center mb-2">
              <Sparkles className="w-4 h-4 mr-2" /> Personalised Hotel Selection
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold">Can’t Decide Where to Stay?</h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl">
              Tell us your dates, budget and travel style. We hold contracted rates with over 80 properties
              across Kenya and Zanzibar and will recommend the three best fits within two hours.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => openBookingModal('hotel', 'Hotel Selection Consultation')}
              className="w-full py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowRight className="w-4 h-4" /> Get Hotel Recommendations
            </button>
            <a
              href="#support"
              className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
            >
              WhatsApp a Hotel Advisor
            </a>
            <a href="#support" className="text-center text-[11px] text-[#DFB25E] hover:underline flex items-center justify-center gap-1.5">
              <Phone className="w-3.5 h-3.5" /> Contact details to be added
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

/* ===================== HOTEL CARD ===================== */
interface HotelCardProps {
  hotel: HotelDetail;
  currency: Currency;
  nights: number;
  onOpen: () => void;
  onBook: () => void;
}

const HotelCard: React.FC<HotelCardProps> = ({ hotel, currency, nights, onOpen, onBook }) => {
  const [imgIndex, setImgIndex] = useState(0);
  const total = hotel.gallery.length;

  const step = (dir: number) => setImgIndex((i) => (i + dir + total) % total);

  return (
    <article className="premium-card group bg-white rounded-3xl overflow-hidden border border-gray-100 transition-all duration-300 flex flex-col lg:flex-row">
      {/* Gallery */}
      <div className="relative lg:w-[38%] h-56 lg:h-auto shrink-0 overflow-hidden">
        <OptimizedImage
          src={hotel.gallery[imgIndex]}
          alt={`${hotel.name} — photo ${imgIndex + 1}`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-black/45 via-transparent to-transparent" />

        <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-[10px] font-extrabold uppercase tracking-wider shadow">
          {hotel.category}
        </span>

        {/* Gallery controls */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <button
            onClick={(e) => { e.stopPropagation(); step(-1); }}
            aria-label="Previous photo"
            className="w-7 h-7 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
          >
            ‹
          </button>
          <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur text-white text-[10px] font-semibold flex items-center gap-1">
            <ImageIcon className="w-3 h-3" />
            {imgIndex + 1} / {total}
          </span>
          <button
            onClick={(e) => { e.stopPropagation(); step(1); }}
            aria-label="Next photo"
            className="w-7 h-7 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer"
          >
            ›
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] text-gray-500 flex items-center">
                <MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" />
                {hotel.location.area} · {hotel.country}
              </span>
              <h3 className="font-display text-xl font-bold text-[#0B2420] group-hover:text-[#123B35] transition-colors mt-0.5">
                {hotel.name}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="flex text-[#C99A4A] justify-end mb-0.5">
                {[...Array(hotel.starRating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#C99A4A]" />
                ))}
              </div>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#123B35] text-[#DFB25E] text-[11px] font-bold">
                {hotel.guestRating.toFixed(1)}
                <span className="text-gray-300 font-normal">/5 · {hotel.reviewCount} reviews</span>
              </span>
            </div>
          </div>

          <p className="text-xs text-gray-600 leading-relaxed mt-3 line-clamp-2">{hotel.shortDescription}</p>

          {/* Amenity chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {hotel.amenities.slice(0, 6).map((a) => (
              <span
                key={a.key + a.label}
                className="px-2.5 py-1 rounded-md bg-[#F7F5EF] text-gray-700 text-[10px] border border-gray-200"
              >
                {a.label}
              </span>
            ))}
          </div>

          {/* Room types */}
          <div className="mt-3 pt-3 border-t border-gray-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Room types</span>
            <ul className="mt-1.5 grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {hotel.rooms.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-2 text-[11px] bg-white border border-gray-200 rounded-lg px-2.5 py-1.5">
                  <span className="text-gray-700 truncate" title={r.name}>{r.name}</span>
                  <span className="text-[#123B35] font-bold shrink-0">
                    {formatPrice(r.indicativePriceUSD, currency)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[10px] text-gray-400 block">Indicative price per night</span>
            <span className="font-display text-2xl font-bold text-[#123B35]">
              {formatPrice(hotel.indicativePriceUSD, currency)}
            </span>
            <span className="text-[10px] text-gray-500 block">
              per room · {nights} {nights === 1 ? 'night' : 'nights'} ≈{' '}
              {formatPrice(hotel.indicativePriceUSD * nights, currency)} (sample)
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onOpen}
              className="px-4 py-2.5 rounded-xl border border-[#123B35]/25 hover:border-[#123B35] text-[#123B35] text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5"
            >
              View Hotel <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onBook}
              className="px-5 py-2.5 rounded-xl bg-[#123B35] hover:bg-gradient-to-r hover:from-[#DFB25E] hover:to-[#C99A4A] hover:text-[#0B2420] text-white text-[11px] font-bold uppercase tracking-wider shadow-md transition-all cursor-pointer"
            >
              Request Booking
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default HotelsView;
