import { OptimizedImage } from '../components/OptimizedImage';
import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  ArrowRight,
  Waves,
  PawPrint,
  Mountain,
  Landmark,
  Users,
  Heart,
  Globe2,
  Sparkles,
  SlidersHorizontal,
  X,
  Compass,
  MessageSquare,
  ShieldCheck,
  Phone,
} from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import {
  ALL_DESTINATIONS,
  DESTINATION_REGIONS,
  DESTINATION_STYLES,
  REGION_COUNT,
} from '../data/destinations';
import { DestinationRegion, DestinationStyle } from '../data/destinationTypes';

interface DestinationsViewProps {
  currency: Currency;
  initialSearch?: URLSearchParams;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
  onOpenDestination: (id: string) => void;
  setCurrentTab: (tab: string) => void;
}

const STYLE_ICONS: Record<DestinationStyle, React.ElementType> = {
  Beach: Waves,
  Safari: PawPrint,
  Adventure: Mountain,
  Culture: Landmark,
  Family: Users,
  Honeymoon: Heart,
  International: Globe2,
};

const REGION_HERO: Record<DestinationRegion, string> = {
  Kenya:
    'https://images.pexels.com/photos/18960157/pexels-photo-18960157.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
  'East Africa':
    'https://images.pexels.com/photos/38294689/pexels-photo-38294689.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
  International:
    'https://images.pexels.com/photos/9394304/pexels-photo-9394304.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200',
};

