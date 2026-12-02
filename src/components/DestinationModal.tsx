import { OptimizedImage } from './OptimizedImage';
import React from 'react';
import { X, Calendar, CloudSun, Compass, ShieldAlert, Sparkles, MapPin } from 'lucide-react';
import { Destination, Currency } from '../types';
import { formatPrice } from '../data/travelData';
import { useDialog } from '../hooks/useDialog';

interface DestinationModalProps {
  dest: Destination | null;
  onClose: () => void;
  currency: Currency;
  onPlanTrip: (dest: Destination) => void;
}

export const DestinationModal: React.FC<DestinationModalProps> = ({
  dest,
  onClose,
  currency,
  onPlanTrip,
}) => {
  const dialogRef = useDialog(Boolean(dest), onClose);
  if (!dest) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Destination guide for ${dest.name}`} tabIndex={-1} className="relative w-full max-w-3xl bg-[#0B2420] text-[#F7F5EF] rounded-3xl shadow-2xl border border-[#C99A4A]/40 overflow-hidden my-6 max-h-[90vh] flex flex-col">
        {/* Cover Image */}
        <div className="relative h-56 sm:h-72 shrink-0">
          <OptimizedImage
            src={dest.image}
            alt={dest.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-[#0B2420]/50 to-black/20" />

          <button
            onClick={onClose}
            aria-label="Close destination guide"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center border border-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <span className="px-3 py-1 rounded-full bg-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider inline-block mb-1.5">
              {dest.region} · {dest.country}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {dest.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#DFB25E] font-medium mt-0.5">
              {dest.tagline}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-xs sm:text-sm">
          {/* Key Quick Facts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#123B35]/70 border border-[#C99A4A]/30">
            <div>
              <span className="text-gray-400 block text-xs flex items-center mb-1">
                <Calendar className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" />
                Best Time to Visit:
              </span>
              <span className="font-semibold text-white text-xs">{dest.bestTimeToVisit}</span>
            </div>

            <div>
              <span className="text-gray-400 block text-xs flex items-center mb-1">
                <CloudSun className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" />
                Climate & Weather:
              </span>
              <span className="font-semibold text-white text-xs">{dest.climate}</span>
            </div>

            <div>
              <span className="text-gray-400 block text-xs flex items-center mb-1">
                <Compass className="w-3.5 h-3.5 mr-1 text-[#C99A4A]" />
                Starting Price:
              </span>
              <span className="font-display text-base font-bold text-[#DFB25E]">
                {formatPrice(dest.startingPriceUSD, currency)}
              </span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="font-display text-base font-bold text-white mb-2 flex items-center">
              <Sparkles className="w-4 h-4 mr-2 text-[#C99A4A]" />
              Destination Profile
            </h4>
            <p className="text-gray-300 leading-relaxed text-xs sm:text-sm">
              {dest.description}
            </p>
          </div>

          {/* Signature Highlights */}
          <div>
            <h4 className="font-display text-base font-bold text-white mb-3 flex items-center">
              <MapPin className="w-4 h-4 mr-2 text-[#C99A4A]" />
              Signature Highlights & Experiences
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {dest.highlights.map((h, i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl bg-[#123B35]/50 border border-white/10 flex items-start space-x-2.5 text-xs text-gray-200"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#DFB25E] shrink-0 mt-1.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Wildlife Encounter Checklist */}
          {dest.wildlife && dest.wildlife.length > 0 && (
            <div>
              <h4 className="font-display text-base font-bold text-white mb-2 flex items-center">
                <ShieldAlert className="w-4 h-4 mr-2 text-[#C99A4A]" />
                Iconic Wildlife to Encounter Here
              </h4>
              <div className="flex flex-wrap gap-2 pt-1">
                {dest.wildlife.map((animal, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 rounded-full bg-[#123B35] text-[#DFB25E] border border-[#C99A4A]/30 text-xs font-medium"
                  >
                    🐾 {animal}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-[#123B35] px-6 py-4 border-t border-[#C99A4A]/30 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-white/20 text-white text-xs hover:bg-white/10 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={() => {
              onClose();
              onPlanTrip(dest);
            }}
            className="px-6 py-2.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg hover:opacity-95 transition-opacity cursor-pointer"
          >
            Plan Trip to {dest.name.split(' ')[0]}
          </button>
        </div>
      </div>
    </div>
  );
};
