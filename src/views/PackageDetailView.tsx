import { OptimizedImage } from '../components/OptimizedImage';
import { FormField as Field } from '../components/FormField';
import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  CalendarRange,
  PlaneTakeoff,
  BedDouble,
  Users,
  Star,
  Check,
  X,
  Info,
  Sparkles,
  Compass,
  Hotel,
  Car,
  ShieldCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Send,
  CheckCircle2,
  Wallet,
  Phone,
  Clock,
  ArrowUpRight,
  Download,
  AlertCircle,
} from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { getPackageById, getRelatedPackages } from '../data/packages';
import { useLightboxDialog } from '../hooks/useLightboxDialog';
import { localTodayISO } from '../utils/bookingWizard';
import { usePreviewAction } from '../hooks/usePreviewAction';
import {
  AVAILABILITY_STYLES,
  buildPriceBreakdown,
  TRAVEL_MONTHS,
} from '../data/packageTypes';

interface PackageDetailViewProps {
  packageId: string;
  currency: Currency;
  onBack: () => void;
  onOpenPackage: (id: string) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
  setCurrentTab: (tab: string) => void;
}

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'hotels', label: 'Hotels' },
  { id: 'transport', label: 'Transport' },
  { id: 'included', label: 'What’s Included' },
  { id: 'info', label: 'Travel Info' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'enquire', label: 'Enquire' },
];

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Germany', 'France', 'Netherlands',
  'Switzerland', 'United Arab Emirates', 'South Africa', 'Australia', 'Singapore', 'Kenya', 'Other',
];

