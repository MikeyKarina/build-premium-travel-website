import { ArrowRight, MapPin } from 'lucide-react';
import { ALL_DESTINATIONS } from '../data/destinations';
import { OptimizedImage } from './OptimizedImage';

interface DestinationMarqueeProps {
  onOpenDestination: (id: string) => void;
  onExploreAll: () => void;
}

const rowIds = [
  ['maasai-mara', 'mombasa', 'nakuru', 'diani', 'zanzibar', 'dubai', 'maldives', 'south-africa'],
  ['maldives', 'south-africa', 'zanzibar', 'diani', 'maasai-mara', 'nakuru', 'mombasa', 'dubai'],
];

export function DestinationMarquee({ onOpenDestination, onExploreAll }: DestinationMarqueeProps) {
  const rows = rowIds.map((ids) => ids.map((id) => ALL_DESTINATIONS.find((destination) => destination.id === id)).filter((destination): destination is (typeof ALL_DESTINATIONS)[number] => Boolean(destination)));

  return (
    <section className="relative overflow-hidden bg-[#F7F5EF] py-20 sm:py-24" aria-label="Featured destinations">
      <div className="pointer-events-none absolute inset-0 opacity-50" style={{ backgroundImage: 'radial-gradient(circle at 5% 15%, rgba(201,154,74,.10), transparent 26%), radial-gradient(circle at 95% 80%, rgba(18,59,53,.07), transparent 30%)' }} />
      <div className="relative mx-auto mb-10 flex max-w-7xl flex-wrap items-end justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <div>
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A57832]"><span className="h-px w-10 bg-[#C99A4A]" /> Places worth the journey</p>
          <h2 className="mt-4 font-display text-4xl leading-tight text-[#123B35] sm:text-5xl">The world is <span className="italic text-[#A57832]">waiting.</span></h2>
          <p className="mt-3 max-w-xl text-sm leading-7 text-[#52635c]">From the Mara's open plains to the Indian Ocean and beyond, discover where your next story begins.</p>
        </div>
        <button type="button" onClick={onExploreAll} className="group inline-flex items-center gap-2 border-b border-[#C99A4A] pb-1 text-xs font-bold uppercase tracking-[0.14em] text-[#123B35] transition-colors hover:text-[#A57832] cursor-pointer">All destinations <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></button>
      </div>

      <div className="relative space-y-4 sm:space-y-5">
        {rows.map((destinations, row) => (
          <div key={row} className="marquee-row" role="group" aria-label={`Destination marquee row ${row + 1}`}>
            <div className={`marquee-track ${row === 0 ? 'marquee-track--left' : 'marquee-track--right'}`}>
              {[0, 1].map((cycle) => (
                <div className="marquee-set" key={cycle} aria-hidden={cycle === 1 ? 'true' : undefined}>
                  {destinations.map((destination) => (
                    <button
                      type="button"
                      key={`${destination.id}-${cycle}`}
                      tabIndex={cycle === 1 ? -1 : 0}
                      aria-label={`Explore ${destination.name}, ${destination.country}`}
                      onClick={() => onOpenDestination(destination.id)}
                      className="marquee-card group relative h-[185px] w-[252px] shrink-0 overflow-hidden rounded-[20px] text-left shadow-[0_12px_32px_rgba(8,39,32,.13)] transition-[transform,box-shadow] duration-500 sm:h-[210px] sm:w-[295px]"
                    >
                      <OptimizedImage src={destination.image} alt="" sizes="(max-width: 640px) 252px, 295px" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-[#0B2420]/95 via-[#0B2420]/25 to-transparent" />
                      <span className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 text-white">
                        <span><span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DFB25E]">{destination.region}</span><span className="block font-display text-xl font-semibold leading-tight">{destination.name}</span><span className="mt-1 flex items-center gap-1 text-[11px] text-white/70"><MapPin className="h-3 w-3" />{destination.country}</span></span>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/50 transition-colors group-hover:border-[#C99A4A] group-hover:bg-[#C99A4A] group-hover:text-[#0B2420]"><ArrowRight className="h-4 w-4" /></span>
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="relative mx-auto mt-7 max-w-7xl px-5 text-center text-[11px] text-[#66756d] sm:px-8"><span className="sm:hidden">Swipe to explore. Tap a card for its full guide.</span><span className="hidden sm:inline">Hover to pause. Select a destination to explore its full guide.</span></p>
    </section>
  );
}