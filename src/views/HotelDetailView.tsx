import { OptimizedImage } from '../components/OptimizedImage';
import { FormField as Field } from '../components/FormField';
import React, { useState } from 'react';
import {
  ArrowLeft,
  MapPin,
  Star,
  Check,
  X,
  Info,
  Sparkles,
  Calendar,
  Clock,
  Users,
  Bed,
  Camera,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Send,
  CheckCircle2,
  ShieldCheck,
  Wifi,
  Car,
  AlertCircle,
  ArrowUpRight,
  Phone,
  Wind,
  Utensils,
} from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { getHotelById, getRelatedHotels } from '../data/hotels';
import { useLightboxDialog } from '../hooks/useLightboxDialog';
import { HOTEL_NOTICE, nightsBetween } from '../data/hotelTypes';
import { localTodayISO } from '../utils/bookingWizard';
import { usePreviewAction } from '../hooks/usePreviewAction';

interface HotelDetailViewProps {
  hotelId: string;
  currency: Currency;
  onBack: () => void;
  onOpenHotel: (id: string) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
}

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'rooms', label: 'Room Options' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'location', label: 'Location' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'reviews', label: 'Guest Reviews' },
  { id: 'policies', label: 'Check-in & Cancellation' },
  { id: 'enquire', label: 'Booking Enquiry' },
];

const todayISO = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const AMENITY_ICONS: Record<string, React.ElementType> = {
  pool: Wind,
  spa: Sparkles,
  wifi: Wifi,
  restaurant: Utensils,
  bar: Utensils,
  kids: Users,
  gym: Users,
  parking: Car,
  beach: MapPin,
  butler: Users,
  concierge: Users,
  shuttle: Car,
  game: Camera,
};