export const PackageDetailView: React.FC<PackageDetailViewProps> = ({
  packageId,
  currency,
  onBack,
  onOpenPackage,
  openBookingModal,
  setCurrentTab,
}) => {
  const pkg = getPackageById(packageId);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const lightboxRef = useLightboxDialog(lightbox !== null, () => setLightbox(null), (direction) =>
    setLightbox((index) => index === null ? null : (index + direction + (pkg?.gallery.length ?? 1)) % (pkg?.gallery.length ?? 1)));

  // Enquiry form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [date, setDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [room, setRoom] = useState('Double / twin sharing');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');
  const [formError, setFormError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const { pending, prepare } = usePreviewAction();

  if (!pkg) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <Compass className="w-14 h-14 text-[#C99A4A] mb-4" />
        <h1 className="font-display text-2xl font-bold text-[#0B2420]">Package not found</h1>
        <p className="text-sm text-gray-600 mt-2">Browse our full collection of curated journeys instead.</p>
        <button
          onClick={onBack}
          className="mt-5 px-6 py-3 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
        >
          All Tour Packages
        </button>
      </div>
    );
  }

  const related = getRelatedPackages(pkg, 3);
  const breakdown = buildPriceBreakdown(pkg.priceUSD);
  const breakdownTotal = breakdown.reduce((sum, line) => sum + line.amountUSD, 0);
  const deposit = Math.round(pkg.priceUSD * 0.3);
  const singleSupplement = Math.round(pkg.priceUSD * 0.35);

  const scrollTo = (id: string) =>
    document.getElementById(`psec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || phone.replace(/\D/g, '').length < 7 || !country.trim()) {
      setFormError('Enter your name, a valid email address, phone number and country.');
      return;
    }
    if (!date || date < localTodayISO()) { setFormError('Choose a future travel date.'); return; }
    if (!agreed) { setFormError('Please acknowledge that this is an indicative demo enquiry.'); return; }
    setFormError('');
    prepare(() => {
      setReference(`TNT-DEMO-PKG-${Math.floor(100000 + Math.random() * 900000)}`);
      setSubmitted(true);
    });
  };

  const whatsappMessage = encodeURIComponent(
    `Hello Trip to N' Tours!\nI am interested in the "${pkg.title}" package.\nReference: ${reference || 'New enquiry'}\nName: ${name}\nPreferred date: ${date || 'Flexible'}\nTravellers: ${adults} adults, ${children} children\nRoom: ${room}\nCountry: ${country}`
  );

  return (
    <div className="w-full bg-[#F7F5EF]">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[60vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority src={pkg.image} alt={`${pkg.title} — ${pkg.destination}`} className="w-full h-full object-cover animate-kenburns" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-[#0B2420]/65 to-[#0B2420]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/80 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-16 pb-10">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-2 text-[11px] font-semibold text-gray-200 hover:text-[#DFB25E] transition-colors mb-6 bg-black/30 backdrop-blur px-3 py-2 rounded-full border border-white/20 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Tour Packages</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-[10px] font-extrabold uppercase tracking-wider">
              {pkg.category}
            </span>
            <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${AVAILABILITY_STYLES[pkg.availability]}`}>
              {pkg.availability}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/25 text-white text-[10px] font-semibold">
              Sample itinerary
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight max-w-4xl">
            {pkg.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-gray-200 max-w-2xl">{pkg.subtitle}</p>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-gray-200">
            <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{pkg.destination}, {pkg.country}</span>
            <span className="flex items-center"><CalendarRange className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{pkg.durationDays} days / {pkg.durationNights} nights</span>
            <span className="flex items-center"><PlaneTakeoff className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{pkg.travelMethod}</span>
            <span className="flex items-center"><Users className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{pkg.groupSize}</span>
            <span className="flex items-center"><Star className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E] fill-[#DFB25E]" />{pkg.rating} ({pkg.reviewsCount} reviews)</span>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollTo('enquire')}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-xl hover:shadow-[#C99A4A]/40 transition-all cursor-pointer flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Enquire About This Package</span>
            </button>
            <button
              onClick={() => openBookingModal('tour', pkg.title)}
              disabled={pkg.availability === 'Sold Out'}
              className={`px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                pkg.availability === 'Sold Out'
                  ? 'bg-gray-500/40 text-gray-300 cursor-not-allowed'
                  : 'bg-white/10 hover:bg-white/20 backdrop-blur border border-white/40 text-white cursor-pointer'
              }`}
            >
              Book This Package
            </button>
            <div className="text-white">
              <span className="block text-[10px] uppercase tracking-wider text-gray-300">From (indicative)</span>
              <span className="font-display text-2xl font-bold text-[#DFB25E]">
                {formatPrice(pkg.priceUSD, currency)}
                <span className="text-[10px] font-sans font-normal text-gray-300"> / person sharing</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SAMPLE CONTENT BAR ================= */}
      <div className="bg-[#C99A4A] text-[#0B2420]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 text-[11px] font-semibold">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>Sample content for demonstration · All prices are indicative and subject to availability, season and party size.</span>
        </div>
      </div>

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
            onClick={() => scrollTo('enquire')}
            className="ml-auto px-3.5 py-1.5 rounded-full bg-[#123B35] text-[#DFB25E] text-[11px] font-bold whitespace-nowrap cursor-pointer shrink-0"
          >
            Enquire Now
          </button>
        </div>
      </div>

      {/* ================= BODY ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ---------------- MAIN ---------------- */}
          <div className="lg:col-span-8 space-y-14">
            {/* OVERVIEW */}
            <section id="psec-overview" className="scroll-mt-44">
              <SectionHeading icon={Compass} kicker="The Journey" title="Package Overview" />
              <p className="text-sm text-gray-700 leading-relaxed mt-4">{pkg.overview}</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                {[
                  { icon: CalendarRange, label: 'Duration', value: `${pkg.durationDays} days / ${pkg.durationNights} nights` },
                  { icon: BedDouble, label: 'Accommodation', value: pkg.accommodationCategory },
                  { icon: PlaneTakeoff, label: 'Travel method', value: pkg.travelMethod },
                  { icon: CalendarRange, label: 'Best months', value: `${pkg.months[0]} – ${pkg.months[pkg.months.length - 1]}` },
                ].map((f) => (
                  <div key={f.label} className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                    <f.icon className="w-4 h-4 text-[#C99A4A] mb-2" />
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 block">{f.label}</span>
                    <span className="text-[11px] font-semibold text-[#0B2420] leading-snug block mt-0.5">{f.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2420] mb-3">Package Highlights</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pkg.highlights.map((h) => (
                    <div key={h} className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-gray-100">
                      <Check className="w-3.5 h-3.5 text-[#C99A4A] shrink-0 mt-0.5" />
                      <span className="text-[11px] text-gray-700">{h}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {pkg.months.slice(0, 12).map((m) => (
                  <span key={m} className="px-2 py-1.5 rounded-lg bg-[#123B35]/5 border border-[#123B35]/10 text-[10px] text-center font-semibold text-[#123B35]">
                    {m}
                  </span>
                ))}
              </div>
            </section>

            {/* ITINERARY */}
            <section id="psec-itinerary" className="scroll-mt-44">
              <SectionHeading icon={CalendarRange} kicker="Day by Day" title="Full Itinerary" />
              <div className="mt-5 space-y-4 relative before:absolute before:top-2 before:bottom-2 before:left-[19px] before:w-0.5 before:bg-[#C99A4A]/30">
                {pkg.itinerary.map((day) => (
                  <article key={day.day} className="relative pl-12">
                    <span className="absolute left-0 top-0 w-10 h-10 rounded-full bg-[#123B35] text-[#DFB25E] text-xs font-extrabold flex items-center justify-center ring-4 ring-[#F7F5EF]">
                      {day.day}
                    </span>
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                      <div className="px-4 sm:px-5 py-3 border-b border-gray-100 bg-[#FAF9F5] flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C99A4A]">Day {day.day}</span>
                          <h3 className="font-display text-base font-bold text-[#0B2420]">{day.title}</h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-white border border-gray-200 text-[10px] font-semibold text-[#123B35] flex items-center">
                          <PlaneTakeoff className="w-3 h-3 mr-1 text-[#C99A4A]" />
                          {day.transport}
                        </span>
                      </div>
                      <div className="px-4 sm:px-5 py-4">
                        <ul className="space-y-2">
                          {day.activities.map((a) => (
                            <li key={a} className="flex items-start gap-2 text-[11px] text-gray-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#C99A4A] mt-1.5 shrink-0" />
                              <span>{a}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-gray-600">
                          <span className="flex items-start gap-1.5">
                            <Clock className="w-3 h-3 text-[#C99A4A] mt-0.5 shrink-0" />
                            <span><strong>Meals:</strong> {day.meals}</span>
                          </span>
                          <span className="flex items-start gap-1.5">
                            <Hotel className="w-3 h-3 text-[#C99A4A] mt-0.5 shrink-0" />
                            <span><strong>Stay:</strong> {day.accommodation}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* HOTELS */}
            <section id="psec-hotels" className="scroll-mt-44">
              <SectionHeading icon={Hotel} kicker="Where You Sleep" title="Hotel Information" />
              <div className="mt-5 space-y-3">
                {pkg.hotels.map((h) => (
                  <div key={h.name} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center shrink-0">
                      <BedDouble className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-[#0B2420]">{h.name}</h3>
                        <span className="px-2 py-0.5 rounded-md bg-[#F7F5EF] border border-[#C99A4A]/30 text-[#A57832] text-[9px] font-bold uppercase tracking-wider">
                          {h.category}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-500 flex items-center mt-0.5">
                        <MapPin className="w-2.5 h-2.5 mr-1 text-[#C99A4A]" />
                        {h.location}
                      </span>
                      <p className="text-[11px] text-gray-600 mt-1">{h.note}</p>
                    </div>
                    <div className="sm:text-right shrink-0">
                      <span className="block text-[10px] text-gray-400">{h.nights} {h.nights === 1 ? 'night' : 'nights'}</span>
                      <span className="block text-[11px] font-semibold text-[#123B35]">{h.roomType}</span>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] text-gray-500 flex items-start gap-1.5">
                <Info className="w-3 h-3 text-[#C99A4A] mt-0.5 shrink-0" />
                Hotels shown are representative sample properties of the same category. Similar or upgraded
                alternatives may be confirmed at the time of booking.
              </p>
            </section>

            {/* TRANSPORT */}
            <section id="psec-transport" className="scroll-mt-44">
              <SectionHeading icon={Car} kicker="Getting Around" title="Transport Details" />
              <div className="mt-5 space-y-3">
                {pkg.transport.map((t, i) => (
                  <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center shrink-0">
                      {i === 0 ? <PlaneTakeoff className="w-5 h-5" /> : <Car className="w-5 h-5" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-bold text-[#0B2420]">{t.segment}</h4>
                        <span className="px-2 py-0.5 rounded-md bg-[#F7F5EF] border border-[#C99A4A]/30 text-[#A57832] text-[10px] font-bold">
                          {t.duration}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600 mt-1">{t.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* INCLUDED / EXCLUDED */}
            <section id="psec-included" className="scroll-mt-44">
              <SectionHeading icon={ShieldCheck} kicker="The Fine Print" title="What’s Included & Excluded" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
                <div className="p-5 rounded-2xl bg-white border border-emerald-200/70 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3 flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600" />
                    Included in the package
                  </h3>
                  <ul className="space-y-2">
                    {pkg.inclusions.map((inc) => (
                      <li key={inc} className="flex items-start gap-2 text-[11px] text-gray-700">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 rounded-2xl bg-white border border-rose-200/70 shadow-sm">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-rose-800 mb-3 flex items-center">
                    <X className="w-4 h-4 mr-2 text-rose-500" />
                    Not included
                  </h3>
                  <ul className="space-y-2">
                    {pkg.exclusions.map((exc) => (
                      <li key={exc} className="flex items-start gap-2 text-[11px] text-gray-700">
                        <X className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* IMPORTANT INFO */}
            <section id="psec-info" className="scroll-mt-44">
              <SectionHeading icon={AlertCircle} kicker="Please Read" title="Important Travel Information" />
              <div className="mt-5 rounded-2xl bg-[#0B2420] text-white p-5 sm:p-6 border border-[#C99A4A]/30">
                <ul className="space-y-3">
                  {pkg.importantInfo.map((info) => (
                    <li key={info} className="flex items-start gap-2.5 text-[11px] leading-relaxed text-gray-200">
                      <Info className="w-3.5 h-3.5 text-[#DFB25E] shrink-0 mt-0.5" />
                      <span>{info}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { icon: ShieldCheck, title: 'Clear booking terms', text: 'Check final supplier terms in writing before making any payment.' },
                  { icon: Wallet, title: 'Payment terms', text: '30% deposit; balance 45 days before departure.' },
                  { icon: Phone, title: '24/7 support', text: 'A real advisor answers, wherever you are.' },
                ].map((c) => (
                  <div key={c.title} className="p-3.5 rounded-xl bg-white border border-gray-100">
                    <c.icon className="w-4 h-4 text-[#C99A4A] mb-1.5" />
                    <h4 className="text-[11px] font-bold text-[#0B2420]">{c.title}</h4>
                    <p className="text-[10px] text-gray-600 mt-0.5">{c.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* GALLERY */}
            <section id="psec-gallery" className="scroll-mt-44">
              <SectionHeading icon={Camera} kicker="A Glimpse" title="Package Gallery" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-5">
                {pkg.gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setLightbox(i)}
                    className={`group relative rounded-2xl overflow-hidden cursor-pointer ${
                      i === 0 ? 'col-span-2 row-span-2 h-56 md:h-72' : 'h-[108px] md:h-[136px]'
                    }`}
                  >
                    <OptimizedImage src={img} alt={`${pkg.title} gallery ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
                    <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* ENQUIRY FORM */}
            <section id="psec-enquire" className="scroll-mt-44">
              <SectionHeading icon={Send} kicker="Let’s Plan It" title="Booking Enquiry Form" />
              <div className="mt-5 bg-white rounded-3xl border border-[#C99A4A]/30 shadow-lg p-5 sm:p-7">
                {submitted ? (
                  <div className="text-center py-8 space-y-4">
                    <CheckCircle2 className="w-14 h-14 text-[#123B35] mx-auto" />
                    <h3 className="font-display text-2xl font-bold text-[#0B2420]">Asante Sana, {name.split(' ')[0]}!</h3>
                    <p className="text-xs text-gray-600 max-w-md mx-auto">
                      Your enquiry preview for <strong>{pkg.title}</strong> is ready. Nothing was sent or booked;
                      a real advisor would need to check availability and provide a written quote.
                    </p>
                    <div className="inline-block text-left text-[11px] bg-[#F7F5EF] border border-[#C99A4A]/30 rounded-xl p-4 space-y-1.5">
                      <p><strong>Reference:</strong> <span className="font-mono text-[#A57832]">{reference}</span></p>
                      <p><strong>Package:</strong> {pkg.title}</p>
                      <p><strong>Travel date:</strong> {date || 'Flexible'}</p>
                      <p><strong>Travellers:</strong> {adults} adults, {children} children</p>
                      <p><strong>Room preference:</strong> {room}</p>
                      <p><strong>Indicative from:</strong> {formatPrice(pkg.priceUSD, currency)} pp</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href="#support" data-support-message={whatsappMessage}
                        className="px-5 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-2"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Open WhatsApp support
                      </a>
                      <button
                        onClick={() => setSubmitted(false)}
                        className="px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Edit Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                   <form onSubmit={handleEnquiry} noValidate aria-busy={pending} className="space-y-4">
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-[#F7F5EF] border border-gray-200">
                      <Info className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
                      <p className="text-[10px] text-gray-600">
                        This is a demonstration enquiry form. No data is transmitted and no payment is collected.
                        Prices remain indicative until a written quotation is issued.
                      </p>
                    </div>
                    {formError && <p role="alert" className="text-xs font-semibold text-[#A34430]">{formError}</p>}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Full name *">
                        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amelia & James Carter" className={inputCls} />
                      </Field>
                      <Field label="Email address *">
                        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
                      </Field>
                      <Field label="Phone / WhatsApp *">
                        <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 010 2030" className={inputCls} />
                      </Field>
                      <Field label="Country of residence *">
                        <select required value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls}>
                          {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </Field>
                      <Field label="Preferred travel date *">
                         <input type="date" min={localTodayISO()} value={date} onChange={(e) => setDate(e.target.value)} required className={inputCls} />
                      </Field>
                      <Field label="Room preference">
                        <select value={room} onChange={(e) => setRoom(e.target.value)} className={inputCls}>
                          <option>Double / twin sharing</option>
                          <option>Single room</option>
                          <option>Family suite</option>
                          <option>Honeymoon suite</option>
                          <option>Twin sharing with extra bed</option>
                        </select>
                      </Field>
                      <Field label="Adults (12+)">
                        <div className="flex items-center gap-2">
                           <QtyBtn ariaLabel="Decrease adults" onClick={() => setAdults(Math.max(1, adults - 1))}>-</QtyBtn>
                           <span className="w-8 text-center text-sm font-bold text-[#123B35]">{adults}</span>
                           <QtyBtn ariaLabel="Increase adults" onClick={() => setAdults(adults + 1)}>+</QtyBtn>
                        </div>
                      </Field>
                      <Field label="Children (0–11)">
                        <div className="flex items-center gap-2">
                           <QtyBtn ariaLabel="Decrease children" onClick={() => setChildren(Math.max(0, children - 1))}>-</QtyBtn>
                           <span className="w-8 text-center text-sm font-bold text-[#123B35]">{children}</span>
                           <QtyBtn ariaLabel="Increase children" onClick={() => setChildren(children + 1)}>+</QtyBtn>
                        </div>
                      </Field>
                    </div>

                    <Field label="Tell us anything else">
                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Special occasions, dietary needs, preferred lodges or a flexible budget…"
                        className={`${inputCls} resize-none`}
                      />
                    </Field>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="flex items-start gap-2 text-[10px] text-gray-600 max-w-sm">
                         <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 accent-[#C99A4A]" />
                        <span>I understand this is a sample enquiry and that all prices are indicative until confirmed in writing.</span>
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => openBookingModal('tour', pkg.title)}
                          className="px-5 py-2.5 rounded-xl border border-[#123B35]/25 text-[#123B35] text-[11px] font-bold uppercase tracking-wider hover:border-[#123B35] transition-colors cursor-pointer"
                        >
                          Use Booking Form
                        </button>
                        <button
                          type="submit"
                          disabled={pending}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-[11px] font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 disabled:cursor-wait disabled:opacity-70"
                        >
                          <Send className="w-3.5 h-3.5" /> {pending ? 'Preparing preview...' : 'Preview enquiry'}
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            </section>
          </div>

          {/* ---------------- SIDEBAR ---------------- */}
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-36 space-y-5">
              {/* PRICE BREAKDOWN */}
              <div className="bg-[#0B2420] text-white rounded-3xl p-6 shadow-2xl border border-[#C99A4A]/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#DFB25E]">Price Breakdown</span>
                  <Wallet className="w-4 h-4 text-[#DFB25E]" />
                </div>
                <span className="text-[10px] text-gray-400">Indicative per person sharing</span>

                <div className="mt-4 space-y-3">
                  {breakdown.map((line) => (
                    <div key={line.label}>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-gray-300">{line.label}</span>
                        <span className="font-semibold text-white whitespace-nowrap">{formatPrice(line.amountUSD, currency)}</span>
                      </div>
                      <span className="text-[9px] text-gray-500 block">{line.detail}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-white/15 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-gray-300">
                    <span>Indicative subtotal</span>
                    <span className="text-white font-semibold">{formatPrice(breakdownTotal, currency)}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-300">
                    <span>Single supplement (est.)</span>
                    <span className="text-white font-semibold">+ {formatPrice(singleSupplement, currency)}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/15">
                    <span className="text-xs font-bold text-white">From (per person)</span>
                    <span className="font-display text-xl font-bold text-[#DFB25E]">{formatPrice(pkg.priceUSD, currency)}</span>
                  </div>
                </div>

                <div className="mt-4 p-3 rounded-xl bg-[#123B35]/80 border border-[#C99A4A]/25 text-[10px] text-gray-300 flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-[#DFB25E] shrink-0 mt-0.5" />
                  <span>
                    Indicative only. A 30% deposit ({formatPrice(deposit, currency)} pp) would be required to
                    secure this sample itinerary; balance due 45 days before travel.
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between text-[10px] text-gray-400">
                  <span className="flex items-center"><Clock className="w-3 h-3 mr-1 text-[#C99A4A]" />Available: {pkg.availability}</span>
                  <span className="flex items-center"><Star className="w-3 h-3 mr-1 fill-[#DFB25E] text-[#DFB25E]" />{pkg.rating}</span>
                </div>

                <button
                  onClick={() => openBookingModal('tour', pkg.title)}
                  disabled={pkg.availability === 'Sold Out'}
                  className={`mt-4 w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
                    pkg.availability === 'Sold Out'
                      ? 'bg-gray-600 text-gray-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] shadow-lg hover:shadow-xl cursor-pointer'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  {pkg.availability === 'Sold Out' ? 'Currently Sold Out' : 'Book This Package'}
                </button>
                <a
                  href="#support"
                  className="mt-2.5 w-full py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Chat to an Advisor
                </a>
              </div>

              {/* QUICK FACTS */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-3">At a Glance</h4>
                <dl className="space-y-2.5 text-[11px]">
                  {[
                    ['Destination', `${pkg.destination}, ${pkg.country}`],
                    ['Duration', `${pkg.durationDays} days / ${pkg.durationNights} nights`],
                    ['Group size', pkg.groupSize],
                    ['Travel method', pkg.travelMethod],
                    ['Accommodation', pkg.accommodationStyle],
                    ['Category', pkg.accommodationCategory],
                    ['Availability', pkg.availability],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-3 pb-2 border-b border-gray-100 last:border-0 last:pb-0">
                      <dt className="text-gray-500">{k}</dt>
                      <dd className="font-semibold text-[#0B2420] text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href="#support"
                  className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A]"
                >
                  <Download className="w-3.5 h-3.5" /> Request full PDF itinerary
                </a>
              </div>

              {/* BEST MONTHS */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-2">Sample Departure Months</h4>
                <div className="flex flex-wrap gap-1.5">
                  {TRAVEL_MONTHS.map((m) => (
                    <span
                      key={m}
                      className={`px-2 py-1 rounded-md text-[9px] font-semibold ${
                        pkg.months.includes(m) ? 'bg-[#123B35] text-[#DFB25E]' : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {m.slice(0, 3)}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-gray-500 mt-2">Flexible dates may be available outside these sample months.</p>
              </div>

              {/* RELATED */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-3">Similar Journeys</h4>
                <div className="space-y-3">
                  {related.map((r) => (
                    <button key={r.id} onClick={() => onOpenPackage(r.id)} className="group w-full flex items-center gap-3 text-left cursor-pointer">
                      <OptimizedImage src={r.image} alt={r.title} className="w-14 h-12 rounded-lg object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#0B2420] group-hover:text-[#C99A4A] transition-colors block truncate">{r.title}</span>
                        <span className="text-[10px] text-gray-500">{r.durationDays}D · from {formatPrice(r.priceUSD, currency)}</span>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#C99A4A] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* RELATED PACKAGES */}
        <section className="mt-16 pt-12 border-t border-gray-200">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-1">Keep Exploring</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">You May Also Like</h2>
            </div>
            <button onClick={onBack} className="text-[11px] font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] flex items-center gap-2 cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" /> All Packages
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((r) => (
              <button key={r.id} onClick={() => onOpenPackage(r.id)} className="premium-card group relative rounded-2xl overflow-hidden h-56 text-left cursor-pointer transition-all">
                <OptimizedImage src={r.image} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#DFB25E]">{r.category} · {r.durationDays}D/{r.durationNights}N</span>
                  <h3 className="font-display text-base font-bold text-white leading-snug">{r.title}</h3>
                  <span className="text-[10px] text-gray-300">From {formatPrice(r.priceUSD, currency)} · indicative</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mt-14 rounded-3xl overflow-hidden relative">
          <OptimizedImage src={pkg.gallery[1] || pkg.image} alt={pkg.title} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0B2420]/85" />
          <div className="relative z-10 p-8 sm:p-12 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-[10px] font-bold uppercase tracking-wider text-[#DFB25E] mb-3">
              <Info className="w-3 h-3" /> Sample itinerary · indicative pricing
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to Turn This Itinerary Into Reality?
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl mx-auto">
              Share your dates and we will confirm availability, refine the lodges and send a fully itemised quote.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => scrollTo('enquire')}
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

      {/* LIGHTBOX */}
      {lightbox !== null && (
        <div ref={lightboxRef} role="dialog" aria-modal="true" aria-label={`${pkg.title} photo gallery`} tabIndex={-1} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <button onClick={() => setLightbox(null)} aria-label="Close photo gallery" className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </button>
          <button onClick={() => setLightbox((lightbox - 1 + pkg.gallery.length) % pkg.gallery.length)} aria-label="Previous photo" className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full">
            <OptimizedImage src={pkg.gallery[lightbox]} alt={`${pkg.title} photo ${lightbox + 1}`} className="w-full max-h-[78vh] object-contain rounded-xl" />
            <p className="text-center text-[11px] text-gray-300 mt-3">{pkg.title} · {lightbox + 1} of {pkg.gallery.length} · sample imagery</p>
          </div>
          <button onClick={() => setLightbox((lightbox + 1) % pkg.gallery.length)} aria-label="Next photo" className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

const inputCls =
  'w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#C99A4A]';

const QtyBtn = ({ children, onClick, ariaLabel }: { children: React.ReactNode; onClick: () => void; ariaLabel: string }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    className="w-8 h-8 rounded-lg bg-[#123B35] text-[#DFB25E] font-bold hover:bg-[#1A5048] transition-colors cursor-pointer"
  >
    {children}
  </button>
);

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

export default PackageDetailView;
