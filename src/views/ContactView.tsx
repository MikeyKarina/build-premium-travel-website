import { OptimizedImage } from '../components/OptimizedImage';
import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Check,
  Clock3,
  Clipboard,
  Compass,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { companyContact, contactPlaceholders } from '../config/company';
import { copyToClipboard, openSupportWidget } from '../utils/support';
import { usePreviewAction } from '../hooks/usePreviewAction';

interface ContactViewProps {
  onNavigate: (page: string) => void;
}

const SUBJECTS = [
  'Plan a trip',
  'Safari or tour package',
  'Hotels and stays',
  'Flights',
  'Airport transfers',
  'Existing booking question',
  'Something else',
];

const DESTINATIONS = [
  'Still deciding',
  'Maasai Mara',
  'Amboseli',
  'Diani Beach',
  'Kenya - other',
  'East Africa',
  'International',
];

const fieldClass =
  'w-full rounded-xl border border-[#123B35]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#123B35] placeholder:text-[#82908a] outline-none transition-colors focus:border-[#C99A4A] focus:ring-2 focus:ring-[#C99A4A]/15';

export function ContactView({ onNavigate }: ContactViewProps) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: SUBJECTS[0],
    destination: DESTINATIONS[0],
    message: '',
  });
  const [prepared, setPrepared] = useState(false);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'unavailable'>('idle');
  const [formError, setFormError] = useState('');
  const { pending, prepare } = usePreviewAction();

  const draft = `Trip to N' Tours enquiry\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone || 'Not provided'}\nSubject: ${form.subject}\nDestination: ${form.destination}\n\n${form.message}`;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.name.trim().length < 2) { setFormError('Enter your full name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setFormError('Enter a valid email address.'); return; }
    if (form.message.trim().length < 12) { setFormError('Please add a message of at least 12 characters.'); return; }
    setFormError('');
    prepare(() => { setPrepared(true); setCopied('idle'); });
  };

  const copyDraft = async () => {
    const success = await copyToClipboard(draft);
    setCopied(success ? 'copied' : 'unavailable');
  };

  return (
    <div className="bg-[#F7F5EF]">
      <section className="relative flex min-h-[430px] items-end overflow-hidden bg-[#0B2420] text-white sm:min-h-[510px]">
        <OptimizedImage priority
          src="https://images.pexels.com/photos/37475788/pexels-photo-37475788.jpeg?auto=compress&cs=tinysrgb&w=2000"
          alt="Hot air balloons over the Maasai Mara at sunrise"
          className="absolute inset-0 h-full w-full object-cover animate-kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/75 to-[#0B2420]/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-28 sm:px-8 lg:px-10">
          <div className="max-w-2xl animate-fade-up">
            <span className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB25E]">
              <span className="gold-rule" /> Your journey starts here
            </span>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.1] sm:text-6xl">
              Let's talk about <span className="italic text-[#DFB25E]">where to next.</span>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
              Questions, ideas, or a trip in mind? Tell us what you are looking for and we will help shape the journey.
            </p>
            <a href="#contact-form" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#C99A4A] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#0B2420] transition-colors hover:bg-[#DFB25E]">
              Prepare an enquiry <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20 lg:px-10 lg:py-28">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A57832]">Contact us</p>
          <h2 className="mt-3 max-w-md font-display text-4xl leading-tight text-[#123B35] sm:text-[43px]">
            A conversation is the first step.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-[#52635c]">
            Whether it is a safari, beach holiday, hotel stay, or flight, share the details you have. We can take it from there.
          </p>
          <p className="mt-4 max-w-md border-l-2 border-[#C99A4A] pl-4 text-xs leading-6 text-[#66756d]">
            Contact details below are placeholders. Verified details will be added before enquiries go live.
          </p>

          <div className="mt-10 divide-y divide-[#123B35]/12 border-y border-[#123B35]/12">
            <ContactRow icon={Phone} label="Phone number" value={companyContact.phone || contactPlaceholders.phone} href={companyContact.phone ? `tel:${companyContact.phone}` : undefined} />
            <ContactRow icon={Mail} label="Email address" value={companyContact.email || contactPlaceholders.email} href={companyContact.email ? `mailto:${companyContact.email}` : undefined} />
            <ContactRow icon={MapPin} label="Office address" value={companyContact.officeAddress || contactPlaceholders.officeAddress} />
            <ContactRow icon={MessageCircle} label="WhatsApp" value={companyContact.whatsappNumber || contactPlaceholders.whatsapp} onClick={() => openSupportWidget('', 'whatsapp')} />
            <ContactRow icon={Clock3} label="Business hours" value={companyContact.businessHours || contactPlaceholders.businessHours} />
          </div>

          <button
            type="button"
            onClick={() => openSupportWidget('I would like help planning a trip.', 'advisor')}
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#123B35] underline decoration-[#C99A4A] underline-offset-8 transition-colors hover:text-[#A57832] cursor-pointer"
          >
            Speak with a travel advisor <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div id="contact-form" className="scroll-mt-36 rounded-[28px] border border-[#123B35]/8 bg-white p-6 shadow-[0_20px_60px_rgba(10,38,30,0.08)] sm:p-9">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A57832]">Travel enquiry</p>
              <h2 className="mt-2 font-display text-3xl text-[#123B35]">Tell us your plans.</h2>
            </div>
            <Compass className="h-7 w-7 shrink-0 text-[#C99A4A]" strokeWidth={1.5} />
          </div>
          <p className="mt-3 text-xs leading-6 text-[#66756d]">
            This is a frontend preview. Preparing an enquiry here does not send it to the company.
          </p>

          {prepared ? (
            <div className="mt-8" role="status" aria-live="polite">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#123B35]/10 text-[#123B35]"><Check className="h-5 w-5" /></div>
              <h3 className="mt-5 font-display text-2xl text-[#123B35]">Your enquiry draft is ready.</h3>
              <p className="mt-2 text-sm leading-6 text-[#52635c]">
                Nothing has been sent. You can copy the details below and use them once a verified contact channel is published.
              </p>
              <textarea readOnly value={draft} aria-label="Prepared contact enquiry" rows={10} className="mt-5 w-full resize-none rounded-xl border border-[#123B35]/15 bg-[#FAF9F6] p-4 text-xs leading-6 text-[#123B35]" />
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={copyDraft} className="inline-flex items-center gap-2 rounded-full bg-[#123B35] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#1A5048] cursor-pointer">
                  {copied === 'copied' ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />}
                  {copied === 'copied' ? 'Draft copied' : 'Copy enquiry draft'}
                </button>
                <button type="button" onClick={() => setPrepared(false)} className="rounded-full border border-[#123B35]/20 px-5 py-3 text-xs font-semibold text-[#123B35] transition-colors hover:bg-[#F7F5EF] cursor-pointer">Edit enquiry</button>
              </div>
              {copied === 'unavailable' && <p className="mt-3 text-xs text-[#a15b38]">Clipboard unavailable here. Select and copy the draft above.</p>}
            </div>
          ) : (
            <form onSubmit={submit} noValidate aria-busy={pending} className="mt-8 space-y-5">
              {formError && <p role="alert" className="rounded-lg bg-[#FFF2ED] px-4 py-3 text-xs font-semibold text-[#A34430]">{formError}</p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="mb-2 block text-xs font-semibold text-[#123B35]">Full name <span className="text-[#A57832]">*</span></label>
                  <input id="contact-name" name="fullName" required minLength={2} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your full name" className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-2 block text-xs font-semibold text-[#123B35]">Email address <span className="text-[#A57832]">*</span></label>
                  <input id="contact-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" className={fieldClass} />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-phone" className="mb-2 block text-xs font-semibold text-[#123B35]">Phone <span className="font-normal text-[#83918a]">(optional)</span></label>
                  <input id="contact-phone" name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Your phone number" className={fieldClass} />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="mb-2 block text-xs font-semibold text-[#123B35]">Subject</label>
                  <select id="contact-subject" name="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className={fieldClass}>
                    {SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="contact-destination" className="mb-2 block text-xs font-semibold text-[#123B35]">Travel destination</label>
                <select id="contact-destination" name="destination" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className={fieldClass}>
                  {DESTINATIONS.map((destination) => <option key={destination}>{destination}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="contact-message" className="mb-2 block text-xs font-semibold text-[#123B35]">Message <span className="text-[#A57832]">*</span></label>
                <textarea id="contact-message" name="message" required minLength={12} rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us about the journey you have in mind, your dates, or any questions..." className={`${fieldClass} resize-y`} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-5 border-t border-[#123B35]/10 pt-5">
                <span className="text-[11px] leading-5 text-[#82908a]">* Required fields. No message is sent from this demo.</span>
                <button type="submit" disabled={pending} className="btn-depth inline-flex items-center gap-2 rounded-full bg-[#123B35] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-all hover:-translate-y-0.5 hover:bg-[#1A5048] cursor-pointer disabled:cursor-wait disabled:opacity-65">
                  <Send className="h-4 w-4" /> {pending ? 'Preparing preview...' : 'Prepare enquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section className="border-y border-[#123B35]/10 bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A57832]">Office location</p>
              <h2 className="mt-2 font-display text-3xl text-[#123B35] sm:text-4xl">Find us, when the details are ready.</h2>
            </div>
            <span className="text-xs text-[#66756d]">{contactPlaceholders.officeAddress}</span>
          </div>
          <div role="img" aria-label="Map placeholder; office location has not been confirmed" className="relative flex h-[310px] items-center justify-center overflow-hidden rounded-[24px] border border-[#123B35]/15 bg-[#E8ECE5] sm:h-[380px]">
            <div className="absolute inset-0 opacity-35" style={{ backgroundImage: 'linear-gradient(to right, #90a89d 1px, transparent 1px), linear-gradient(to bottom, #90a89d 1px, transparent 1px)', backgroundSize: '70px 70px' }} />
            <div className="absolute -left-12 top-24 h-10 w-[130%] -rotate-6 bg-white/65" />
            <div className="absolute bottom-12 -left-12 h-7 w-[130%] rotate-[8deg] bg-white/60" />
            <div className="absolute -top-16 left-[38%] h-[140%] w-8 rotate-[22deg] bg-white/65" />
            <div className="absolute left-[16%] top-10 h-28 w-36 rounded-full bg-[#c6d7bc]/65 blur-xl" />
            <div className="absolute bottom-0 right-[8%] h-40 w-56 rounded-full bg-[#c6d7bc]/70 blur-xl" />
            <div className="relative z-10 mx-4 flex max-w-sm flex-col items-center rounded-2xl border border-[#123B35]/10 bg-white/90 px-7 py-7 text-center shadow-xl backdrop-blur-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#123B35] text-[#DFB25E]"><MapPin className="h-5 w-5" /></span>
              <p className="mt-4 font-display text-xl font-semibold text-[#123B35]">Office map placeholder</p>
              <p className="mt-2 text-xs leading-5 text-[#52635c]">A map will appear here after the company office address is confirmed. This illustration is not a real location.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#123B35] py-16 text-white">
        <div className="absolute right-0 top-0 h-full w-1/2 bg-[url('https://images.pexels.com/photos/18960157/pexels-photo-18960157.jpeg?auto=compress&cs=tinysrgb&w=1100')] bg-cover bg-center opacity-15" />
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-8 px-5 sm:px-8 lg:px-10">
          <div className="max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB25E]">Need a hand?</p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl">Ask a travel advisor.</h2>
            <p className="mt-3 text-sm leading-7 text-white/75">Not sure which destination fits your dates, group, or budget? Tell us what matters to you, and start with an enquiry draft.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => openSupportWidget('I would like help choosing a trip.', 'advisor')} className="inline-flex items-center gap-2 rounded-full bg-[#C99A4A] px-6 py-3 text-xs font-bold text-[#0B2420] transition-colors hover:bg-[#DFB25E] cursor-pointer">Open advisor panel <ArrowRight className="h-4 w-4" /></button>
            <button type="button" onClick={() => onNavigate('faqs')} className="rounded-full border border-white/40 px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-white/10 cursor-pointer">Browse FAQs</button>
          </div>
        </div>
      </section>
    </div>
  );
}

function ContactRow({ icon: Icon, label, value, href, onClick }: {
  icon: typeof Phone;
  label: string;
  value: string;
  href?: string;
  onClick?: () => void;
}) {
  const valueContent = href ? (
    <a href={href} className="text-[#123B35] underline-offset-4 hover:underline">{value}</a>
  ) : onClick ? (
    <button type="button" onClick={onClick} className="text-left text-[#123B35] underline-offset-4 hover:underline cursor-pointer">{value}</button>
  ) : (
    <span className="text-[#123B35]">{value}</span>
  );

  return (
    <div className="flex items-center gap-4 py-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123B35]/8 text-[#123B35]"><Icon className="h-4 w-4" /></span>
      <div>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A57832]">{label}</span>
        <span className="mt-1 block text-sm font-semibold">{valueContent}</span>
      </div>
    </div>
  );
}