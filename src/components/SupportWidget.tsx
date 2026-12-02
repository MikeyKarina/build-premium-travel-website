import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Clipboard,
  Compass,
  HelpCircle,
  MessageCircle,
  PhoneCall,
  Send,
  X,
} from 'lucide-react';
import { companyContact, contactPlaceholders, getWhatsAppUrl } from '../config/company';
import { copyToClipboard, SUPPORT_EVENT, type SupportRequest } from '../utils/support';

interface SupportWidgetProps {
  onNavigate: (page: string) => void;
}

export function SupportWidget({ onNavigate }: SupportWidgetProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'whatsapp' | 'advisor'>('whatsapp');
  const [message, setMessage] = useState('Hello Trip to N\' Tours, I would like help planning a trip.');
  const [destination, setDestination] = useState('');
  const [email, setEmail] = useState('');
  const [draftReady, setDraftReady] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'unavailable'>('idle');
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleOpen = (event: Event) => {
      const detail = (event as CustomEvent<SupportRequest>).detail;
      if (detail?.message) setMessage(detail.message);
      setTab(detail?.tab ?? 'whatsapp');
      setDraftReady(false);
      setOpen(true);
    };
    const handleSupportLink = (event: MouseEvent) => {
      const target = event.target;
      const link = target instanceof Element ? target.closest('a[href="#support"]') : null;
      if (!link) return;
      event.preventDefault();
      const draft = link.getAttribute('data-support-message');
      if (draft) {
        try {
          setMessage(decodeURIComponent(draft));
        } catch {
          setMessage(draft);
        }
      }
      setTab('whatsapp');
      setOpen(true);
    };
    window.addEventListener(SUPPORT_EVENT, handleOpen);
    document.addEventListener('click', handleSupportLink);
    return () => {
      window.removeEventListener(SUPPORT_EVENT, handleOpen);
      document.removeEventListener('click', handleSupportLink);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [open]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const navigate = (page: string) => {
    close();
    onNavigate(page);
  };

  const copy = async (text: string) => {
    const copied = await copyToClipboard(text);
    setCopyState(copied ? 'copied' : 'unavailable');
  };

  const advisorDraft = `Trip to N' Tours travel enquiry\nDestination: ${destination || 'Not sure yet'}\nReply email: ${email}\nMessage: ${message}`;
  const whatsappUrl = getWhatsAppUrl(message);

  const prepareDraft = (event: FormEvent) => {
    event.preventDefault();
    setCopyState('idle');
    setDraftReady(true);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        aria-label={open ? 'Close travel support' : 'Open WhatsApp and travel advisor support'}
        aria-expanded={open}
        aria-controls="travel-support-panel"
        className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-[#1DAD64] text-white shadow-[0_12px_35px_rgba(10,78,55,0.35)] ring-4 ring-white/80 transition-all duration-300 hover:-translate-y-1 hover:bg-[#168a4e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C99A4A] cursor-pointer"
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-7 w-7" strokeWidth={2.1} />}
      </button>

      {open && (
        <div
          id="travel-support-panel"
          role="dialog"
          aria-modal="false"
          aria-label="Travel support"
          className="fixed bottom-24 right-4 sm:bottom-28 sm:right-7 z-[90] w-[calc(100vw-2rem)] max-w-[390px] max-h-[min(78vh,650px)] overflow-y-auto rounded-[24px] border border-[#C99A4A]/30 bg-[#F7F5EF] shadow-[0_24px_80px_rgba(7,34,30,0.28)] animate-fade-up"
        >
          <div className="bg-[#123B35] px-6 py-5 text-white">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C99A4A]/20 text-[#DFB25E]">
                  <Compass className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold">How can we help?</h2>
                  <p className="text-[11px] text-white/70">Trip to N' Tours travel support</p>
                </div>
              </div>
              <button ref={closeRef} type="button" onClick={close} aria-label="Close support panel" className="rounded-full p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="p-5">
            <div className="mb-5 flex border-b border-[#123B35]/15" role="tablist" aria-label="Support channels">
              <button type="button" role="tab" aria-selected={tab === 'whatsapp'} onClick={() => { setTab('whatsapp'); setCopyState('idle'); }} className={`flex-1 pb-3 text-xs font-semibold transition-colors cursor-pointer ${tab === 'whatsapp' ? 'border-b-2 border-[#C99A4A] text-[#123B35]' : 'text-[#123B35]/50 hover:text-[#123B35]'}`}>
                WhatsApp
              </button>
              <button type="button" role="tab" aria-selected={tab === 'advisor'} onClick={() => { setTab('advisor'); setCopyState('idle'); }} className={`flex-1 pb-3 text-xs font-semibold transition-colors cursor-pointer ${tab === 'advisor' ? 'border-b-2 border-[#C99A4A] text-[#123B35]' : 'text-[#123B35]/50 hover:text-[#123B35]'}`}>
                Ask an advisor
              </button>
            </div>

            {tab === 'whatsapp' ? (
              <div className="space-y-4" role="tabpanel">
                <div className="flex gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1DAD64]/10 text-[#198856]"><PhoneCall className="h-4 w-4" /></span>
                  <div>
                    <p className="text-sm font-semibold text-[#123B35]">{companyContact.whatsappNumber || contactPlaceholders.whatsapp}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#53645e]">
                      {whatsappUrl
                        ? 'Edit your message, then continue to WhatsApp.'
                        : 'The number has not been confirmed yet. Prepare a message below or use the travel advisor form.'}
                    </p>
                  </div>
                </div>
                <label htmlFor="support-message" className="block text-[11px] font-semibold uppercase tracking-[0.13em] text-[#123B35]">Your message</label>
                <textarea id="support-message" value={message} onChange={(event) => { setMessage(event.target.value); setCopyState('idle'); }} rows={4} className="w-full resize-none rounded-xl border border-[#123B35]/15 bg-white px-4 py-3 text-sm leading-relaxed text-[#123B35] outline-none transition-colors focus:border-[#C99A4A]" />
                {whatsappUrl ? (
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1DAD64] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#168a4e]">
                    Continue to WhatsApp <ArrowRight className="h-4 w-4" />
                  </a>
                ) : (
                  <button type="button" onClick={() => copy(message)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B35] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#1A5048] cursor-pointer">
                    {copyState === 'copied' ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                    {copyState === 'copied' ? 'Message copied' : 'Copy message draft'}
                  </button>
                )}
                {copyState === 'unavailable' && <p className="text-xs text-[#a15b38]" role="status">Copy is unavailable in this browser. You can select the draft above.</p>}
              </div>
            ) : (
              <div role="tabpanel">
                {draftReady ? (
                  <div className="space-y-3" aria-live="polite">
                    <Check className="h-8 w-8 text-[#1DAD64]" />
                    <h3 className="font-display text-xl text-[#123B35]">Your enquiry draft is ready.</h3>
                    <p className="text-xs leading-relaxed text-[#53645e]">This frontend demo has not sent your message. Copy your draft and use the contact details when they are published.</p>
                    <textarea readOnly aria-label="Prepared enquiry draft" value={advisorDraft} rows={5} className="w-full resize-none rounded-xl border border-[#123B35]/15 bg-white p-3 text-xs text-[#123B35]" />
                    <button type="button" onClick={() => copy(advisorDraft)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B35] px-4 py-3 text-xs font-bold text-white cursor-pointer">
                      {copyState === 'copied' ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                      {copyState === 'copied' ? 'Draft copied' : 'Copy enquiry draft'}
                    </button>
                    {copyState === 'unavailable' && <p className="text-xs text-[#a15b38]" role="status">Copy is unavailable. Select and copy the text above.</p>}
                    <button type="button" onClick={() => setDraftReady(false)} className="text-xs font-semibold text-[#123B35] underline cursor-pointer">Edit draft</button>
                  </div>
                ) : (
                  <form onSubmit={prepareDraft} className="space-y-3">
                    <p className="text-xs leading-relaxed text-[#53645e]">Tell us what you have in mind. Your details stay on this page until the contact service is connected.</p>
                    <div>
                      <label htmlFor="advisor-email" className="mb-1 block text-[11px] font-semibold text-[#123B35]">Your email</label>
                      <input id="advisor-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-[#123B35]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#C99A4A]" />
                    </div>
                    <div>
                      <label htmlFor="advisor-destination" className="mb-1 block text-[11px] font-semibold text-[#123B35]">Where would you like to go?</label>
                      <input id="advisor-destination" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Kenya, Zanzibar, still deciding..." className="w-full rounded-xl border border-[#123B35]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#C99A4A]" />
                    </div>
                    <div>
                      <label htmlFor="advisor-message" className="mb-1 block text-[11px] font-semibold text-[#123B35]">How can we help?</label>
                      <textarea id="advisor-message" required value={message} onChange={(event) => setMessage(event.target.value)} rows={3} className="w-full resize-none rounded-xl border border-[#123B35]/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#C99A4A]" />
                    </div>
                    <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B35] px-4 py-3 text-xs font-bold text-white transition-colors hover:bg-[#1A5048] cursor-pointer"><Send className="h-4 w-4" /> Prepare enquiry</button>
                  </form>
                )}
              </div>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-[#123B35]/10 pt-4 text-xs">
              <button type="button" onClick={() => navigate('faqs')} className="flex items-center gap-1.5 font-semibold text-[#123B35] hover:text-[#A57832] cursor-pointer"><HelpCircle className="h-4 w-4" /> Browse FAQs</button>
              <button type="button" onClick={() => navigate('contact')} className="flex items-center gap-1.5 font-semibold text-[#123B35] hover:text-[#A57832] cursor-pointer">Contact page <ArrowRight className="h-3 w-3" /></button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}