import { OptimizedImage } from './OptimizedImage';
import { useState, type FormEvent } from 'react';
import { ArrowRight, BriefcaseBusiness, Camera, Mail, MapPin, MessageCircle, Phone, Play, Send, Users } from 'lucide-react';
import { companyContact, contactPlaceholders } from '../config/company';
import { openSupportWidget } from '../utils/support';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
  onOpenDestination: (id: string) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
}

const featuredPlaces = [
  { name: 'Maasai Mara', id: 'maasai-mara' },
  { name: 'Amboseli', id: 'amboseli' },
  { name: 'Diani Beach', id: 'diani' },
  { name: 'Samburu', id: 'samburu' },
  { name: 'Zanzibar', id: 'zanzibar' },
  { name: 'Cape Town', id: 'south-africa' },
];

const quickLinks = [
  { label: 'Home', page: 'home' },
  { label: 'About us', page: 'about' },
  { label: 'Destinations', page: 'destinations' },
  { label: 'Tour packages', page: 'packages' },
  { label: 'Hotels', page: 'hotels' },
  { label: 'Flights', page: 'flights' },
  { label: 'Airport transfers', page: 'transfers' },
  { label: 'Customer reviews', page: 'reviews' },
  { label: 'FAQs', page: 'faqs' },
  { label: 'Contact us', page: 'contact' },
];

