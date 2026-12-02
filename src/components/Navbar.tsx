import { OptimizedImage } from './OptimizedImage';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ChevronDown, Globe2, HelpCircle, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { type Currency } from '../types';
import { openSupportWidget } from '../utils/support';
import { routeUrl, type Page } from '../utils/routes';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
}

const primaryLinks: { page: Page; label: string }[] = [
  { page: 'home', label: 'Home' },
  { page: 'destinations', label: 'Destinations' },
  { page: 'packages', label: 'Tour Packages' },
  { page: 'hotels', label: 'Hotels' },
  { page: 'flights', label: 'Flights' },
];

const moreLinks: { page: Page; label: string }[] = [
  { page: 'about', label: 'About Us' },
  { page: 'transfers', label: 'Airport Transfers' },
  { page: 'reviews', label: 'Reviews' },
  { page: 'faqs', label: 'FAQs' },
  { page: 'contact', label: 'Contact Us' },
];

export function Navbar({ currentTab, setCurrentTab, currency, setCurrency, openBookingModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMobileOpen(false); setMoreOpen(false); }, [currentTab]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (moreRef.current && !moreRef.current.contains(event.target as Node)) setMoreOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobileOpen(false); setMoreOpen(false); }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onEscape);
    return () => { document.removeEventListener('pointerdown', onPointerDown); document.removeEventListener('keydown', onEscape); };
  }, []);

  const visit = (event: MouseEvent<HTMLAnchorElement>, page: Page) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setCurrentTab(page);
    setMobileOpen(false);
    setMoreOpen(false);
  };

  const book = () => {
    setMobileOpen(false);
    if (currentTab === 'booking') window.scrollTo({ top: 0, behavior: 'smooth' });
    else openBookingModal();
  };

  const navLink = ({ page, label }: { page: Page; label: string }, compact = false) => (
    <a
      key={page}
      href={routeUrl(page)}
      onClick={(event) => visit(event, page)}
      aria-current={currentTab === page ? 'page' : undefined}
      className={compact
        ? `block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${currentTab === page ? 'bg-[#C99A4A] text-[#0B2420]' : scrolled ? 'text-[#123B35] hover:bg-[#EFECE2]' : 'text-white/85 hover:bg-white/10 hover:text-white'}`
        : `nav-underline relative whitespace-nowrap rounded-full px-3 py-2 text-[12px] font-semibold transition-colors ${currentTab === page ? scrolled ? 'nav-active text-[#A57832]' : 'nav-active text-[#DFB25E]' : scrolled ? 'text-[#123B35] hover:text-[#A57832]' : 'text-white/85 hover:text-[#DFB25E]'}`}
    >{label}</a>
  );

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="border-b border-[#C99A4A]/20 bg-[#0B2420] px-4 py-2 text-[11px] text-white/75">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <span className="text-[#DFB25E]">Travel planning for Kenya, Africa & beyond</span>
          <div className="flex items-center gap-3 sm:gap-5">
            <a href={routeUrl('contact')} onClick={(event) => visit(event, 'contact')} className="hidden items-center gap-1.5 hover:text-white sm:inline-flex"><Phone className="h-3 w-3 text-[#C99A4A]" /> Contact</a>
            <a href={routeUrl('faqs')} onClick={(event) => visit(event, 'faqs')} className="hidden items-center gap-1.5 hover:text-white md:inline-flex"><HelpCircle className="h-3 w-3 text-[#C99A4A]" /> Help centre</a>
            <label className="flex items-center gap-1.5 text-[#DFB25E]"><Globe2 className="h-3.5 w-3.5" /><span className="sr-only">Display currency</span><select value={currency} onChange={(event) => setCurrency(event.target.value as Currency)} aria-label="Display currency" className="rounded-md border border-[#C99A4A]/30 bg-[#123B35] px-1.5 py-0.5 text-[11px] font-semibold text-[#DFB25E] outline-none focus-visible:ring-2 focus-visible:ring-[#C99A4A]"><option>USD</option><option>KES</option><option>EUR</option><option>GBP</option></select></label>
            <button type="button" onClick={() => openSupportWidget('', 'whatsapp')} className="inline-flex items-center gap-1 text-[#72e5a8] hover:text-white cursor-pointer"><MessageCircle className="h-3.5 w-3.5" /><span className="hidden sm:inline">WhatsApp help</span><span className="sm:hidden">Help</span></button>
          </div>
        </div>
      </div>

      <nav aria-label="Main navigation" className={`border-b backdrop-blur-xl transition-[padding,box-shadow,background-color,border-color] duration-300 ${scrolled ? 'border-[#123B35]/10 bg-[#F7F5EF]/95 py-2.5 shadow-[0_10px_30px_rgba(10,39,32,.12)]' : 'border-[#C99A4A]/25 bg-[#123B35]/90 py-3.5'}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <a href={routeUrl('home')} onClick={(event) => visit(event, 'home')} aria-label="Trip to N' Tours, home" className="group flex min-w-0 shrink-0 items-center gap-2.5">
            <OptimizedImage src={`${import.meta.env.BASE_URL}brand-mark.svg`} width="42" height="42" alt="" className="h-10 w-10 shrink-0 rounded-xl transition-transform duration-300 group-hover:rotate-6 sm:h-11 sm:w-11" />
            <span className="min-w-0"><span className={`block whitespace-nowrap font-display text-lg font-semibold tracking-tight transition-colors sm:text-[21px] ${scrolled ? 'text-[#123B35] group-hover:text-[#A57832]' : 'text-white group-hover:text-[#DFB25E]'}`}>Trip to N' Tours</span><span className={`block text-[9px] font-semibold uppercase tracking-[0.16em] ${scrolled ? 'text-[#A57832]' : 'text-[#DFB25E]'}`}>Kenya & global journeys</span></span>
          </a>

          <div className="hidden items-center gap-0.5 xl:flex">
            {primaryLinks.map((link) => navLink(link))}
            <div className="relative" ref={moreRef}>
              <button type="button" aria-label="More pages" aria-haspopup="true" aria-expanded={moreOpen} aria-controls="nav-more-menu" onClick={() => setMoreOpen(!moreOpen)} className={`nav-underline relative flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${moreOpen || moreLinks.some((link) => link.page === currentTab) ? scrolled ? 'nav-active text-[#A57832]' : 'nav-active text-[#DFB25E]' : scrolled ? 'text-[#123B35] hover:text-[#A57832]' : 'text-white/85 hover:text-[#DFB25E]'}`}>More <ChevronDown className={`h-3.5 w-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} /></button>
              {moreOpen && <div id="nav-more-menu" className={`absolute right-0 top-full z-50 mt-3 w-52 rounded-2xl border border-[#C99A4A]/30 p-2 shadow-2xl ${scrolled ? 'bg-[#F7F5EF]' : 'bg-[#0B2420]'}`}>{moreLinks.map((link) => navLink(link, true))}</div>}
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <a href={routeUrl('destinations')} onClick={(event) => visit(event, 'destinations')} className={`btn-depth rounded-full border px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-wide transition-colors hover:border-[#C99A4A] hover:bg-[#C99A4A] hover:text-[#0B2420] xl:px-4 ${scrolled ? 'border-[#123B35] text-[#123B35]' : 'border-[#C99A4A] text-[#DFB25E]'}`}>Explore Destinations</a>
            <button type="button" onClick={book} aria-current={currentTab === 'booking' ? 'page' : undefined} className="btn-depth rounded-full bg-[#C99A4A] px-4 py-2.5 text-[10px] font-bold uppercase tracking-wide text-[#0B2420] transition-all hover:bg-[#DFB25E] cursor-pointer xl:px-5">Book Your Trip</button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 xl:hidden">
            <button type="button" onClick={book} className="btn-depth hidden rounded-full bg-[#C99A4A] px-3.5 py-2 text-[11px] font-bold text-[#0B2420] sm:block">Book trip</button>
            <button type="button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={mobileOpen} aria-controls="mobile-nav-links" className={`rounded-lg p-2 transition-colors cursor-pointer ${scrolled ? 'text-[#123B35] hover:bg-[#123B35]/10' : 'text-white hover:bg-white/10'}`}>{mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}</button>
          </div>
        </div>

        {mobileOpen && <div id="mobile-nav-links" className={`mx-auto mt-3 max-h-[min(70vh,620px)] max-w-7xl overflow-y-auto border-t px-4 pb-5 pt-3 sm:px-6 xl:hidden ${scrolled ? 'border-[#123B35]/10' : 'border-white/10'}`}><div className="grid grid-cols-2 gap-1.5">{[...primaryLinks, ...moreLinks].map((link) => navLink(link, true))}</div><button type="button" onClick={book} className="btn-depth mt-3 w-full rounded-xl bg-[#C99A4A] px-4 py-3 text-xs font-bold text-[#0B2420] cursor-pointer">Plan my trip</button></div>}
      </nav>
    </header>
  );
}