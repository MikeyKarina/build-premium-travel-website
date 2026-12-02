import { OptimizedImage } from '../components/OptimizedImage';
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Calendar,
  Clock,
  Plane,
  CheckCircle2,
  Sparkles,
  BedDouble,
  Car,
  Compass,
  Star,
  MessageSquare,
  Phone,
  ShieldCheck,
  X,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Camera,
  Quote,
  ArrowUpRight,
  Users,
  Heart,
  PawPrint,
  Waves,
  Mountain,
  Landmark,
  Globe2,
} from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { PACKAGES } from '../data/packages';
import { type FullPackage } from '../data/packageTypes';
import {
  DestinationDetail,
  DestinationStyle,
  getDestinationById,
  getRelatedDestinations,
} from '../data/destinations';
import { useLightboxDialog } from '../hooks/useLightboxDialog';

interface DestinationDetailViewProps {
  destinationId: string;
  currency: Currency;
  onBack: () => void;
  onOpenDestination: (id: string) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
  onOpenPackage: (id: string) => void;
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

const pickPackages = (dest: DestinationDetail): FullPackage[] => {
  const matched = PACKAGES.filter((pkg) => pkg.destinationId === dest.id);
  if (matched.length) return matched.slice(0, 3);
  return PACKAGES.filter((pkg) => dest.region === 'International'
    ? pkg.category === 'International Holidays' || pkg.category === 'Luxury Holidays'
    : pkg.country.includes(dest.country)).slice(0, 2);
};

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'things-to-do', label: 'Things to Do' },
  { id: 'experiences', label: 'Best Experiences' },
  { id: 'packages', label: 'Packages' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'transport', label: 'Transport' },
  { id: 'tips', label: 'Travel Tips' },
  { id: 'gallery', label: 'Gallery' },
];

