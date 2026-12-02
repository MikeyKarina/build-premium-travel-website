import { OptimizedImage } from './OptimizedImage';
import React from 'react';
import { X, Calendar, CheckCircle, AlertCircle, Sparkles } from 'lucide-react';
import { TourPackage, Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { useDialog } from '../hooks/useDialog';

interface ItineraryModalProps {
  pkg: TourPackage | null;
  onClose: () => void;
  currency: Currency;
  onBook: (pkg: TourPackage) => void;
}

export const ItineraryModal: React.FC<ItineraryModalProps> = ({
  pkg,
  onClose,
  currency,
  onBook,
}) => {
  const dialogRef = useDialog(Boolean(pkg), onClose);
  if (!pkg) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Itinerary for ${pkg.title}`} tabIndex={-1} className="relative w-full max-w-4xl bg-[#0B2420] text-[#F7F5EF] rounded-3xl shadow-2xl border border-[#C99A4A]/40 overflow-hidden my-6 max-h-[90vh] flex flex-col">
        {/* Header with Background Photo */}
        <div className="relative h-48 sm:h-64 shrink-0 overflow-hidden">
          <OptimizedImage
            src={pkg.image}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-[#0B2420]/60 to-black/30" />

          {/* Close button */}
          <button
            onClick={onClose}
            aria-label="Close itinerary"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Badge & Title */}
          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-3 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-xs font-bold tracking-wide">
                {pkg.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-[#DFB25E] text-xs border border-[#C99A4A]/40">
                {pkg.durationDays} Days / {pkg.durationNights} Nights
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-white leading-tight">
              {pkg.title}
            </h2>
            <p className="text-xs sm:text-sm text-gray-300 mt-1 line-clamp-1">
              {pkg.subtitle}
            </p>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8">
          {/* Quick Specifications Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-[#123B35]/80 border border-[#C99A4A]/30 text-xs">
            <div>
              <span className="text-gray-400 block">Pricing from:</span>
              <span className="font-display text-lg font-bold text-[#DFB25E]">
                {formatPrice(pkg.priceUSD, currency)}
              </span>
              <span className="text-[10px] text-gray-400 block">per person sharing</span>
            </div>
            <div>
              <span className="text-gray-400 block">Group Size:</span>
              <span className="font-semibold text-white">{pkg.groupSize}</span>
            </div>
            <div>
              <span className="text-gray-400 block">Transport:</span>
              <span className="font-semibold text-white">{pkg.transportType}</span>
            </div>
            <div>
              <span className="text-gray-400 block">Departures:</span>
              <span className="font-semibold text-white">{pkg.departureDays}</span>
            </div>
          </div>

          {/* Overview */}
          <div>
            <h3 className="font-display text-lg font-bold text-white mb-2 flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-[#C99A4A]" />
              Expedition Overview
            </h3>
            <p className="text-sm text-gray-300 leading-relaxed">
              {pkg.overview}
            </p>
          </div>

          {/* Day-by-Day Itinerary Timeline */}
          <div>
            <h3 className="font-display text-xl font-bold text-white mb-4 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-[#C99A4A]" />
              Detailed Day-by-Day Itinerary
            </h3>

            <div className="space-y-6 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-[#C99A4A]/30">
              {pkg.itinerary.map((day) => (
                <div key={day.day} className="relative pl-9 space-y-2">
                  <div className="absolute left-1.5 top-0 w-5 h-5 rounded-full bg-[#C99A4A] text-[#0B2420] text-xs font-bold flex items-center justify-center ring-4 ring-[#0B2420]">
                    {day.day}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#DFB25E] uppercase tracking-wider block">
                      Day {day.day}
                    </span>
                    <h4 className="font-display text-base font-bold text-white">
                      {day.title}
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                    {day.description}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-1 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-[#123B35] text-gray-200 border border-white/10">
                      🍽️ <strong>Meals:</strong> {day.meals}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#123B35] text-gray-200 border border-white/10">
                      🏨 <strong>Stay:</strong> {day.accommodation}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#C99A4A]/10 text-[#DFB25E] border border-[#C99A4A]/30">
                      ⭐ <strong>Highlight:</strong> {day.highlight}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Inclusions & Exclusions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10">
            <div className="p-5 rounded-2xl bg-[#123B35]/60 border border-emerald-500/30">
              <h4 className="font-bold text-sm text-[#DFB25E] mb-3 flex items-center">
                <CheckCircle className="w-4 h-4 mr-2 text-emerald-400" />
                What's Included in This Package
              </h4>
              <ul className="space-y-2 text-xs text-gray-300">
                {pkg.inclusions.map((inc, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-[#C99A4A] font-bold">✓</span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-[#123B35]/60 border border-rose-500/20">
              <h4 className="font-bold text-sm text-gray-300 mb-3 flex items-center">
                <AlertCircle className="w-4 h-4 mr-2 text-rose-400" />
                What's Excluded
              </h4>
              <ul className="space-y-2 text-xs text-gray-400">
                {pkg.exclusions.map((exc, i) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-rose-400 font-bold">✕</span>
                    <span>{exc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Fixed Footer Action */}
        <div className="bg-[#123B35] px-6 py-4 border-t border-[#C99A4A]/30 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div>
            <span className="text-xs text-gray-300 block">Total Package Starting Price:</span>
            <span className="font-display text-2xl font-bold text-[#DFB25E]">
              {formatPrice(pkg.priceUSD, currency)}{' '}
              <span className="text-xs text-gray-300 font-sans font-normal">/ person sharing</span>
            </span>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-white/20 hover:bg-white/10 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                onBook(pkg);
              }}
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] hover:from-[#E8BC6E] hover:to-[#DFB25E] text-[#0B2420] text-xs font-bold uppercase tracking-wider shadow-lg transition-all cursor-pointer"
            >
              Book This Safari
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