export const DestinationsView: React.FC<DestinationsViewProps> = ({
  currency,
  initialSearch,
  openBookingModal,
  onOpenDestination,
  setCurrentTab,
}) => {
  const [region, setRegion] = useState<'All' | DestinationRegion>(() => {
    const requested = initialSearch?.get('region');
    return requested && DESTINATION_REGIONS.some((item) => item === requested) ? requested as DestinationRegion : 'All';
  });
  const [styles, setStyles] = useState<DestinationStyle[]>([]);
  const [query, setQuery] = useState(initialSearch?.get('q') ?? '');

  const toggleStyle = (s: DestinationStyle) =>
    setStyles((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const reset = () => {
    setRegion('All');
    setStyles([]);
    setQuery('');
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_DESTINATIONS.filter((d) => {
      const inRegion = region === 'All' || d.region === region;
      const inStyles = styles.length === 0 || styles.some((s) => d.styles.includes(s));
      const inQuery =
        q === '' ||
        d.name.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.styles.some((s) => s.toLowerCase().includes(q));
      return inRegion && inStyles && inQuery;
    });
  }, [region, styles, query]);

  const featured = ALL_DESTINATIONS[0];
  const hasActiveFilters = region !== 'All' || styles.length > 0 || query.trim() !== '';

  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative bg-[#0B2420] text-white overflow-hidden">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src="https://images.pexels.com/photos/37146089/pexels-photo-37146089.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="Lion resting on the savannah at golden hour"
            className="w-full h-full object-cover object-center animate-kenburns opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/70 to-[#123B35]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-[#0B2420]/50" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-3">
              <span className="gold-rule" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E]">
                25 Incredible Destinations · 3 Regions
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] mt-5">
              Destinations That
              <br />
              <span className="gold-text-gradient italic">Change You.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
              From Kenya’s legendary savannahs and Swahili coast to the gorilla forests of Rwanda, the
              lagoons of the Maldives and the rails of Europe — explore in-depth guides curated by our
              Nairobi travel directors.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                onClick={() => setCurrentTab('packages')}
                className="px-6 py-3 rounded-full bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-xl hover:shadow-[#C99A4A]/40 transition-all cursor-pointer flex items-center space-x-2"
              >
                <span>View Tour Packages</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => openBookingModal('custom', 'Help Me Choose a Destination')}
                className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/40 backdrop-blur-md text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
              >
                Help Me Choose
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ================= REGION CATEGORIES ================= */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DESTINATION_REGIONS.map((r) => {
            const active = region === r;
            return (
              <button
                key={r}
                onClick={() => setRegion(active ? 'All' : r)}
                aria-pressed={active}
                className={`group relative rounded-2xl overflow-hidden h-32 text-left border transition-all duration-300 cursor-pointer shadow-lg ${
                  active ? 'border-[#C99A4A] ring-2 ring-[#C99A4A]/40' : 'border-white/20 hover:border-[#C99A4A]/70'
                }`}
              >
                <OptimizedImage
                  src={REGION_HERO[r]}
                  alt={`${r} destinations`}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className={`absolute inset-0 ${active ? 'bg-[#123B35]/80' : 'bg-[#0B2420]/75'} group-hover:bg-[#123B35]/85 transition-colors`} />
                <div className="relative z-10 p-5 flex items-center justify-between h-full">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-[#DFB25E] font-bold">
                      {REGION_COUNT[r]} Destinations
                    </span>
                    <h3 className="font-display text-xl font-bold text-white mt-1">
                      {r === 'International' ? 'International Destinations' : r}
                    </h3>
                    <span className="text-[11px] text-gray-300">
                      {r === 'Kenya'
                        ? 'Safari, coast, lakes & mountains'
                        : r === 'East Africa'
                        ? 'Gorillas, migration & islands'
                        : 'Beach, culture & global escapes'}
                    </span>
                  </div>
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      active
                        ? 'bg-[#C99A4A] border-[#C99A4A] text-[#0B2420]'
                        : 'bg-white/10 border-white/30 text-white group-hover:bg-[#C99A4A] group-hover:text-[#0B2420]'
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ================= SEARCH & FILTERS ================= */}
      <section className="bg-white border-b border-gray-200 mt-12 lg:sticky lg:top-[96px] z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between">
            {/* Search */}
            <div className="relative w-full lg:max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-3.5" />
              <input
                type="text"
                aria-label="Search destinations by name, country or travel style"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search destinations, countries or travel styles…"
                className="w-full bg-[#F7F5EF] border border-gray-200 rounded-xl pl-11 pr-10 py-3 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#C99A4A]"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  aria-label="Clear destination search"
                  className="absolute right-3 top-3 p-0.5 text-gray-400 hover:text-[#123B35] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Region tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['All', ...DESTINATION_REGIONS] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRegion(r)}
                  aria-pressed={region === r}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    region === r
                      ? 'bg-[#123B35] text-[#DFB25E] shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {r === 'All' ? 'All Destinations' : r}
                </button>
              ))}
            </div>
          </div>

          {/* Style filters */}
          <div className="flex items-center gap-2 flex-wrap pt-3 border-t border-gray-100">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400 flex items-center mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5" />
              Travel Style
            </span>
            {DESTINATION_STYLES.map((s) => {
              const Icon = STYLE_ICONS[s.key];
              const active = styles.includes(s.key);
              return (
                <button
                  key={s.key}
                  onClick={() => toggleStyle(s.key)}
                  aria-pressed={active}
                  className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#C99A4A] border-[#C99A4A] text-[#0B2420] shadow-sm'
                      : 'bg-white border-gray-200 text-gray-600 hover:border-[#C99A4A] hover:text-[#123B35]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{s.label}</span>
                </button>
              );
            })}
            {hasActiveFilters && (
              <button
                onClick={reset}
                className="ml-auto text-[11px] font-semibold text-[#123B35] hover:text-[#C99A4A] underline underline-offset-2 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* ================= FEATURED SPOTLIGHT ================= */}
      {!hasActiveFilters && (
        <section className="py-14 bg-[#F7F5EF]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 rounded-3xl overflow-hidden shadow-xl border border-[#C99A4A]/25 bg-white">
              <div className="relative h-72 lg:h-auto min-h-[300px] overflow-hidden group">
                <OptimizedImage
                  src={featured.gallery[2] || featured.image}
                  alt={featured.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <span className="absolute top-5 left-5 px-3 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-[11px] font-extrabold uppercase tracking-wider">
                  Destination of the Month
                </span>
              </div>
              <div className="p-8 sm:p-10 flex flex-col justify-center">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] mb-2">
                  {featured.region} · {featured.country}
                </span>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420]">
                  {featured.name}
                </h2>
                <p className="text-sm text-gray-600 mt-3 leading-relaxed">{featured.overview}</p>
                <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#F7F5EF] border border-gray-100">
                    <span className="text-[10px] uppercase text-gray-400 block">Best Time</span>
                    <span className="font-semibold text-[#0B2420] text-[11px]">{featured.bestTime.split('&')[0]}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F5EF] border border-gray-100">
                    <span className="text-[10px] uppercase text-gray-400 block">Ideal Stay</span>
                    <span className="font-semibold text-[#0B2420] text-[11px]">{featured.idealStay}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F5EF] border border-gray-100">
                    <span className="text-[10px] uppercase text-gray-400 block">From</span>
                    <span className="font-display font-bold text-[#123B35]">{formatPrice(featured.priceFromUSD, currency)}</span>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => onOpenDestination(featured.id)}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center space-x-2"
                  >
                    <span>Explore Destination</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openBookingModal('tour', `${featured.name} Safari`)}
                    className="px-6 py-3 rounded-xl border border-[#123B35]/25 text-[#123B35] text-xs font-bold uppercase tracking-wider hover:bg-[#123B35] hover:text-white transition-all cursor-pointer"
                  >
                    Enquire Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= DESTINATION GRID ================= */}
      <section className={`${hasActiveFilters ? 'pt-10' : 'pt-2'} pb-16 bg-[#F7F5EF]`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">
                {region === 'All' ? 'Explore Our Destinations' : `${region} Destinations`}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Showing <strong className="text-[#123B35]">{filtered.length}</strong> of {ALL_DESTINATIONS.length} destinations
                {styles.length > 0 && ` · ${styles.join(', ')}`}
              </p>
            </div>
            <div className="flex items-center space-x-2 text-[11px] text-[#123B35] font-medium bg-white px-3.5 py-2 rounded-full border border-gray-200">
              <ShieldCheck className="w-4 h-4 text-[#C99A4A]" />
              <span>Every destination personally vetted by our team</span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-3xl p-8 border border-gray-200">
              <Compass className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-xl font-bold text-gray-700">No destinations match your search</h3>
              <p className="text-xs text-gray-500 mt-1">Try another travel style or reset your filters.</p>
              <button
                onClick={reset}
                className="mt-5 px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Reset & Show All
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filtered.map((d) => (
                <article
                  key={d.id}
                  className="premium-card group bg-white rounded-3xl overflow-hidden border border-gray-100 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-56 overflow-hidden">
                    <OptimizedImage
                      src={d.image}
                      alt={`${d.name}, ${d.country}`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                    <span className="absolute top-4 left-4 px-2.5 py-1 rounded-full bg-[#123B35]/90 backdrop-blur-md text-[#DFB25E] text-[10px] font-bold uppercase tracking-wider border border-[#C99A4A]/30">
                      {d.region}
                    </span>
                    <span className="absolute top-4 right-4 flex items-center space-x-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur text-[#123B35] text-[10px] font-bold">
                      <MapPin className="w-3 h-3 text-[#C99A4A]" />
                      {d.country}
                    </span>

                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="font-display text-xl font-bold text-white group-hover:text-[#DFB25E] transition-colors">
                        {d.name}
                      </h3>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {d.styles.slice(0, 3).map((s) => {
                          const Icon = STYLE_ICONS[s];
                          return (
                            <span
                              key={s}
                              className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-[#F7F5EF] text-[#123B35] text-[10px] font-semibold border border-gray-200"
                            >
                              <Icon className="w-3 h-3 text-[#C99A4A]" />
                              <span>{s}</span>
                            </span>
                          );
                        })}
                      </div>

                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3">{d.description}</p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] text-gray-400 block">Journeys from</span>
                        <span className="font-display text-lg font-bold text-[#123B35]">
                          {formatPrice(d.priceFromUSD, currency)}
                        </span>
                      </div>
                      <button
                        onClick={() => onOpenDestination(d.id)}
                        className="btn-depth px-4 py-2.5 rounded-xl bg-[#123B35] hover:bg-gradient-to-r hover:from-[#DFB25E] hover:to-[#C99A4A] hover:text-[#0B2420] text-white text-[11px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center space-x-1.5"
                      >
                        <span>Explore Destination</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-16 bg-[#123B35] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="lg:col-span-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#DFB25E] block mb-2 flex items-center">
                <Sparkles className="w-4 h-4 mr-2" />
                Not Sure Where To Start?
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold">
                Let A Kenyan Travel Director Design Your Journey
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl">
                Tell us your travel dates, who is coming and what you dream of seeing. We will send a tailored
                day-by-day proposal within two hours — at no obligation.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => openBookingModal('custom', 'Bespoke Destination Planning')}
                className="w-full py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer"
              >
                Plan My Journey
              </button>
              <a
                href="#support"
                className="w-full py-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-colors flex items-center justify-center space-x-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Concierge</span>
              </a>
              <a
                href="#support"
                className="text-center text-[11px] text-[#DFB25E] flex items-center justify-center space-x-1.5 hover:underline"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Contact details to be added</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DestinationsView;