export function Footer({ setCurrentTab, onOpenDestination, openBookingModal }: FooterProps) {
  const [email, setEmail] = useState('');
  const [preview, setPreview] = useState(false);

  const navigate = (page: string) => {
    setCurrentTab(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const previewNewsletter = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPreview(true);
  };

  return (
    <footer className="footer-premium text-[#F7F5EF]">
      <div className="h-px bg-[#C99A4A]" />
      <div className="mx-auto max-w-7xl px-5 pt-16 pb-8 sm:px-8 lg:px-10">
        <div className="relative grid items-center gap-7 overflow-hidden rounded-[26px] border border-[#C99A4A]/30 bg-[#123B35]/80 px-6 py-8 shadow-[0_18px_48px_rgba(0,0,0,.18)] sm:px-9 lg:grid-cols-[1fr_0.85fr] lg:gap-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full border border-[#C99A4A]/15" />
          <div className="relative">
            <p className="text-[10px] font-bold uppercase tracking-[0.23em] text-[#DFB25E]">The travel letter</p>
            <h2 className="mt-2 font-display text-2xl leading-tight text-white sm:text-3xl">A little inspiration for the road ahead.</h2>
            <p className="mt-2 text-xs leading-6 text-white/65">Newsletter delivery will be connected later. Try a signup preview without sending your address.</p>
          </div>
          <div className="relative">
            {preview ? (
              <p role="status" className="border-l-2 border-[#C99A4A] pl-4 text-xs leading-6 text-[#DFB25E]">Preview only: {email} was not subscribed or stored.</p>
            ) : (
              <form onSubmit={previewNewsletter} className="flex max-w-md gap-2">
                <label htmlFor="footer-email" className="sr-only">Email address for travel notes</label>
                <input id="footer-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" className="min-w-0 flex-1 rounded-xl border border-white/20 bg-[#0B2420]/65 px-4 py-3 text-xs text-white outline-none placeholder:text-white/45 focus:border-[#C99A4A]" />
                <button type="submit" aria-label="Preview newsletter signup" className="btn-depth flex h-11 w-12 shrink-0 items-center justify-center rounded-xl bg-[#C99A4A] text-[#0B2420] transition-colors hover:bg-[#DFB25E] cursor-pointer"><Send className="h-4 w-4" /></button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr_1.25fr] lg:gap-10">
          <div>
            <button type="button" onClick={() => navigate('home')} className="group flex items-center gap-3 text-left cursor-pointer">
              <OptimizedImage src={`${import.meta.env.BASE_URL}brand-mark.svg`} alt="" width="44" height="44" className="h-11 w-11 rounded-xl" />
              <span><span className="block font-display text-2xl font-semibold leading-none group-hover:text-[#DFB25E] transition-colors">Trip to N' Tours</span><span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#DFB25E]">Kenya, Africa & beyond</span></span>
            </button>
            <p className="mt-6 max-w-sm text-xs leading-7 text-white/65">
              Thoughtfully planned safaris, coastal escapes and journeys beyond Kenya. Travel designed around the people who take it.
            </p>
            <div className="mt-7 border-l-2 border-[#C99A4A] pl-4 text-xs leading-6 text-white/70">
              Kenya, Africa, and journeys further afield. Thoughtful travel, made personal.
            </div>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DFB25E]">Explore</h3>
            <ul className="mt-6 space-y-3">
              {quickLinks.map((link) => <li key={link.page}><button type="button" onClick={() => navigate(link.page)} className="text-left text-xs text-white/70 transition-colors hover:text-[#DFB25E] cursor-pointer">{link.label}</button></li>)}
            </ul>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DFB25E]">Popular places</h3>
            <ul className="mt-6 space-y-3">
              {featuredPlaces.map((place) => <li key={place.id}><button type="button" onClick={() => onOpenDestination(place.id)} className="text-left text-xs text-white/70 transition-colors hover:text-[#DFB25E] cursor-pointer">{place.name}</button></li>)}
            </ul>
            <button type="button" onClick={() => navigate('destinations')} className="mt-6 flex items-center gap-2 text-xs font-semibold text-[#DFB25E] hover:text-white cursor-pointer">All destinations <ArrowRight className="h-3.5 w-3.5" /></button>
          </div>

          <div>
            <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#DFB25E]">Get in touch</h3>
            <p className="mt-6 text-[11px] leading-5 text-white/60">Verified contact details will be published here once confirmed.</p>
            <div className="mt-5 space-y-4">
              <p className="flex items-start gap-2.5 text-xs text-white/75"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A4A]" />{companyContact.phone || contactPlaceholders.phone}</p>
              <p className="flex items-start gap-2.5 text-xs text-white/75"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A4A]" />{companyContact.email || contactPlaceholders.email}</p>
              <p className="flex items-start gap-2.5 text-xs text-white/75"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A4A]" />{companyContact.officeAddress || contactPlaceholders.officeAddress}</p>
              <button type="button" onClick={() => openSupportWidget('', 'whatsapp')} className="flex items-center gap-2.5 text-xs text-[#DFB25E] hover:text-white cursor-pointer"><MessageCircle className="h-4 w-4" />{companyContact.whatsappNumber || contactPlaceholders.whatsapp}</button>
            </div>
            <button type="button" onClick={() => openBookingModal('custom', 'Tailor-made journey')} className="btn-depth mt-7 rounded-full border border-[#C99A4A] px-5 py-2.5 text-xs font-semibold text-[#DFB25E] transition-colors hover:bg-[#C99A4A] hover:text-[#0B2420] cursor-pointer">Plan a trip</button>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/15 pt-6 text-[11px] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <span>Copyright {new Date().getFullYear()} Trip to N' Tours. All rights reserved.</span>
          <div className="flex flex-wrap gap-5">
            <button type="button" onClick={() => navigate('faqs')} className="transition-colors hover:text-white cursor-pointer">Help centre</button>
            <button type="button" onClick={() => navigate('about')} className="transition-colors hover:text-white cursor-pointer">Responsible travel</button>
            <button type="button" onClick={() => navigate('contact')} className="transition-colors hover:text-white cursor-pointer">Contact</button>
          </div>
          <div className="flex items-center gap-2 text-white/45" aria-label="Social profiles to be added">
            {[Camera, Users, Play, BriefcaseBusiness].map((Icon, index) => <span key={index} title="Social profile coming soon" className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-all duration-300 hover:-translate-y-1 hover:border-[#C99A4A] hover:bg-[#C99A4A]/10 hover:text-[#DFB25E]"><Icon className="h-4 w-4" aria-hidden="true" /></span>)}
            <span className="sr-only">Social profiles to be added</span>
          </div>
        </div>
      </div>
    </footer>
  );
}