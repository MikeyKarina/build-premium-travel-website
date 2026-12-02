import React, { useState, useEffect } from 'react';
import { X, Calendar, Users, CheckCircle, Send, MessageSquare, ShieldCheck, Sparkles, MapPin } from 'lucide-react';
import { Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { PACKAGES } from '../data/packages';
import { HOTELS as SAMPLE_HOTELS } from '../data/hotels';
import { openSupportWidget } from '../utils/support';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom';
  initialTitle?: string;
  initialPriceUSD?: number;
  currency: Currency;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  serviceType: initialServiceType,
  initialTitle = '',
  initialPriceUSD = 1850,
  currency,
}) => {
  const [serviceType, setServiceType] = useState(initialServiceType);
  const [itemTitle, setItemTitle] = useState(initialTitle);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United States');
  const [startDate, setStartDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [budgetTier, setBudgetTier] = useState<'Luxury' | 'Premium Standard' | 'Tailored VIP'>('Luxury');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  useEffect(() => {
    setServiceType(initialServiceType);
    setItemTitle(initialTitle);
    setSubmitted(false);
  }, [initialServiceType, initialTitle, isOpen]);

  if (!isOpen) return null;

  const matchedPackagePrice = PACKAGES.find((p) => p.title === itemTitle || p.title === initialTitle)?.priceUSD;
  const matchedHotelPrice = SAMPLE_HOTELS.find(
    (h) => h.name === itemTitle || h.name === initialTitle
  )?.indicativePriceUSD;
  const estimatedPrice = matchedPackagePrice ?? matchedHotelPrice ?? initialPriceUSD;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const generatedRef = `TNT-${Math.floor(100000 + Math.random() * 900000)}`;
    setBookingRef(generatedRef);
    setSubmitted(true);
  };

  const handleWhatsAppInquiry = () => {
    openSupportWidget(
      `Hello Trip to N' Tours!\nI would like to enquire about:\n- Service: ${serviceType.toUpperCase()}\n- Selected: ${
        itemTitle || 'Custom Safari'
      }\n- Dates: ${startDate || 'Flexible'}\n- Guests: ${adults} Adults, ${children} Children\n- Preferred Tier: ${budgetTier}\n- Name: ${fullName}\n- Country: ${country}\n- Notes: ${specialRequests || 'None'}`,
      'whatsapp'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-[#0B2420] text-[#F7F5EF] rounded-3xl shadow-2xl border border-[#C99A4A]/40 overflow-hidden my-6">
        {/* Header with Safari Gold Bar */}
        <div className="bg-[#123B35] px-6 py-5 border-b border-[#C99A4A]/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-[#C99A4A]/20 flex items-center justify-center text-[#DFB25E] border border-[#C99A4A]/40">
              <Sparkles className="w-5 h-5 text-[#C99A4A]" />
            </div>
            <div>
              <h3 className="font-display text-lg sm:text-xl font-bold text-white">
                Book Your Dream Trip
              </h3>
              <p className="text-xs text-[#DFB25E]">
                Personalised trip planning - frontend preview
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-gray-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-[#123B35] border-2 border-[#C99A4A] mx-auto flex items-center justify-center text-[#DFB25E]">
              <CheckCircle className="w-10 h-10" />
            </div>
            <div>
              <h4 className="font-display text-2xl font-bold text-white mb-2">
                Your enquiry draft is ready
              </h4>
              <p className="text-sm text-gray-300 max-w-md mx-auto">
                This frontend form has not sent your request or reserved anything. Contact details and live enquiry handling will be connected later.
              </p>
            </div>

            <div className="bg-[#123B35]/80 p-4 rounded-2xl border border-[#C99A4A]/30 max-w-md mx-auto text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Local preview reference:</span>
                <span className="text-[#DFB25E] font-mono font-bold">{bookingRef}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Service Requested:</span>
                <span className="text-white font-medium">{itemTitle || serviceType.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Lead Traveler:</span>
                <span className="text-white font-medium">{fullName} ({country})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Travel Date:</span>
                <span className="text-white font-medium">{startDate || 'To be confirmed'}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                onClick={handleWhatsAppInquiry}
                className="px-6 py-3 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 shadow-lg transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Prepare WhatsApp Message</span>
              </button>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-[#123B35] hover:bg-[#1A5048] text-white border border-white/20 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
            {/* Service Type Selector */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider">
                Select Experience Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: 'tour', label: 'Safari Tour' },
                  { id: 'hotel', label: 'Lodge / Hotel' },
                  { id: 'flight', label: 'Flights' },
                  { id: 'transfer', label: 'Transfers' },
                  { id: 'custom', label: 'Bespoke VIP' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setServiceType(s.id as any)}
                    className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all cursor-pointer text-center ${
                      serviceType === s.id
                        ? 'bg-[#C99A4A] text-[#0B2420] shadow-md font-bold'
                        : 'bg-[#123B35] text-gray-300 hover:bg-[#1A5048]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Package / Item Title */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                Experience / Route / Destination
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  placeholder="e.g. 4-Day Maasai Mara Luxury Fly-In Safari"
                  required
                  className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-400 focus:outline-none"
                />
                <MapPin className="w-4 h-4 text-[#C99A4A] absolute right-3.5 top-3" />
              </div>
            </div>

            {/* Personal Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Eleanor Vance"
                  required
                  className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="eleanor@example.com"
                  required
                  className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Phone / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000 or +254 7..."
                  required
                  className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Country of Residence *
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="United States, UK, Germany, Kenya..."
                  required
                  className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Travel Dates & Guests */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" />
                  Target Travel Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                  <Users className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" />
                  Adults (12+ yrs)
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    className="w-8 h-8 rounded-lg bg-[#123B35] border border-white/20 text-white font-bold hover:bg-[#1A5048] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-sm text-[#DFB25E]">{adults}</span>
                  <button
                    type="button"
                    onClick={() => setAdults(adults + 1)}
                    className="w-8 h-8 rounded-lg bg-[#123B35] border border-white/20 text-white font-bold hover:bg-[#1A5048] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1 flex items-center">
                  <Users className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" />
                  Children (0-11 yrs)
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setChildren(Math.max(0, children - 1))}
                    className="w-8 h-8 rounded-lg bg-[#123B35] border border-white/20 text-white font-bold hover:bg-[#1A5048] cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold text-sm text-[#DFB25E]">{children}</span>
                  <button
                    type="button"
                    onClick={() => setChildren(children + 1)}
                    className="w-8 h-8 rounded-lg bg-[#123B35] border border-white/20 text-white font-bold hover:bg-[#1A5048] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Budget Tier */}
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                Accommodation / Experience Tier
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Luxury', 'Premium Standard', 'Tailored VIP'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBudgetTier(tier)}
                    className={`py-2 px-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      budgetTier === tier
                        ? 'bg-[#123B35] border-2 border-[#C99A4A] text-[#DFB25E] font-bold'
                        : 'bg-[#123B35]/50 border border-white/10 text-gray-300 hover:bg-[#123B35]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Special Requests */}
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1">
                Special Requests or Dietary / Accessibility Notes
              </label>
              <textarea
                value={specialRequests}
                onChange={(e) => setSpecialRequests(e.target.value)}
                placeholder="e.g. Vegetarian meals, photography beanbags, sunrise balloon safari, private Land Cruiser guide preference..."
                rows={2}
                className="w-full bg-[#123B35] border border-white/15 focus:border-[#C99A4A] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none resize-none"
              />
            </div>

            {/* Estimated Price Note & Security */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-3.5 rounded-2xl bg-[#123B35]/60 border border-[#C99A4A]/25 text-xs gap-2">
              <div className="flex items-center space-x-2 text-gray-300">
                <ShieldCheck className="w-5 h-5 text-[#DFB25E] shrink-0" />
                <span>Sample price only - no booking or payment is made here</span>
              </div>
              <div className="text-right">
                <span className="text-gray-400 block text-[11px]">Illustrative starting price:</span>
                <span className="font-display text-base font-bold text-[#DFB25E]">
                  {formatPrice(estimatedPrice, currency)} {serviceType === 'hotel' ? '/ room / night' : '/ person'}
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] hover:from-[#E8BC6E] hover:to-[#DFB25E] text-[#0B2420] rounded-xl font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Prepare Enquiry Draft</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                className="py-3 px-5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Prepare WhatsApp Message</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
