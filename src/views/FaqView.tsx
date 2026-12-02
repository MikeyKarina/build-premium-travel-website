import { OptimizedImage } from '../components/OptimizedImage';
import { useState } from 'react';
import { ArrowRight, ChevronDown, HelpCircle, MessageCircle, Search, X } from 'lucide-react';
import { FAQ_CATEGORIES, SUPPORT_FAQS, type SupportFaqCategory } from '../data/supportFaqs';
import { openSupportWidget } from '../utils/support';

interface FaqViewProps {
  onNavigate: (page: string) => void;
}

export function FaqView({ onNavigate }: FaqViewProps) {
  const [category, setCategory] = useState<'All' | SupportFaqCategory>('All');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>('booking-process');

  const filtered = SUPPORT_FAQS.filter((faq) => {
    const matchesCategory = category === 'All' || faq.category === category;
    const query = search.trim().toLowerCase();
    return matchesCategory && (!query || `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(query));
  });

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
  };

  return (
    <div className="bg-[#F7F5EF]">
      <section className="relative flex min-h-[400px] items-end overflow-hidden bg-[#0B2420] text-white sm:min-h-[470px]">
        <OptimizedImage priority src="https://images.pexels.com/photos/29435756/pexels-photo-29435756.jpeg?auto=compress&cs=tinysrgb&w=2000" alt="Giraffes on the Kenyan savannah" className="absolute inset-0 h-full w-full object-cover animate-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/75 to-[#0B2420]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-14 pt-28 sm:px-8 lg:px-10">
          <div className="max-w-2xl animate-fade-up">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB25E]"><span className="gold-rule" /> Travel help centre</p>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.1] sm:text-6xl">Good questions. <span className="italic text-[#DFB25E]">Clear answers.</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">Everything you need to know about planning your trip, from your first enquiry to your flight home.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A57832]">Frequently asked questions</p>
            <h2 className="mt-2 font-display text-4xl text-[#123B35]">Find the answer you need.</h2>
          </div>
          <p className="text-xs text-[#66756d]">{SUPPORT_FAQS.length} helpful answers across {FAQ_CATEGORIES.length} topics</p>
        </div>

        <div className="relative mt-9 max-w-2xl">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A57832]" />
          <input aria-label="Search FAQs" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search bookings, cancellations, visas, flights..." className="w-full rounded-2xl border border-[#123B35]/15 bg-white py-4 pl-12 pr-11 text-sm text-[#123B35] outline-none transition-colors placeholder:text-[#82908a] focus:border-[#C99A4A] focus:ring-2 focus:ring-[#C99A4A]/15" />
          {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear FAQ search" className="absolute right-4 top-1/2 -translate-y-1/2 text-[#66756d] hover:text-[#123B35] cursor-pointer"><X className="h-4 w-4" /></button>}
        </div>

        <div className="mt-10 grid min-w-0 gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
          <aside className="min-w-0">
            <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A57832]">Browse topics</p>
            <nav aria-label="FAQ topics" className="flex w-full min-w-0 max-w-full gap-1.5 overflow-x-auto pb-3 lg:flex-col lg:overflow-visible">
              {(['All', ...FAQ_CATEGORIES] as const).map((item) => {
                const count = item === 'All' ? SUPPORT_FAQS.length : SUPPORT_FAQS.filter((faq) => faq.category === item).length;
                return (
                  <button key={item} type="button" onClick={() => { setCategory(item); setOpenId(null); }} aria-current={category === item ? 'true' : undefined} className={`flex shrink-0 items-center justify-between gap-8 rounded-xl px-4 py-3 text-left text-xs font-semibold transition-colors lg:w-full cursor-pointer ${category === item ? 'bg-[#123B35] text-white' : 'text-[#52635c] hover:bg-white hover:text-[#123B35]'}`}>
                    <span>{item === 'All' ? 'All questions' : item}</span><span className={category === item ? 'text-[#DFB25E]' : 'text-[#9aa69d]'}>{String(count).padStart(2, '0')}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-10 hidden border-t border-[#123B35]/15 pt-8 lg:block">
              <MessageCircle className="h-6 w-6 text-[#A57832]" />
              <h3 className="mt-4 font-display text-xl text-[#123B35]">Still wondering?</h3>
              <p className="mt-2 text-xs leading-6 text-[#66756d]">Prepare a question for a travel advisor. This frontend demo does not send messages.</p>
              <button type="button" onClick={() => openSupportWidget('I have a question about my travel plans.', 'advisor')} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#123B35] underline decoration-[#C99A4A] underline-offset-4 cursor-pointer">Ask an advisor <ArrowRight className="h-3.5 w-3.5" /></button>
            </div>
          </aside>

          <div className="min-w-0">
            {filtered.length ? (
              <div className="divide-y divide-[#123B35]/10 border-y border-[#123B35]/10">
                {filtered.map((faq) => {
                  const isOpen = openId === faq.id;
                  return (
                    <div key={faq.id} className="py-1">
                      <h3>
                        <button id={`faq-question-${faq.id}`} type="button" aria-expanded={isOpen} aria-controls={`faq-answer-${faq.id}`} onClick={() => setOpenId(isOpen ? null : faq.id)} className="group flex w-full items-center justify-between gap-6 py-5 text-left cursor-pointer">
                          <span>
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-[#A57832]">{faq.category}</span>
                            <span className="mt-1.5 block font-display text-lg font-semibold leading-snug text-[#123B35] transition-colors group-hover:text-[#A57832] sm:text-xl">{faq.question}</span>
                          </span>
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${isOpen ? 'rotate-180 border-[#123B35] bg-[#123B35] text-white' : 'border-[#123B35]/25 text-[#123B35] group-hover:border-[#C99A4A]'}`}><ChevronDown className="h-4 w-4" /></span>
                        </button>
                      </h3>
                      <div id={`faq-answer-${faq.id}`} role="region" aria-labelledby={`faq-question-${faq.id}`} hidden={!isOpen} className="max-w-2xl pb-6 pr-10 text-sm leading-7 text-[#52635c]">{faq.answer}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="border-y border-[#123B35]/10 py-16">
                <HelpCircle className="h-8 w-8 text-[#C99A4A]" />
                <h3 className="mt-4 font-display text-2xl text-[#123B35]">No answers found for that search.</h3>
                <p className="mt-2 text-sm text-[#66756d]">Try another phrase or view all questions.</p>
                <button type="button" onClick={clearFilters} className="mt-5 rounded-full bg-[#123B35] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#1A5048] cursor-pointer">Show all questions</button>
              </div>
            )}
            <p className="mt-6 text-xs leading-6 text-[#82908a]">These are general planning answers, not final supplier terms. Confirm documentation, prices, and cancellation conditions before making travel arrangements.</p>
          </div>
        </div>
      </section>

      <section className="bg-[#123B35] py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-7 px-5 sm:px-8 lg:px-10">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB25E]">Travel support</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">Your question is always welcome.</h2>
            <p className="mt-3 text-sm text-white/70">Tell us about your trip and the help you need. Contact channels will be available once verified details are added.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => openSupportWidget('I have a question about my trip.', 'advisor')} className="inline-flex items-center gap-2 rounded-full bg-[#C99A4A] px-6 py-3 text-xs font-semibold text-[#0B2420] transition-colors hover:bg-[#DFB25E] cursor-pointer">Ask a travel advisor <ArrowRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => onNavigate('contact')} className="rounded-full border border-white/40 px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer">Contact page</button>
          </div>
        </div>
      </section>
    </div>
  );
}