export const HotelDetailView: React.FC<HotelDetailViewProps> = ({
  hotelId,
  currency,
  onBack,
  onOpenHotel,
  openBookingModal,
}) => {
  const hotel = getHotelById(hotelId);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const lightboxRef = useLightboxDialog(lightbox !== null, () => setLightbox(null), (direction) =>
    setLightbox((index) => index === null ? null : (index + direction + (hotel?.gallery.length ?? 1)) % (hotel?.gallery.length ?? 1)));
  const [checkIn, setCheckIn] = useState(todayISO(14));
  const [checkOut, setCheckOut] = useState(todayISO(17));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [selectedRoom, setSelectedRoom] = useState<string>('');

  // Enquiry state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState('');
  const [formError, setFormError] = useState('');
  const [agreed, setAgreed] = useState(false);
  const { pending, prepare } = usePreviewAction();

  if (!hotel) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <Bed className="w-14 h-14 text-[#C99A4A] mb-4" />
        <h1 className="font-display text-2xl font-bold text-[#0B2420]">Hotel not found</h1>
        <p className="text-sm text-gray-600 mt-2">Browse our collection of curated stays instead.</p>
        <button onClick={onBack} className="mt-5 px-6 py-3 bg-[#123B35] text-[#DFB25E] rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer">
          All Hotels
        </button>
      </div>
    );
  }

  const nights = nightsBetween(checkIn, checkOut);
  const room = hotel.rooms.find((r) => r.id === selectedRoom);
  const roomNightly = room ? room.indicativePriceUSD : hotel.indicativePriceUSD;
  const validDates = checkIn >= localTodayISO() && checkOut > checkIn;
  const estimatedTotal = validDates ? roomNightly * nights * rooms : 0;
  const related = getRelatedHotels(hotel, 3);

  const scrollTo = (id: string) =>
    document.getElementById(`hsec-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || phone.replace(/\D/g, '').length < 7 || !country.trim()) {
      setFormError('Enter your name, a valid email address, phone number and country.');
      return;
    }
    if (!validDates) { setFormError('Choose a valid check-in date and a later check-out date.'); return; }
    if (room && (room.maxAdults * rooms < adults || room.maxChildren * rooms < children)) {
      setFormError('The selected room type cannot accommodate your party. Choose more rooms or a larger room.');
      return;
    }
    if (!agreed) { setFormError('Please acknowledge that this is a sample enquiry.'); return; }
    setFormError('');
    prepare(() => {
      setReference(`TNT-DEMO-HTL-${Math.floor(100000 + Math.random() * 900000)}`);
      setSubmitted(true);
    });
  };

  const whatsappMsg = encodeURIComponent(
    `Hello Trip to N' Tours!\nI would like to enquire about ${hotel.name}.\nReference: ${reference || 'New enquiry'}\nName: ${name}\nDates: ${checkIn} to ${checkOut} (${nights} nights)\nGuests: ${adults} adults, ${children} children, ${rooms} rooms\nRoom: ${room ? room.name : 'Not selected'}\nCountry: ${country}`
  );

  return (
    <div className="w-full bg-[#F7F5EF]">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[58vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority src={hotel.image} alt={hotel.name} className="w-full h-full object-cover animate-kenburns" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-[#0B2420]/60 to-[#0B2420]/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/80 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-16 pb-10">
          <button
            onClick={onBack}
            className="inline-flex items-center space-x-2 text-[11px] font-semibold text-gray-200 hover:text-[#DFB25E] transition-colors mb-6 bg-black/30 backdrop-blur px-3 py-2 rounded-full border border-white/20 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Hotels</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-[10px] font-extrabold uppercase tracking-wider">
              {hotel.category}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur border border-white/25 text-white text-[10px] font-semibold">
              Sample listing
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
            {hotel.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-gray-200">
            <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{hotel.location.area}, {hotel.country}</span>
            <span className="flex items-center">
              {[...Array(hotel.starRating)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-[#DFB25E] text-[#DFB25E]" />
              ))}
            </span>
            <span className="flex items-center"><Star className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{hotel.guestRating.toFixed(1)} / 5 · {hotel.reviewCount} guest reviews</span>
            <span className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1.5 text-[#DFB25E]" />{hotel.popularFor}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => scrollTo('enquire')}
              className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-xl transition-all cursor-pointer flex items-center gap-2"
            >
              <Send className="w-4 h-4" /> Request Booking
            </button>
            <button
              onClick={() => openBookingModal('hotel', hotel.name)}
              className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur border border-white/40 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              Quick Enquiry
            </button>
            <div className="text-white">
              <span className="block text-[10px] uppercase tracking-wider text-gray-300">Indicative per night</span>
              <span className="font-display text-2xl font-bold text-[#DFB25E]">
                {formatPrice(hotel.indicativePriceUSD, currency)}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SAMPLE NOTICE ================= */}
      <div className="bg-[#C99A4A] text-[#0B2420]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-start gap-2 text-[11px] font-semibold">
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          <span>{HOTEL_NOTICE}</span>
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
            Request Booking
          </button>
        </div>
      </div>

      {/* ================= BODY ================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* ---------------- MAIN ---------------- */}
          <div className="lg:col-span-8 space-y-14">
            {/* OVERVIEW */}
            <section id="hsec-overview" className="scroll-mt-44">
              <Heading icon={Sparkles} kicker="The Property" title="Overview" />
              <p className="text-sm text-gray-700 leading-relaxed mt-4">{hotel.overview}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                {[
                  { icon: Star, label: 'Guest rating', value: `${hotel.guestRating.toFixed(1)} / 5 (${hotel.reviewCount})` },
                  { icon: Calendar, label: 'Check-in', value: `from ${hotel.checkInTime}` },
                  { icon: Clock, label: 'Check-out', value: `by ${hotel.checkOutTime}` },
                  { icon: Bed, label: 'Room types', value: `${hotel.rooms.length} options` },
                ].map((f) => (
                  <div key={f.label} className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                    <f.icon className="w-4 h-4 text-[#C99A4A] mb-2" />
                    <span className="text-[10px] uppercase tracking-wider text-gray-400 block">{f.label}</span>
                    <span className="text-[11px] font-semibold text-[#0B2420] block mt-0.5">{f.value}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ROOMS */}
            <section id="hsec-rooms" className="scroll-mt-44">
              <Heading icon={Bed} kicker="Where You Sleep" title="Room Options" />
              <div className="mt-5 space-y-3">
                {hotel.rooms.map((r) => {
                  const active = selectedRoom === r.id;
                  return (
                    <div
                      key={r.id}
                      className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                        active ? 'border-[#C99A4A] ring-2 ring-[#C99A4A]/30 shadow-md' : 'border-gray-100 shadow-sm'
                      }`}
                    >
                      <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-[#0B2420]">{r.name}</h3>
                            {r.breakfastIncluded && (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[9px] font-bold uppercase tracking-wider border border-emerald-200">
                                Breakfast included
                              </span>
                            )}
                            {r.cancelFree && (
                              <span className="px-2 py-0.5 rounded-md bg-[#F7F5EF] text-[#123B35] text-[9px] font-bold uppercase tracking-wider border border-gray-200">
                                Free cancellation
                              </span>
                            )}
                          </div>
                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500">
                            <span className="flex items-center"><Bed className="w-3 h-3 mr-1 text-[#C99A4A]" />{r.beds}</span>
                            <span className="flex items-center"><Users className="w-3 h-3 mr-1 text-[#C99A4A]" />Up to {r.maxAdults} adults{r.maxChildren > 0 && `, ${r.maxChildren} children`}</span>
                            <span className="flex items-center"><Wind className="w-3 h-3 mr-1 text-[#C99A4A]" />{r.sizeSqm} m²</span>
                            <span className="flex items-center"><MapPin className="w-3 h-3 mr-1 text-[#C99A4A]" />{r.view}</span>
                          </div>
                          <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {r.features.map((f) => (
                              <li key={f} className="flex items-center gap-1.5 text-[11px] text-gray-700">
                                <Check className="w-3 h-3 text-[#C99A4A] shrink-0" />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="sm:w-44 shrink-0 flex flex-col justify-between items-start sm:items-end gap-3">
                          <div className="sm:text-right">
                            <span className="text-[10px] text-gray-400 block">Indicative per night</span>
                            <span className="font-display text-xl font-bold text-[#123B35]">
                              {formatPrice(r.indicativePriceUSD, currency)}
                            </span>
                            <span className="text-[10px] text-gray-500 block">
                              {nights} {nights === 1 ? 'night' : 'nights'} ≈ {formatPrice(r.indicativePriceUSD * nights, currency)}
                            </span>
                          </div>
                          <button
                            onClick={() => setSelectedRoom(active ? '' : r.id)}
                            className={`w-full py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                              active
                                ? 'bg-[#C99A4A] text-[#0B2420]'
                                : 'bg-[#123B35] text-white hover:bg-[#1A5048]'
                            }`}
                          >
                            {active ? 'Selected ✓' : 'Select Room'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* AMENITIES */}
            <section id="hsec-amenities" className="scroll-mt-44">
              <Heading icon={Sparkles} kicker="Facilities" title="Amenities" />
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {hotel.amenities.map((a) => {
                  const Icon = AMENITY_ICONS[a.key] || Check;
                  return (
                    <div key={a.label} className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-gray-100 shadow-sm">
                      <span className="w-8 h-8 rounded-lg bg-[#123B35] text-[#DFB25E] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <span className="text-[11px] font-semibold text-[#0B2420]">{a.label}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* LOCATION */}
            <section id="hsec-location" className="scroll-mt-44">
              <Heading icon={MapPin} kicker="Where It Is" title="Location Information" />
              <div className="mt-5 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-5 sm:p-6 space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">Address</span>
                      <span className="text-xs font-semibold text-[#0B2420]">{hotel.location.address}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-gray-100">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">Area</span>
                      <span className="text-[11px] font-semibold text-[#0B2420]">{hotel.location.area}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">Coordinates</span>
                      <span className="text-[11px] font-semibold text-[#0B2420] font-mono">{hotel.location.coordinates}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-gray-400 block">Airport transfer</span>
                      <span className="text-[11px] font-semibold text-[#0B2420]">{hotel.location.distanceToAirport}</span>
                    </div>
                  </div>
                </div>
                <div className="px-5 sm:px-6 pb-5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C99A4A]">Nearby</span>
                  <ul className="mt-2 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {hotel.location.nearby.map((n) => (
                      <li key={n.name} className="flex items-center justify-between gap-2 text-[11px] bg-[#F7F5EF] rounded-lg px-3 py-2 border border-gray-100">
                        <span className="text-gray-700 truncate">{n.name}</span>
                        <span className="text-[#123B35] font-bold shrink-0">{n.distance}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="h-40 bg-[#123B35] relative overflow-hidden">
                  <div className="absolute inset-0 opacity-25">
                    <OptimizedImage src={hotel.gallery[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                    <MapPin className="w-6 h-6 text-[#DFB25E] mb-1" />
                    <span className="text-[11px] text-white font-semibold">{hotel.location.coordinates}</span>
                    <span className="text-[10px] text-gray-300 mt-0.5">
                      Interactive map integration is available in production
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* GALLERY */}
            <section id="hsec-gallery" className="scroll-mt-44">
              <Heading icon={Camera} kicker="Photography" title="Photo Gallery" />
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mt-5">
                {hotel.gallery.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setLightbox(i)}
                    className={`group relative rounded-2xl overflow-hidden cursor-pointer ${
                      i === 0 ? 'col-span-2 row-span-2 h-56 md:h-72' : 'h-[108px] md:h-[136px]'
                    }`}
                  >
                    <OptimizedImage src={img} alt={`${hotel.name} photo ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors" />
                    <span className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* REVIEWS */}
            <section id="hsec-reviews" className="scroll-mt-44">
              <Heading icon={Star} kicker="Guest Feedback" title="Guest Reviews" />
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                <div className="sm:col-span-1 p-5 rounded-2xl bg-[#0B2420] text-white border border-[#C99A4A]/30 text-center">
                  <span className="font-display text-4xl font-extrabold text-[#DFB25E] block">
                    {hotel.guestRating.toFixed(1)}
                  </span>
                  <div className="flex justify-center text-[#DFB25E] my-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#DFB25E]" />
                    ))}
                  </div>
                  <span className="text-[11px] text-gray-300">{hotel.reviewCount} sample guest reviews</span>
                  <span className="text-[10px] text-gray-500 block mt-1">Sample review content</span>
                </div>
                <div className="sm:col-span-2 p-5 rounded-2xl bg-white border border-gray-100">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#0B2420] mb-3">Rating breakdown</h4>
                  {[
                    { label: 'Cleanliness', pct: Math.min(100, Math.round(hotel.guestRating / 5 * 100)) },
                    { label: 'Location', pct: Math.min(100, Math.round((hotel.guestRating + 0.1) / 5 * 100)) },
                    { label: 'Service', pct: Math.min(100, Math.round((hotel.guestRating + 0.05) / 5 * 100)) },
                    { label: 'Value for money', pct: Math.max(70, Math.round((hotel.guestRating - 0.3) / 5 * 100)) },
                  ].map((r) => (
                    <div key={r.label} className="mb-2.5">
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-gray-600">{r.label}</span>
                        <span className="font-bold text-[#123B35]">{(r.pct / 20).toFixed(1)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                        <div className="h-full rounded-full gold-gradient" style={{ width: `${r.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {hotel.reviews.map((r, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-xs font-bold text-[#0B2420]">{r.author}</h4>
                        <span className="text-[10px] text-gray-500 flex items-center gap-1.5">
                          {r.country} · {r.stayType} · {r.date}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex text-[#C99A4A]">
                          {[...Array(Math.round(r.rating))].map((_, k) => (
                            <Star key={k} className="w-3.5 h-3.5 fill-[#C99A4A]" />
                          ))}
                        </div>
                        <span className="text-[11px] font-bold text-[#123B35]">{r.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <h5 className="font-display text-sm font-bold text-[#0B2420] mt-2.5">“{r.title}”</h5>
                    <p className="text-[11px] text-gray-600 leading-relaxed mt-1.5">{r.comment}</p>
                    <span className="mt-2.5 inline-flex items-center gap-1 text-[10px] text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3 h-3" /> Illustrative sample review
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* POLICIES */}
            <section id="hsec-policies" className="scroll-mt-44">
              <Heading icon={AlertCircle} kicker="Good To Know" title="Check-in, Check-out & Cancellation" />
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-gray-500">Check-in</span>
                    <span className="text-xs font-bold text-[#123B35]">From {hotel.checkInTime}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="text-[11px] text-gray-500">Check-out</span>
                    <span className="text-xs font-bold text-[#123B35]">Until {hotel.checkOutTime}</span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="text-[11px] text-gray-500">Minimum check-in age</span>
                    <span className="text-xs font-bold text-[#123B35]">{hotel.minCheckInAge} years</span>
                  </div>
                  <div className="flex items-start gap-2 pt-2 border-t border-gray-100">
                    <Info className="w-3.5 h-3.5 text-[#C99A4A] shrink-0 mt-0.5" />
                    <span className="text-[11px] text-gray-600">{hotel.breakfastPolicy}</span>
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C99A4A] block mb-1">Cancellation</span>
                    <p className="text-[11px] text-gray-700 leading-relaxed">{hotel.cancellation}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-100">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#C99A4A] block mb-1">Payment policy</span>
                    <p className="text-[11px] text-gray-700 leading-relaxed">{hotel.paymentPolicy}</p>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-4 rounded-2xl bg-[#0B2420] text-white border border-[#C99A4A]/30 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#DFB25E] shrink-0 mt-0.5" />
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  All policies shown are <strong className="text-white">indicative sample content</strong> for
                  demonstration. In a live booking flow, the property’s current terms would be confirmed in
                  writing before any payment is taken. No booking or payment is processed by this demo.
                </p>
              </div>
            </section>

            {/* ENQUIRY FORM */}
            <section id="hsec-enquire" className="scroll-mt-44">
              <Heading icon={Send} kicker="Let’s Reserve It" title="Booking Enquiry Form" />
              <div className="mt-5 bg-white rounded-3xl border border-[#C99A4A]/30 shadow-lg p-5 sm:p-7">
                {submitted ? (
                  <div className="text-center py-8 space-y-4">
                    <CheckCircle2 className="w-14 h-14 text-[#123B35] mx-auto" />
                    <h3 className="font-display text-2xl font-bold text-[#0B2420]">Asante Sana, {name.split(' ')[0]}!</h3>
                    <p className="text-xs text-gray-600 max-w-md mx-auto">
                      This is a local enquiry preview for <strong>{hotel.name}</strong>. Nothing was sent or reserved;
                      an advisor would need to confirm the property's rates and availability.
                    </p>
                    <div className="inline-block text-left text-[11px] bg-[#F7F5EF] border border-[#C99A4A]/30 rounded-xl p-4 space-y-1.5">
                      <p><strong>Reference:</strong> <span className="font-mono text-[#A57832]">{reference}</span></p>
                      <p><strong>Hotel:</strong> {hotel.name}</p>
                      <p><strong>Dates:</strong> {checkIn} → {checkOut} ({nights} nights)</p>
                      <p><strong>Guests:</strong> {adults} adults, {children} children · {rooms} rooms</p>
                      <p><strong>Room:</strong> {room ? room.name : 'To be advised'}</p>
                      <p><strong>Indicative total:</strong> {formatPrice(estimatedTotal, currency)}</p>
                    </div>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a href="#support" data-support-message={whatsappMsg} className="px-5 py-2.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-[11px] font-bold uppercase tracking-wider flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5" /> Open WhatsApp support
                      </a>
                      <button onClick={() => setSubmitted(false)} className="px-5 py-2.5 bg-[#123B35] text-[#DFB25E] rounded-xl text-[11px] font-bold uppercase tracking-wider cursor-pointer">
                        Edit Enquiry
                      </button>
                    </div>
                  </div>
                ) : (
                   <form onSubmit={handleEnquiry} noValidate aria-busy={pending} className="space-y-4">
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-[#F7F5EF] border border-gray-200">
                      <Info className="w-4 h-4 text-[#C99A4A] shrink-0 mt-0.5" />
                      <p className="text-[10px] text-gray-600">
                        Demonstration enquiry form — no data is transmitted and no payment is taken. Room rates
                        remain indicative until confirmed by the property.
                      </p>
                    </div>
                    {formError && <p role="alert" className="text-xs font-semibold text-[#A34430]">{formError}</p>}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Full name *">
                        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amelia Carter" className={inputCls} />
                      </Field>
                      <Field label="Email address *">
                        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputCls} />
                      </Field>
                      <Field label="Phone / WhatsApp *">
                        <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 010 2030" className={inputCls} />
                      </Field>
                      <Field label="Country of residence *">
                        <select required value={country} onChange={(e) => setCountry(e.target.value)} className={inputCls}>
                          {['United States', 'United Kingdom', 'Canada', 'Germany', 'France', 'Netherlands', 'South Africa', 'UAE', 'Kenya', 'Australia', 'Other'].map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </Field>
                      <Field label="Check-in date *">
                        <input type="date" required min={todayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={inputCls} />
                      </Field>
                      <Field label="Check-out date *">
                        <input type="date" required min={checkIn || todayISO()} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={inputCls} />
                      </Field>
                      <Field label="Adults">
                        <select value={adults} onChange={(e) => setAdults(Number(e.target.value))} className={inputCls}>
                          {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'adult' : 'adults'}</option>)}
                        </select>
                      </Field>
                      <Field label="Children">
                        <select value={children} onChange={(e) => setChildren(Number(e.target.value))} className={inputCls}>
                          {[0, 1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'child' : 'children'}</option>)}
                        </select>
                      </Field>
                      <Field label="Rooms">
                        <select value={rooms} onChange={(e) => setRooms(Number(e.target.value))} className={inputCls}>
                          {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'room' : 'rooms'}</option>)}
                        </select>
                      </Field>
                      <Field label="Preferred room type">
                        <select value={selectedRoom} onChange={(e) => setSelectedRoom(e.target.value)} className={inputCls}>
                          <option value="">No preference / advise me</option>
                          {hotel.rooms.map((r) => <option key={r.id} value={r.id}>{r.name} — {formatPrice(r.indicativePriceUSD, currency)}</option>)}
                        </select>
                      </Field>
                    </div>

                    <Field label="Special requests">
                      <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Late arrival, dietary needs, honeymoon arrangement, airport transfer…" className={`${inputCls} resize-none`} />
                    </Field>

                    <div className="p-3 rounded-xl bg-[#F7F5EF] border border-gray-200 text-[11px] text-gray-600 space-y-1">
                      <div className="flex justify-between">
                        <span>Sample stay estimate ({nights} {nights === 1 ? 'night' : 'nights'}, {rooms} {rooms === 1 ? 'room' : 'rooms'})</span>
                        <span className="font-bold text-[#123B35]">{validDates ? formatPrice(estimatedTotal, currency) : 'Choose valid dates'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Rate basis</span>
                        <span className="text-[#A57832] font-semibold">Indicative · not a confirmed quote</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <label className="flex items-start gap-2 text-[10px] text-gray-600 max-w-sm">
                        <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 accent-[#C99A4A]" />
                        <span>I understand this is a sample enquiry and no live availability is claimed.</span>
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        <button type="button" onClick={() => openBookingModal('hotel', hotel.name)} className="px-5 py-2.5 rounded-xl border border-[#123B35]/25 text-[#123B35] text-[11px] font-bold uppercase tracking-wider hover:border-[#123B35] transition-colors cursor-pointer">
                          Use Booking Form
                        </button>
                         <button type="submit" disabled={pending} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-[11px] font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-2 disabled:cursor-wait disabled:opacity-70">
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
              {/* Stay calculator */}
              <div className="bg-[#0B2420] text-white rounded-3xl p-6 shadow-2xl border border-[#C99A4A]/40">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#DFB25E]">Your Sample Stay</span>
                  <Calendar className="w-4 h-4 text-[#DFB25E]" />
                </div>
                <span className="text-[10px] text-gray-400">Indicative estimate · not a booking</span>

                <div className="mt-4 space-y-2.5 text-[11px]">
                  <div className="flex items-center justify-between gap-3 pb-2 border-b border-white/10">
                    <span className="text-gray-400">Check-in</span>
                    <input type="date" aria-label="Check-in date for estimate" min={todayISO()} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="bg-[#123B35] border border-white/15 rounded-lg px-2 py-1 text-white text-[11px] focus:outline-none focus:border-[#C99A4A]" />
                  </div>
                  <div className="flex items-center justify-between gap-3 pb-2 border-b border-white/10">
                    <span className="text-gray-400">Check-out</span>
                    <input type="date" aria-label="Check-out date for estimate" min={checkIn || todayISO()} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="bg-[#123B35] border border-white/15 rounded-lg px-2 py-1 text-white text-[11px] focus:outline-none focus:border-[#C99A4A]" />
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-gray-400">Nights</span>
                    <span className="text-white font-bold">{nights}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-gray-400">Guests</span>
                    <span className="text-white font-bold">{adults}A {children > 0 && `${children}C `}· {rooms}R</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-gray-400">Room</span>
                    <span className="text-white font-bold text-right">{room ? room.name : 'Best available'}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-gray-400">Rate / night</span>
                    <span className="text-white font-bold">{formatPrice(roomNightly, currency)}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/15 flex items-end justify-between">
                  <span className="text-xs font-bold text-white">Indicative total</span>
                  <span className="font-display text-2xl font-bold text-[#DFB25E]">{validDates ? formatPrice(estimatedTotal, currency) : 'Choose valid dates'}</span>
                </div>

                <button
                  onClick={() => scrollTo('enquire')}
                  className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" /> Request Booking
                </button>
                <a href="#support" className="mt-2.5 w-full py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-2">
                  <MessageSquare className="w-3.5 h-3.5" /> WhatsApp an Advisor
                </a>
                <p className="mt-3 text-[9px] text-gray-500 leading-relaxed">
                  No live availability is claimed. A travel director confirms rates and rooms directly with the
                  property before any commitment.
                </p>
              </div>

              {/* Quick facts */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-3">At a Glance</h4>
                <dl className="space-y-2.5 text-[11px]">
                  {[
                    ['Destination', `${hotel.destination}, ${hotel.country}`],
                    ['Category', hotel.category],
                    ['Guest rating', `${hotel.guestRating.toFixed(1)} / 5`],
                    ['Reviews', `${hotel.reviewCount} sample reviews`],
                    ['Check-in', `from ${hotel.checkInTime}`],
                    ['Check-out', `by ${hotel.checkOutTime}`],
                    ['Breakfast', hotel.breakfastIncluded ? 'Included' : 'On request'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-start justify-between gap-3 pb-2 border-b border-gray-100 last:border-0 last:pb-0">
                      <dt className="text-gray-500">{k}</dt>
                      <dd className="font-semibold text-[#0B2420] text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
                <a href="#support" className="mt-4 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A]">
                  <Phone className="w-3.5 h-3.5" /> Contact details to be added
                </a>
              </div>

              {/* Related */}
              <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm">
                <h4 className="text-[11px] font-bold uppercase tracking-widest text-[#C99A4A] mb-3">Similar Hotels</h4>
                <div className="space-y-3">
                  {related.map((r) => (
                    <button key={r.id} onClick={() => onOpenHotel(r.id)} className="group w-full flex items-center gap-3 text-left cursor-pointer">
                      <OptimizedImage src={r.image} alt={r.name} className="w-14 h-12 rounded-lg object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#0B2420] group-hover:text-[#C99A4A] transition-colors block truncate">{r.name}</span>
                        <span className="text-[10px] text-gray-500">{r.destination} · from {formatPrice(r.indicativePriceUSD, currency)}</span>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#C99A4A] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* ================= RELATED ================= */}
        <section className="mt-16 pt-12 border-t border-gray-200">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] block mb-1">Keep Exploring</span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B2420]">Similar Hotels</h2>
            </div>
            <button onClick={onBack} className="text-[11px] font-bold uppercase tracking-wider text-[#123B35] hover:text-[#C99A4A] flex items-center gap-2 cursor-pointer">
              <ArrowLeft className="w-3.5 h-3.5" /> All Hotels
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((r) => (
              <button key={r.id} onClick={() => onOpenHotel(r.id)} className="premium-card group relative rounded-2xl overflow-hidden h-56 text-left cursor-pointer transition-all">
                <OptimizedImage src={r.image} alt={r.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#DFB25E]">{r.category} · {r.destination}</span>
                  <h3 className="font-display text-base font-bold text-white leading-snug">{r.name}</h3>
                  <span className="text-[10px] text-gray-300">From {formatPrice(r.indicativePriceUSD, currency)} / night · indicative</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section className="mt-14 rounded-3xl overflow-hidden relative">
          <OptimizedImage src={hotel.gallery[0]} alt={hotel.name} className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0B2420]/85" />
          <div className="relative z-10 p-8 sm:p-12 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/25 text-[10px] font-bold uppercase tracking-wider text-[#DFB25E] mb-3">
              <Info className="w-3 h-3" /> Sample listing · indicative rates
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Ready to Stay at {hotel.name}?
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-2 max-w-xl mx-auto">
              Share your dates and we will confirm availability and current rates directly with the property.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={() => scrollTo('enquire')} className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-xl transition-all cursor-pointer">
                Send My Enquiry
              </button>
              <button onClick={() => onBack()} className="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer">
                Browse More Hotels
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* LIGHTBOX */}
      {lightbox !== null && (
        <div ref={lightboxRef} role="dialog" aria-modal="true" aria-label={`${hotel.name} photo gallery`} tabIndex={-1} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <button onClick={() => setLightbox(null)} aria-label="Close photo gallery" className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5" />
          </button>
          <button onClick={() => setLightbox((lightbox - 1 + hotel.gallery.length) % hotel.gallery.length)} aria-label="Previous photo" className="absolute left-4 sm:left-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="max-w-4xl w-full">
            <OptimizedImage src={hotel.gallery[lightbox]} alt={`${hotel.name} photo ${lightbox + 1}`} className="w-full max-h-[78vh] object-contain rounded-xl" />
            <p className="text-center text-[11px] text-gray-300 mt-3">{hotel.name} · {lightbox + 1} of {hotel.gallery.length} · sample imagery</p>
          </div>
          <button onClick={() => setLightbox((lightbox + 1) % hotel.gallery.length)} aria-label="Next photo" className="absolute right-4 sm:right-8 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};

const inputCls =
  'w-full bg-[#F7F5EF] border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#C99A4A]';

const Heading = ({ icon: Icon, kicker, title }: { icon: React.ElementType; kicker: string; title: string }) => (
  <div>
    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center mb-1">
      <Icon className="w-3.5 h-3.5 mr-1.5" />
      {kicker}
    </span>
    <h2 className="font-display text-2xl font-bold text-[#0B2420]">{title}</h2>
  </div>
);

export default HotelDetailView;