export const DestinationDetailView: React.FC<DestinationDetailViewProps> = ({
  destinationId,
  currency,
  onBack,
  onOpenDestination,
  openBookingModal,
  onOpenPackage,
  setCurrentTab,
}) => {
  const dest = getDestinationById(destinationId);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const galleryAll = dest ? [dest.image, ...dest.gallery] : [];
  const lightboxRef = useLightboxDialog(lightbox !== null, () => setLightbox(null), (direction) =>
    setLightbox((index) => index === null ? null : (index + direction + (galleryAll.length || 1)) % (galleryAll.length || 1)));

  if (!dest) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <Compass className="w-14 h-14 text-[#C99A4A] mb-4" />
        <h1 className="font-display text-2xl font-bold text-[#0B2420]">Destination not found</h1>
        <p className="text-sm text-gray-600 mt-2">Let’s take you back to our destination collection.</p>
        <button
          onClick={onBack}
          className="mt-5 px-6 py-3 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          All Destinations
        </button>
      </div>
    );
  }

  const packages = pickPackages(dest);
  const related = getRelatedDestinations(dest, 3);

  const scrollTo = (id: string) => {
    document.getElementById(`dsec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const enquiry = (service: 'tour' | 'hotel' | 'custom', title: string) =>
    openBookingModal(service, title);

  return (
    <div className="w-full bg-[#F7F5EF]">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[62vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority src={dest.image} alt={`${dest.name}, ${dest.country}`} className="w-full h-full object-cover animate-kenburns" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-[#0B2420]/60 to-[#0B2420]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/80 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-16 pb-12">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-2 text-[11px] font-semibold text-gray-200 hover:text-[#DFB25E] transition-colors mb-6 bg-black/30 backdrop-blur px-3 py-2 rounded-full border border-white/20 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Destinations</span>
          </button>

          <div className="flex items-center flex-wrap gap-2 mb-3 text-[11px] text-gray-300">
            <span className="text-[#DFB25E] font-semibold uppercase tracking-widest">{dest.region}</span>
            <span>·</span>
            <span className="flex items-center"><MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" />{dest.country}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            {dest.name}
          </h1>
          <p className="mt-3 text-sm sm:text-lg text-gray-200 max-w-2xl leading-relaxed">{dest.description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {dest.styles.map((s) => {
              const Icon = STYLE_ICONS[s];
              return (
                <span key={s} className="flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-white text-[11px] font-medium">
                  <Icon className="w-3.5 h-3.5 text-[#DFB25E]" />
                  <span>{s}</span>
                </span>
              );
            })}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={() => enquiry('custom', `Enquiry: ${dest.name} Holiday`)}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-xl hover:shadow-[#C99A4A]/40 transition-all cursor-pointer flex items-center space-x-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Enquire About {dest.name}</span>
            </button>
            <button
              onClick={() => scrollTo('packages')}
              className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur border border-white/40 text-white text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              View Packages
            </button>
            <div className="ml-0 sm:ml-2 text-white/90 text-xs">
              <span className="block text-[10px] uppercase tracking-wider text-gray-300">From</span>
              <span className="font-display text-xl font-bold text-[#DFB25E]">
                {formatPrice(dest.priceFromUSD, currency)}
                <span className="text-[10px] font-sans font-normal text-gray-300"> / person</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION NAV ================= */}
      <div className="lg:sticky lg:top-[100px] z-30 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto py-2.5">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-gray-600 hover:text-[#123B35] hover:bg-[#F7F5EF] whitespace-nowrap transition-colors cursor-pointer"
            >
              {s.label}
            </button>
          ))}
          <button
            onClick={() => enquiry('custom', `Enquiry: ${dest.name}`)}
            className="ml-auto px-3.5 py-1.5 rounded-full bg-[#123B35] text-[#DFB25E] text-[11px] font-bold whitespace-nowrap cursor-pointer shrink-0"
          >
            Enquire Now
          </button>
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ---------- MAIN COLUMN ---------- */}
          <div className="lg:col-span-8 space-y-14">
            {/* OVERVIEW */}
            <section id="dsec-overview" className="scroll-mt-44">
              <SectionHeading icon={Compass} kicker="The Destination" title={`Overview of ${dest.name}`} />
              <p className="text-sm text-gray-700 leading-relaxed mt-4">{dest.overview}</p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
                {[
                  { icon: Calendar, label: 'Best Time', value: dest.bestTime },
                  { icon: Clock, label: 'Ideal Stay', value: dest.idealStay },
                  { icon: Plane, label: 'Gateway Airport', value: dest.airport },
                  { icon: MapPin, label: 'Country', value: dest.country },
                ].map((f) => (
                  <div key={f.label} className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                    <f.icon className="w-4 h-4 text-[#C99A4A] mb-2" />
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 block">{f.label}</span>
                    <span className="text-[11px] font-semibold text-[#0B2420] leading-snug block mt-0.5">{f.value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* THINGS TO DO */}
            <section id="dsec-things-to-do" className="scroll-mt-44">
              <SectionHeading icon={CheckCircle2} kicker="Curated Activities" title="Things to Do" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                {dest.thingsToDo.map((t, i) => (
                  <div
                    key={i}
                    className="flex items-start space-x-3 p-4 rounded-2xl bg-white border border-gray-100 hover:border-[#C99A4A]/50 hover:shadow-md transition-all"
                  >
                    <span className="w-6 h-6 rounded-full bg-[#123B35] text-[#DFB25E] text-[10px] font-bold flex items-center justify-center shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-xs text-gray-700 leading-relaxed">{t}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* BEST EXPERIENCES */}
            <section id="dsec-experiences" className="scroll-mt-44">
              <SectionHeading icon={Sparkles} kicker="Signature Moments" title="Best Experiences" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                {dest.experiences.map((e, i) => (
                  <div key={e.title} className="group rounded-2xl overflow-hidden bg-[#0B2420] border border-[#C99A4A]/20 flex flex-col">
                    <div className="relative h-32 overflow-hidden">
                      <OptimizedImage
                        src={dest.gallery[i % dest.gallery.length]}
                        alt={e.title}
                        className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] to-transparent" />
                    </div>
                    <div className="p-4 flex-1">
                      <h3 className="font-display text-sm font-bold text-white">{e.title}</h3>
                      <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">{e.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* PACKAGES */}
            <section id="dsec-packages" className="scroll-mt-44">
               <SectionHeading icon={PawPrint} kicker="Ready-Made Journeys" title="Suggested Packages" />
              <p className="text-xs text-gray-500 mt-1">
                 {packages.some((pkg) => pkg.destinationId === dest.id)
                   ? 'Sample itineraries featuring this destination. Details and prices are indicative.'
                   : 'Related sample journeys. Ask an advisor for a tailored itinerary to this destination.'}
              </p>
              <div className="space-y-4 mt-4">
                {packages.map((p) => (
                  <div key={p.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all flex flex-col sm:flex-row">
                    <div className="sm:w-48 h-40 sm:h-auto shrink-0 overflow-hidden">
                      <OptimizedImage src={p.image} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#C99A4A]">
                          <span>{p.category}</span>
                          <span className="text-gray-300">·</span>
                          <span className="text-gray-500">{p.durationDays}D/{p.durationNights}N</span>
                        </div>
                        <h3 className="font-display text-base font-bold text-[#0B2420] mt-1">{p.title}</h3>
                        <p className="text-[11px] text-gray-600 mt-1 line-clamp-2">{p.overview}</p>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                           <span className="text-[10px] text-gray-400 block">From (indicative)</span>
                          <span className="font-display text-base font-bold text-[#123B35]">
                            {formatPrice(p.priceUSD, currency)}
                            <span className="text-[10px] font-sans font-normal text-gray-500"> / person</span>
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                             onClick={() => onOpenPackage(p.id)}
                            className="px-3.5 py-2 rounded-lg border border-[#123B35]/25 text-[#123B35] text-[10px] font-bold uppercase tracking-wider hover:border-[#123B35] transition-colors cursor-pointer"
                          >
                             View details
                          </button>
                          <button
                            onClick={() => enquiry('tour', p.title)}
                            className="px-4 py-2 rounded-lg bg-[#123B35] hover:bg-[#1A5048] text-white text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Enquire
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setCurrentTab('packages')}
                className="mt-4 inline-flex items-center space-x-2 text-[11px] font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] transition-colors cursor-pointer"
              >
                <span>Browse all tour packages</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </section>

            {/* HOTELS */}
            <section id="dsec-hotels" className="scroll-mt-44">
              <SectionHeading icon={BedDouble} kicker="Where to Stay" title="Recommended Hotels & Lodges" />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                {dest.hotels.map((h, i) => (
                  <div key={h.name} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition-all flex flex-col">
                    <div className="h-28 overflow-hidden">
                      <OptimizedImage
                        src={dest.gallery[i % dest.gallery.length]}
                        alt={h.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex text-[#C99A4A]">
                          {[...Array(h.stars)].map((_, s) => (
                            <Star key={s} className="w-3 h-3 fill-[#C99A4A]" />
                          ))}
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#0B2420] mt-1 leading-snug">{h.name}</h3>
                        <span className="text-[10px] text-gray-500 flex items-center mt-0.5">
                          <MapPin className="w-2.5 h-2.5 mr-1 text-[#C99A4A]" />
                          {h.area}
                        </span>
                        <p className="text-[11px] text-gray-600 mt-1.5 leading-relaxed">{h.note}</p>
                      </div>
                      <button
                        onClick={() => enquiry('hotel', h.name)}
                        className="mt-3 w-full py-2 rounded-lg bg-[#F7F5EF] hover:bg-[#123B35] hover:text-white text-[#123B35] text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Request Rate
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* TRANSPORT */}
            <section id="dsec-transport" className="scroll-mt-44">
              <SectionHeading icon={Car} kicker="Getting There & Around" title="Transport Options" />
              <div className="mt-4 space-y-3">
                {dest.transport.map((t, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center shrink-0">
                      {i === 0 ? <Plane className="w-5 h-5" /> : i === 1 ? <Car className="w-5 h-5" /> : <Compass className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-[#0B2420]">{t.mode}</h4>
                        <span className="px-2 py-0.5 rounded-md bg-[#F7F5EF] text-[#A57832] text-[10px] font-bold border border-[#C99A4A]/30">
                          {t.time}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600 mt-1">{t.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* TRAVEL TIPS */}
            <section id="dsec-tips" className="scroll-mt-44">
              <SectionHeading icon={Lightbulb} kicker="Know Before You Go" title="Travel Tips" />
              <div className="grid grid-cols-1 gap-3 mt-4">
                {dest.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-2xl bg-[#123B35]/5 border border-[#123B35]/10">
                    <Lightbulb className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-700 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* GALLERY */}
            <section id="dsec-gallery" className="scroll-mt-44">
              <SectionHeading icon={Camera} kicker="A Visual Journey" title={`${dest.name} Gallery`} />
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                {galleryAll.slice(0, 5).map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setLightbox(i)}
                    className={`group relative rounded-2xl overflow-hidden cursor-pointer ${
                      i === 0 ? 'col-span-2 row-span-2 h-64 md:h-80' : 'h-32 md:h-[154px]'
                    }`}
                  >
                    <OptimizedImage src={img} alt={`${dest.name} gallery ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
                    <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* ---------- SIDEBAR ---------- */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-36 space-y-5">
              {/* Enquiry card */}
              <div className="bg-[#0B2420] text-white rounded-3xl p-6 shadow-2xl border border-[#C99A4A]/40">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#DFB25E]">
                    Personalized Enquiry
                  </span>
                  <ShieldCheck className="w-4 h-4 text-[#DFB25E]" />
                </div>

                <h3 className="font-display text-xl font-bold leading-snug">
                  Planning a trip to {dest.name}?
                </h3>
                <p className="text-[11px] text-gray-300 mt-2 leading-relaxed">
                  Prepare a no-obligation enquiry in this frontend demo. A tailored itinerary and quote
                  would require confirmation by an advisor once the contact service is available.
                </p>

                <div className="mt-4 space-y-2 text-[11px] text-gray-200">
                  <div className="flex justify-between gap-3 py-1.5 border-b border-white/10">
                    <span className="text-gray-400">Best time</span>
                    <span className="text-right font-medium">{dest.bestTime}</span>
                  </div>
                  <div className="flex justify-between gap-3 py-1.5 border-b border-white/10">
                    <span className="text-gray-400">Ideal stay</span>
                    <span className="font-medium">{dest.idealStay}</span>
                  </div>
                  <div className="flex justify-between gap-3 py-1.5 border-b border-white/10">
                    <span className="text-gray-400">Gateway</span>
                    <span className="text-right font-medium">{dest.airport}</span>
                  </div>
                  <div className="flex justify-between gap-3 py-1.5">
                    <span className="text-gray-400">Journeys from</span>
                    <span className="font-display text-base font-bold text-[#DFB25E]">
                      {formatPrice(dest.priceFromUSD, currency)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => enquiry('custom', `Enquiry: ${dest.name} Holiday`)}
                  className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer"
                >
                  Enquire Now
                </button>
                <a
                  href="#support"
                  className="mt-2.5 w-full py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-[11px] font-bold uppercase tracking-wider transition-colors flex items-center justify-center space-x-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>WhatsApp an Advisor</span>
                </a>
                <a href="#support" className="mt-3 flex items-center justify-center space-x-1.5 text-[10px] text-gray-300 hover:text-[#DFB25E]">
                  <Phone className="w-3 h-3" />
                  <span>Contact details to be added</span>
                </a>
              </div>

              {/* Why book */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-3">
                  Why Book This Trip With Us
                </h4>
                <ul className="space-y-2.5 text-[11px] text-gray-700">
                  {[
                    'Travel planning shaped around your interests',
                    'Safari, flight and hotel options in one itinerary',
                    'Clear sample pricing and destination information',
                    'Guidance on responsible travel choices',
                    'Final supplier terms shared before you commit',
                  ].map((item) => (
                    <li key={item} className="flex items-start space-x-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#123B35] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Related */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-3">
                  You May Also Like
                </h4>
                <div className="space-y-3">
                  {related.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => onOpenDestination(r.id)}
                      className="group w-full flex items-center gap-3 text-left cursor-pointer"
                    >
                      <OptimizedImage src={r.image} alt={r.name} className="w-14 h-12 rounded-lg object-cover shrink-0" />
                      <div className="flex-1">
                        <span className="text-xs font-bold text-[#0B2420] group-hover:text-[#C99A4A] transition-colors block">
                          {r.name}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          {r.country} · from {formatPrice(r.priceFromUSD, currency)}
                        </span>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#C99A4A]" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* ================= RELATED DESTINATIONS ================= */}
        <section className="mt-16 pt-12 border-t border-gray-200">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-1">
                Keep Exploring
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">
                Related Destinations
              </h2>
            </div>
            <button
              onClick={onBack}
              className="text-[11px] font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] transition-colors cursor-pointer flex items-center space-x-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Destinations</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((r) => (
              <button
                key={r.id}
                onClick={() => onOpenDestination(r.id)}
                className="premium-card group relative rounded-2xl overflow-hidden h-56 text-left cursor-pointer transition-all"
              >
                <OptimizedImage src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-black/20 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#DFB25E]">{r.region}</span>
                  <h3 className="font-display text-lg font-bold text-white">{r.name}</h3>
                  <span className="text-[10px] text-gray-300">{r.country}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ================= ENQUIRY CTA ================= */}
        <section className="mt-14 rounded-3xl overflow-hidden relative">
          <OptimizedImage
            src={dest.gallery[1] || dest.image}
            alt={dest.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0B2420]/85" />
          <div className="relative z-10 p-8 sm:p-12 text-center">
            <Quote className="w-8 h-8 text-[#C99A4A] mx-auto mb-3" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Your {dest.name} Journey Starts With One Conversation
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl mx-auto">
              Tell us your dates and travel style — we will handle the flights, lodges, guides, park fees
              and every little detail in between.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => enquiry('custom', `Enquiry: ${dest.name} Holiday`)}
                className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-xl transition-all cursor-pointer"
              >
                Send My Enquiry
              </button>
              <button
                onClick={() => setCurrentTab('contact')}
                className="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Contact Travel Advisor
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* ================= LIGHTBOX ================= */}
      {lightbox !== null && (
        <div ref={lightboxRef} role="dialog" aria-modal="true" aria-label={`${dest.name} photo gallery`} tabIndex={-1} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setLightbox(null)}
            aria-label="Close photo gallery"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={() => setLightbox((lightbox - 1 + galleryAll.length) % galleryAll.length)}
            aria-label="Previous photo"
            className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full">
            <OptimizedImage
              src={galleryAll[lightbox]}
              alt={`${dest.name} photo ${lightbox + 1}`}
              className="w-full max-h-[78vh] object-contain rounded-xl"
            />
            <p className="text-center text-[11px] text-gray-300 mt-3">
              {dest.name}, {dest.country} · {lightbox + 1} of {galleryAll.length}
            </p>
          </div>
          <button
            onClick={() => setLightbox((lightbox + 1) % galleryAll.length)}
            aria-label="Next photo"
            className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

const SectionHeading = ({
  icon: Icon,
  kicker,
  title,
}: {
  icon: React.ElementType;
  kicker: string;
  title: string;
}) => (
  <div>
    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center mb-1">
      <Icon className="w-3.5 h-3.5 mr-1.5" />
      {kicker}
    </span>
    <h2 className="font-display text-2xl font-bold text-[#0B2420]">{title}</h2>
  </div>
);

export default DestinationDetailView;
