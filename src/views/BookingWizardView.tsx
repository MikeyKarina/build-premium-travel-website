import { OptimizedImage } from '../components/OptimizedImage';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  CalendarDays,
  CarFront,
  Check,
  CheckCircle2,
  Clipboard,
  Compass,
  HelpCircle,
  Mail,
  MapPin,
  Minus,
  Plus,
  Search,
  Send,
  Users,
} from 'lucide-react';
import { type Currency } from '../types';
import { ALL_DESTINATIONS, DESTINATION_REGIONS } from '../data/destinations';
import { AIRPORTS } from '../data/flightTypes';
import { FLIGHT_OPTIONS } from '../data/flights';
import { HOTELS } from '../data/hotels';
import { PACKAGE_CATEGORIES } from '../data/packageTypes';
import { PACKAGES } from '../data/packages';
import { TRANSFER_ROUTES, VEHICLES } from '../data/transfers';
import { estimateFare } from '../data/transferTypes';
import { formatPrice } from '../data/travelData';
import { copyToClipboard, openSupportWidget } from '../utils/support';
import { usePreviewAction } from '../hooks/usePreviewAction';
import {
  BOOKING_STEPS,
  createBookingDraft,
  createBookingReference,
  getBookingEstimate,
  getBookingSummaryText,
  getSuggestedAirport,
  getSuggestedRouteId,
  localTodayISO,
  validateBookingStep,
  type BookingDraft,
  type BookingErrors,
  type BookingService,
} from '../utils/bookingWizard';

interface BookingWizardViewProps {
  currency: Currency;
  request: { service: BookingService; title: string };
  onNavigate: (tab: string) => void;
  onStartOver: () => void;
}

const stepIcons = [Compass, CalendarDays, Users, BedDouble, CarFront, Mail, CheckCircle2, Send];
const fieldClass = 'w-full rounded-xl border border-[#123B35]/15 bg-white px-4 py-3 text-sm text-[#123B35] outline-none transition-colors placeholder:text-[#89958e] focus:border-[#C99A4A] focus:ring-2 focus:ring-[#C99A4A]/15';

const hotelDestinations: Record<string, string> = {
  'maasai-mara': 'Maasai Mara',
  amboseli: 'Amboseli',
  diani: 'Diani Beach',
  watamu: 'Watamu',
  nairobi: 'Nairobi',
  naivasha: 'Lake Naivasha',
  zanzibar: 'Zanzibar',
};

function addDaysISO(startDate: string, days: number) {
  const value = new Date(`${startDate}T12:00:00`);
  value.setDate(value.getDate() + days);
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}

export function BookingWizardView({ currency, request, onNavigate, onStartOver }: BookingWizardViewProps) {
  const [draft, setDraft] = useState<BookingDraft>(() => createBookingDraft(request.service, request.title));
  const [step, setStep] = useState(1);
  const [maxReached, setMaxReached] = useState(1);
  const [errors, setErrors] = useState<BookingErrors>({});
  const [browseTab, setBrowseTab] = useState<'destinations' | 'packages'>(draft.packageId ? 'packages' : 'destinations');
  const [region, setRegion] = useState('All');
  const [query, setQuery] = useState('');
  const [packageCategory, setPackageCategory] = useState('All');
  const [showAllHotels, setShowAllHotels] = useState(false);
  const [reference] = useState(createBookingReference);
  const [submitted, setSubmitted] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const { pending, prepare } = usePreviewAction();
  const errorRef = useRef<HTMLDivElement>(null);

  const destination = ALL_DESTINATIONS.find((item) => item.id === draft.destinationId);
  const tour = PACKAGES.find((item) => item.id === draft.packageId);
  const hotel = HOTELS.find((item) => item.id === draft.hotelId);
  const room = hotel?.rooms.find((item) => item.id === draft.roomId);
  const vehicle = VEHICLES.find((item) => item.id === draft.vehicleId);
  const route = TRANSFER_ROUTES.find((item) => item.id === draft.routeId);
  const flight = FLIGHT_OPTIONS.find((item) => item.id === draft.flightId);
  const estimate = getBookingEstimate(draft);

  const destinationOptions = useMemo(() => {
    const search = query.trim().toLowerCase();
    return ALL_DESTINATIONS.filter((item) =>
      (region === 'All' || item.region === region) &&
      (!search || `${item.name} ${item.country} ${item.styles.join(' ')}`.toLowerCase().includes(search)),
    );
  }, [region, query]);

  const packageOptions = useMemo(() => {
    const search = query.trim().toLowerCase();
    return PACKAGES.filter((item) =>
      (packageCategory === 'All' || item.category === packageCategory) &&
      (!search || `${item.title} ${item.destination} ${item.category}`.toLowerCase().includes(search)),
    );
  }, [packageCategory, query]);

  const matchingHotels = HOTELS.filter((item) => item.destination === hotelDestinations[draft.destinationId]);
  const visibleHotels = showAllHotels ? HOTELS : matchingHotels;
  const sampleFlights = FLIGHT_OPTIONS.filter((item) => item.fromCode === draft.flightFrom && item.toCode === draft.flightTo);

  useEffect(() => {
    if (Object.keys(errors).length) errorRef.current?.focus();
  }, [errors]);

  const update = (changes: Partial<BookingDraft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    if (Object.keys(errors).length) setErrors({});
  };

  const goToStep = (target: number) => {
    if (target < 1 || target > maxReached) return;
    for (let index = 1; index < target; index++) {
      const validation = validateBookingStep(index, draft);
      if (Object.keys(validation).length) {
        setStep(index);
        setErrors(validation);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    setStep(target);
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitStep = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step === 8) {
      for (let index = 1; index <= 7; index++) {
        const validation = validateBookingStep(index, draft);
        if (Object.keys(validation).length) {
          setStep(index);
          setErrors(validation);
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
      prepare(() => {
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }
    const validation = validateBookingStep(step, draft);
    if (Object.keys(validation).length) {
      setErrors(validation);
      return;
    }
    setErrors({});
    setStep(step + 1);
    setMaxReached((current) => Math.max(current, step + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectDestination = (id: string) => {
    const to = getSuggestedAirport(id);
    update({ destinationId: id, packageId: '', hotelChoice: 'pending', hotelId: '', roomId: '', groundChoice: 'pending', vehicleId: '', routeId: getSuggestedRouteId(id), flightChoice: 'none', flightId: '', flightTo: to, flightFrom: ['MRE', 'ASV', 'UFO'].includes(to) ? 'WIL' : 'NBO' });
  };

  const selectPackage = (id: string) => {
    const selected = PACKAGES.find((item) => item.id === id);
    if (!selected) return;
    const destinationId = selected.destinationId ?? '';
    const to = getSuggestedAirport(destinationId);
    update({ packageId: id, destinationId, hotelChoice: 'pending', hotelId: '', roomId: '', groundChoice: 'pending', vehicleId: '', routeId: getSuggestedRouteId(destinationId), flightChoice: 'none', flightId: '', flightTo: to, flightFrom: ['MRE', 'ASV', 'UFO'].includes(to) ? 'WIL' : 'NBO' });
  };

  const updateChildren = (count: number) => {
    update({ children: count, childAges: Array.from({ length: count }, (_, index) => draft.childAges[index] ?? '') });
  };

  const copySummary = async () => {
    const success = await copyToClipboard(getBookingSummaryText(draft, reference));
    setCopyStatus(success ? 'copied' : 'error');
  };

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#123B35]">
      <section className="relative overflow-hidden bg-[#0B2420] text-white">
        <OptimizedImage priority src="https://images.pexels.com/photos/37475788/pexels-photo-37475788.jpeg?auto=compress&cs=tinysrgb&w=1800" alt="Balloons over the Maasai Mara at sunrise" className="absolute inset-0 h-full w-full object-cover object-center animate-kenburns" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/80 to-[#0B2420]/45" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#DFB25E]">The Trip to N' Tours booking studio</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">Your journey, <span className="italic text-[#DFB25E]">your way.</span></h1>
          <p className="mt-3 max-w-xl text-sm leading-7 text-white/75">Build a travel enquiry at your own pace. You can revisit any step before creating a demo reference.</p>
        </div>
      </section>

      <div className="border-b border-[#C99A4A]/50 bg-[#EDE2C9] px-5 py-3 text-center text-xs font-medium text-[#40371f]">
        Frontend demo only. All listings and prices are illustrative; no payment is taken, no supplier is contacted, and no booking is confirmed.
      </div>

      {submitted ? (
        <section className="mx-auto max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-24" aria-live="polite">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#123B35] text-[#DFB25E]"><Check className="h-8 w-8" /></div>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-[#A57832]">Enquiry preview complete</p>
          <h2 className="mt-3 font-display text-4xl text-[#123B35] sm:text-5xl">Your trip plan is ready to share.</h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#52635c]">Your booking enquiry has been prepared locally. It was not sent to Trip to N' Tours, no availability was checked, no payment was taken, and nothing has been confirmed.</p>
          <div className="mx-auto mt-9 max-w-lg rounded-2xl border border-[#123B35]/15 bg-white p-7 text-left shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A57832]">Demo reference preview</p>
            <p className="mt-2 font-mono text-2xl font-bold text-[#123B35]">{reference}</p>
            <div className="mt-5 space-y-2 border-t border-[#123B35]/10 pt-5 text-sm text-[#52635c]">
              <p><strong className="text-[#123B35]">Destination:</strong> {destination?.name ?? 'To be advised'}</p>
              <p><strong className="text-[#123B35]">Dates:</strong> {draft.startDate} to {draft.endDate}</p>
              <p><strong className="text-[#123B35]">Travellers:</strong> {estimate.travellerCount}</p>
              <p><strong className="text-[#123B35]">Estimate:</strong> {estimate.total ? formatPrice(estimate.total, currency) : 'To be quoted'} <span className="text-xs">(illustrative)</span></p>
            </div>
          </div>
          <details className="mx-auto mt-4 max-w-lg rounded-xl border border-[#123B35]/10 bg-white p-4 text-left text-xs text-[#123B35]">
            <summary className="font-semibold cursor-pointer">View full enquiry draft</summary>
            <textarea readOnly aria-label="Full booking enquiry draft" value={getBookingSummaryText(draft, reference)} rows={12} className="mt-3 w-full resize-y rounded-lg border border-[#123B35]/10 bg-[#F7F5EF] p-3 font-mono text-[11px] leading-relaxed text-[#52635c]" />
          </details>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={copySummary} className="inline-flex items-center gap-2 rounded-full bg-[#123B35] px-6 py-3 text-xs font-bold text-white transition-colors hover:bg-[#1A5048] cursor-pointer"><Clipboard className="h-4 w-4" />{copyStatus === 'copied' ? 'Details copied' : 'Copy enquiry details'}</button>
            <button type="button" onClick={onStartOver} className="rounded-full border border-[#123B35]/25 px-6 py-3 text-xs font-bold text-[#123B35] transition-colors hover:bg-white cursor-pointer">Start a new enquiry</button>
          </div>
          {copyStatus === 'error' && <p role="status" className="mt-3 text-xs text-[#a15b38]">Copy is unavailable in this browser. You can select the summary above.</p>}
          <button type="button" onClick={() => openSupportWidget(getBookingSummaryText(draft, reference), 'advisor')} className="mt-7 text-xs font-semibold text-[#123B35] underline decoration-[#C99A4A] underline-offset-4 cursor-pointer">Open travel advisor panel</button>
        </section>
      ) : (
        <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div><span className="text-xs font-bold uppercase tracking-[0.2em] text-[#A57832]">Step {String(step).padStart(2, '0')} of 08</span><h2 className="mt-1 font-display text-2xl text-[#123B35] sm:text-3xl">{BOOKING_STEPS[step - 1]}</h2></div>
            <span className="text-xs text-[#66756d]">A considered trip is made one detail at a time.</span>
          </div>
          <div className="mt-6 h-1 overflow-hidden rounded-full bg-[#123B35]/10"><div className="h-full rounded-full bg-[#C99A4A] transition-all duration-500" style={{ width: `${step / BOOKING_STEPS.length * 100}%` }} /></div>
          <nav className="mt-5 overflow-x-auto pb-2" aria-label="Booking steps">
            <ol className="flex min-w-[760px] gap-2 lg:min-w-0">
              {BOOKING_STEPS.map((label, index) => {
                const Icon = stepIcons[index];
                const number = index + 1;
                return <li key={label} className="min-w-0 flex-1"><button type="button" disabled={number > maxReached} onClick={() => goToStep(number)} aria-current={step === number ? 'step' : undefined} className={`flex w-full items-center gap-2 rounded-xl px-2 py-2.5 text-left text-[10px] font-semibold transition-colors ${step === number ? 'bg-[#123B35] text-white' : number < step ? 'bg-white text-[#123B35] hover:bg-[#EDECE5]' : 'text-[#82908a]'} ${number > maxReached ? 'cursor-not-allowed' : 'cursor-pointer'}`}><span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${step === number ? 'bg-[#C99A4A] text-[#0B2420]' : number < step ? 'bg-[#123B35]/10 text-[#123B35]' : 'bg-[#123B35]/5 text-[#82908a]'}`}>{number < step ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}</span><span className="leading-tight">{label}</span></button></li>;
              })}
            </ol>
          </nav>

          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <form onSubmit={submitStep} noValidate aria-busy={pending} className="min-w-0 rounded-[26px] border border-[#123B35]/8 bg-white px-5 py-7 shadow-[0_20px_55px_rgba(10,38,30,0.06)] sm:px-8 sm:py-9">
              {Object.keys(errors).length > 0 && <div ref={errorRef} tabIndex={-1} role="alert" className="mb-7 rounded-xl border border-[#B85C43]/25 bg-[#FFF2ED] p-4 text-sm text-[#883d2b] outline-none"><p className="font-bold">Please check these details:</p><ul className="mt-2 list-inside list-disc space-y-1 text-xs">{Object.entries(errors).map(([key, message]) => <li key={key}>{message}</li>)}</ul></div>}

              {step === 1 && <>
                <StepHeading eyebrow="01 / The beginning" title="Where shall we take you?" description="Explore our sample destinations or start with a curated package. Pick one to shape the rest of your enquiry." />
                <div className="mt-7 flex w-fit gap-1 rounded-full bg-[#F7F5EF] p-1" role="tablist" aria-label="Browse trip choices">
                  {(['destinations', 'packages'] as const).map((tab) => <button key={tab} type="button" role="tab" aria-selected={browseTab === tab} onClick={() => { setBrowseTab(tab); setQuery(''); }} className={`rounded-full px-5 py-2.5 text-xs font-bold transition-all cursor-pointer ${browseTab === tab ? 'bg-[#123B35] text-white shadow-sm' : 'text-[#52635c] hover:text-[#123B35]'}`}>{tab === 'destinations' ? 'Destinations' : 'Tour packages'}</button>)}
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <label className="relative min-w-[210px] flex-1"><span className="sr-only">Search {browseTab}</span><Search className="absolute left-3 top-3.5 h-4 w-4 text-[#A57832]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${browseTab}...`} className={`${fieldClass} pl-10`} /></label>
                  {browseTab === 'destinations' ? <select aria-label="Filter destination region" value={region} onChange={(event) => setRegion(event.target.value)} className={`${fieldClass} w-auto min-w-[140px]`}><option value="All">All regions</option>{DESTINATION_REGIONS.map((item) => <option key={item}>{item}</option>)}</select> : <select aria-label="Filter package category" value={packageCategory} onChange={(event) => setPackageCategory(event.target.value)} className={`${fieldClass} w-auto min-w-[150px]`}><option value="All">All styles</option>{PACKAGE_CATEGORIES.map((item) => <option key={item.key}>{item.key}</option>)}</select>}
                </div>
                {browseTab === 'destinations' ? <div className="mt-5 grid max-h-[480px] grid-cols-1 gap-3 overflow-y-auto pr-1 sm:grid-cols-2" role="tabpanel">
                  {destinationOptions.map((item) => <button key={item.id} type="button" aria-pressed={draft.destinationId === item.id && !draft.packageId} onClick={() => selectDestination(item.id)} className={`flex items-center gap-3 rounded-2xl border p-2 text-left transition-all cursor-pointer ${draft.destinationId === item.id && !draft.packageId ? 'border-[#C99A4A] bg-[#FCF9F2] ring-2 ring-[#C99A4A]/20' : 'border-[#123B35]/10 hover:border-[#C99A4A]/65'}`}><OptimizedImage src={item.image} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover" /><span className="min-w-0 flex-1"><span className="block font-display text-base font-semibold text-[#123B35]">{item.name}</span><span className="mt-1 block text-[11px] text-[#66756d]">{item.country} / {item.region}</span><span className="mt-2 block text-[10px] font-semibold text-[#A57832]">{item.styles.slice(0, 2).join(' / ')}</span></span>{draft.destinationId === item.id && !draft.packageId && <Check className="h-4 w-4 shrink-0 text-[#A57832]" />}</button>)}
                  {!destinationOptions.length && <p className="col-span-full py-12 text-center text-sm text-[#66756d]">No destinations match that search. Try a different term.</p>}
                </div> : <div className="mt-5 max-h-[480px] space-y-3 overflow-y-auto pr-1" role="tabpanel">
                  {packageOptions.map((item) => <button key={item.id} type="button" aria-pressed={draft.packageId === item.id} onClick={() => selectPackage(item.id)} className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all cursor-pointer ${draft.packageId === item.id ? 'border-[#C99A4A] bg-[#FCF9F2] ring-2 ring-[#C99A4A]/20' : 'border-[#123B35]/10 hover:border-[#C99A4A]/65'}`}><OptimizedImage src={item.image} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover" /><span className="min-w-0 flex-1"><span className="block font-display text-base font-semibold text-[#123B35]">{item.title}</span><span className="mt-1 block text-[11px] text-[#66756d]">{item.destination} / {item.durationDays} days / {item.category}</span><span className="mt-2 block text-[11px] font-semibold text-[#A57832]">From {formatPrice(item.priceUSD, currency)} per person, indicative</span></span>{draft.packageId === item.id && <Check className="h-4 w-4 shrink-0 text-[#A57832]" />}</button>)}
                  {!packageOptions.length && <p className="py-12 text-center text-sm text-[#66756d]">No packages match that search. Try another style.</p>}
                </div>}
                {draft.destinationId && <p className="mt-5 text-xs text-[#52635c]">Selected: <strong className="text-[#123B35]">{tour ? tour.title : destination?.name}</strong>. You can change this before submitting.</p>}
              </>}

              {step === 2 && <>
                <StepHeading eyebrow="02 / Dates" title="When would you like to go?" description="Choose the dates you have in mind. These are preferences, not a check of live availability." />
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="Departure date" htmlFor="trip-start" error={errors.startDate}><input id="trip-start" type="date" required min={localTodayISO()} value={draft.startDate} onChange={(event) => update({ startDate: event.target.value, endDate: draft.endDate && draft.endDate <= event.target.value ? '' : draft.endDate })} aria-invalid={!!errors.startDate} className={fieldClass} /></Field>
                  <Field label="Return date" htmlFor="trip-end" error={errors.endDate}><input id="trip-end" type="date" required min={draft.startDate ? addDaysISO(draft.startDate, 1) : localTodayISO()} value={draft.endDate} onChange={(event) => update({ endDate: event.target.value })} aria-invalid={!!errors.endDate} className={fieldClass} /></Field>
                </div>
                {tour && <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-l-2 border-[#C99A4A] bg-[#F7F5EF] px-4 py-3 text-xs text-[#52635c]"><span>Suggested length for <strong className="text-[#123B35]">{tour.title}</strong>: {tour.durationNights} nights.</span>{draft.startDate && <button type="button" onClick={() => update({ endDate: addDaysISO(draft.startDate, tour.durationNights) })} className="font-bold text-[#A57832] underline underline-offset-4 cursor-pointer">Use package length</button>}</div>}
                {estimate.tripNights > 0 && <p className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#123B35]"><CalendarDays className="h-4 w-4 text-[#A57832]" /> {estimate.tripNights} {estimate.tripNights === 1 ? 'night' : 'nights'} in your draft itinerary</p>}
                <p className="mt-5 text-xs leading-6 text-[#66756d]">Flight schedules, lodge availability, and seasonal pricing will be confirmed only when live services are connected.</p>
              </>}

              {step === 3 && <>
                <StepHeading eyebrow="03 / Travellers" title="Who is coming along?" description="Traveller and luggage counts help us suggest suitable rooms and vehicles." />
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <Counter label="Adults" detail="Ages 18 and over" value={draft.adults} min={1} max={12} onChange={(value) => update({ adults: value })} />
                  <Counter label="Children" detail="Under 18" value={draft.children} min={0} max={10} onChange={updateChildren} />
                  <Counter label="Luggage" detail="Approximate number of bags" value={draft.luggage} min={0} max={24} onChange={(value) => update({ luggage: value })} />
                </div>
                {draft.children > 0 && <div className="mt-7"><p className="text-xs font-semibold text-[#123B35]">Children's ages <span className="text-[#A57832]">(required)</span></p><p className="mt-1 text-xs text-[#66756d]">Ages help us check room occupancy and suitable experiences.</p><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{draft.childAges.map((age, index) => <Field key={index} label={`Child ${index + 1} age`} htmlFor={`child-age-${index}`}><input id={`child-age-${index}`} type="number" min="0" max="17" required value={age} onChange={(event) => update({ childAges: draft.childAges.map((current, i) => i === index ? event.target.value : current) })} className={fieldClass} /></Field>)}</div>{errors.childAges && <p className="mt-2 text-xs text-[#A34430]">{errors.childAges}</p>}</div>}
                <div className="mt-8 flex items-start gap-3 rounded-xl bg-[#F7F5EF] p-4 text-xs leading-6 text-[#52635c]"><Users className="mt-1 h-4 w-4 shrink-0 text-[#A57832]" /> Your draft is for {estimate.travellerCount} {estimate.travellerCount === 1 ? 'traveller' : 'travellers'}. Exact child rates and room allocation would be confirmed in a final quote.</div>
              </>}

              {step === 4 && <>
                <StepHeading eyebrow="04 / Accommodation" title="Find a place to call yours." description="Choose a sample stay or let an advisor recommend one. No rooms are held by this demo." />
                <button type="button" aria-pressed={draft.hotelChoice === 'advisor'} onClick={() => update({ hotelChoice: 'advisor', hotelId: '', roomId: '' })} className={`mt-7 flex w-full items-center justify-between rounded-2xl border px-5 py-4 text-left transition-all cursor-pointer ${draft.hotelChoice === 'advisor' ? 'border-[#C99A4A] bg-[#FCF9F2] ring-2 ring-[#C99A4A]/15' : 'border-[#123B35]/15 hover:border-[#C99A4A]'}`}><span><span className="block text-sm font-bold text-[#123B35]">Let my advisor recommend a stay</span><span className="mt-1 block text-xs text-[#66756d]">Share your style in the notes; the lodging quote will be confirmed later.</span></span>{draft.hotelChoice === 'advisor' ? <Check className="h-5 w-5 text-[#A57832]" /> : <ArrowRight className="h-4 w-4 text-[#A57832]" />}</button>
                <div className="mt-7 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A57832]">Sample hotel collection</p><p className="mt-1 text-xs text-[#66756d]">{matchingHotels.length ? `Stays in ${hotelDestinations[draft.destinationId]}` : 'No sample stays for this destination yet. Ask an advisor for a local recommendation.'}</p></div><button type="button" onClick={() => setShowAllHotels((current) => !current)} className="text-xs font-semibold text-[#123B35] underline decoration-[#C99A4A] underline-offset-4 cursor-pointer">{showAllHotels ? 'Show local stays' : 'Browse all sample stays'}</button></div>
                {!visibleHotels.length && <p role="status" className="mt-4 rounded-xl bg-[#F7F5EF] p-4 text-xs text-[#52635c]">No sample properties are listed here yet. Choose an advisor recommendation above, or browse all sample stays.</p>}
                <div className="mt-4 max-h-[410px] space-y-3 overflow-y-auto pr-1">{visibleHotels.map((item) => <button key={item.id} type="button" aria-pressed={draft.hotelChoice === 'hotel' && draft.hotelId === item.id} onClick={() => update({ hotelChoice: 'hotel', hotelId: item.id, roomId: item.rooms[0]?.id ?? '', roomCount: 1 })} className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-all cursor-pointer ${draft.hotelChoice === 'hotel' && draft.hotelId === item.id ? 'border-[#C99A4A] bg-[#FCF9F2] ring-2 ring-[#C99A4A]/15' : 'border-[#123B35]/10 hover:border-[#C99A4A]/65'}`}><OptimizedImage src={item.image} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover" /><span className="min-w-0 flex-1"><span className="block font-display text-base font-semibold text-[#123B35]">{item.name}</span><span className="mt-1 block text-[11px] text-[#66756d]">{item.destination} / {item.category}</span><span className="mt-1.5 block text-[11px] font-semibold text-[#A57832]">From {formatPrice(item.indicativePriceUSD, currency)} / night, indicative</span></span>{draft.hotelId === item.id && draft.hotelChoice === 'hotel' && <Check className="h-4 w-4 shrink-0 text-[#A57832]" />}</button>)}</div>
                {draft.hotelChoice === 'hotel' && hotel && <div className="mt-6 rounded-2xl border border-[#C99A4A]/35 bg-[#FCF9F2] p-5"><h3 className="font-display text-lg font-semibold text-[#123B35]">Room details at {hotel.name}</h3>{hotelDestinations[draft.destinationId] !== hotel.destination && <p className="mt-2 text-xs text-[#A34430]">This hotel is in {hotel.destination}, outside your selected destination. An advisor would need to confirm how it fits your itinerary.</p>}<div className="mt-4 grid gap-4 sm:grid-cols-[1fr_150px]"><Field label="Room type" htmlFor="booking-room" error={errors.roomId}><select id="booking-room" value={draft.roomId} onChange={(event) => update({ roomId: event.target.value })} className={fieldClass}>{hotel.rooms.map((item) => <option key={item.id} value={item.id}>{item.name} - {formatPrice(item.indicativePriceUSD, currency)}/night</option>)}</select></Field><Counter label="Rooms" detail="For your party" value={draft.roomCount} min={1} max={12} onChange={(value) => update({ roomCount: value })} /></div>{room && <p className="mt-4 text-xs leading-6 text-[#52635c]">{room.beds} / up to {room.maxAdults} adults and {room.maxChildren} children per room. {tour ? 'Your chosen hotel is a preference; the sample package price already includes accommodation, so this rate is not added twice.' : 'Nightly rate is included in the indicative stay estimate.'}</p>}{errors.roomCount && <p className="mt-2 text-xs text-[#A34430]">{errors.roomCount}</p>}</div>}
                {errors.hotelChoice && <p className="mt-3 text-xs text-[#A34430]">{errors.hotelChoice}</p>}
              </>}

              {step === 5 && <>
                <StepHeading eyebrow="05 / Getting there" title="How would you like to travel?" description="Choose a ground transfer. You can also add a sample flight or ask an advisor to arrange one." />
                <h3 className="mt-8 text-sm font-bold text-[#123B35]">Ground transport <span className="text-[#A57832]">*</span></h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">{[
                  { value: 'advisor' as const, title: 'Let an advisor arrange it', detail: 'Recommend a suitable route and vehicle.' },
                  { value: 'self' as const, title: 'I will arrange my own', detail: 'No ground transfer added to this draft.' },
                  { value: 'vehicle' as const, title: 'Choose a sample vehicle', detail: 'Pick a route, then choose your vehicle.' },
                ].map((choice) => <button key={choice.value} type="button" aria-pressed={draft.groundChoice === choice.value} onClick={() => update({ groundChoice: choice.value, vehicleId: choice.value === 'vehicle' ? draft.vehicleId : '' })} className={`flex items-start justify-between rounded-xl border p-4 text-left transition-all cursor-pointer ${draft.groundChoice === choice.value ? 'border-[#C99A4A] bg-[#FCF9F2] ring-2 ring-[#C99A4A]/15' : 'border-[#123B35]/12 hover:border-[#C99A4A]'}`}><span><span className="block text-sm font-semibold text-[#123B35]">{choice.title}</span><span className="mt-1 block text-xs leading-5 text-[#66756d]">{choice.detail}</span></span>{draft.groundChoice === choice.value && <Check className="h-4 w-4 shrink-0 text-[#A57832]" />}</button>)}</div>
                {draft.groundChoice === 'vehicle' && <div className="mt-5 rounded-2xl border border-[#C99A4A]/35 bg-[#FCF9F2] p-5"><Field label="Sample transfer route" htmlFor="booking-route" error={errors.routeId}><select id="booking-route" value={draft.routeId} onChange={(event) => update({ routeId: event.target.value })} className={fieldClass}>{TRANSFER_ROUTES.map((item) => <option key={item.id} value={item.id}>{item.pickup} to {item.dropoff}</option>)}</select></Field><p className="mt-3 text-xs text-[#66756d]">Vehicles without enough seats or bag space for your group cannot be selected.</p><div className="mt-4 grid max-h-[350px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">{VEHICLES.map((item) => { const fits = item.passengers >= estimate.travellerCount && item.luggage >= draft.luggage; return <button key={item.id} type="button" disabled={!fits} aria-pressed={draft.vehicleId === item.id} onClick={() => update({ vehicleId: item.id })} className={`overflow-hidden rounded-xl border text-left transition-all ${!fits ? 'cursor-not-allowed opacity-45' : 'cursor-pointer hover:border-[#C99A4A]'} ${draft.vehicleId === item.id ? 'border-[#C99A4A] ring-2 ring-[#C99A4A]/20' : 'border-[#123B35]/12'}`}><OptimizedImage src={item.image} alt="" loading="lazy" className="h-24 w-full object-cover" /><span className="block bg-white p-3"><span className="block text-xs font-bold text-[#123B35]">{item.name}</span><span className="mt-1 block text-[11px] text-[#66756d]">{item.passengers} seats / {item.luggage} bags / {item.category}</span><span className="mt-1.5 block text-[11px] font-semibold text-[#A57832]">From {formatPrice(estimateFare(item.basePriceUSD, route?.factor ?? 1), currency)} / vehicle</span></span></button>; })}</div>{errors.vehicleId && <p className="mt-3 text-xs text-[#A34430]">{errors.vehicleId}</p>}</div>}
                {errors.groundChoice && <p className="mt-3 text-xs text-[#A34430]">{errors.groundChoice}</p>}
                <h3 className="mt-9 text-sm font-bold text-[#123B35]">Additional flight <span className="text-xs font-normal text-[#66756d]">(optional)</span></h3>
                <div className="mt-3 flex flex-wrap gap-2">{[
                  { value: 'none' as const, label: 'No extra flight' },
                  { value: 'advisor' as const, label: 'Ask an advisor' },
                  { value: 'flight' as const, label: 'Choose sample flight' },
                ].map((choice) => <button key={choice.value} type="button" aria-pressed={draft.flightChoice === choice.value} onClick={() => update({ flightChoice: choice.value, flightId: choice.value === 'flight' ? draft.flightId : '' })} className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-all cursor-pointer ${draft.flightChoice === choice.value ? 'border-[#123B35] bg-[#123B35] text-white' : 'border-[#123B35]/15 text-[#123B35] hover:border-[#C99A4A]'}`}>{choice.label}</button>)}</div>
                {draft.flightChoice === 'flight' && <div className="mt-5 rounded-2xl border border-[#C99A4A]/35 bg-[#FCF9F2] p-5"><div className="grid gap-3 sm:grid-cols-2"><Field label="From" htmlFor="flight-from"><select id="flight-from" value={draft.flightFrom} onChange={(event) => update({ flightFrom: event.target.value, flightId: '' })} className={fieldClass}>{AIRPORTS.map((item) => <option key={item.code} value={item.code}>{item.city} ({item.code})</option>)}</select></Field><Field label="To" htmlFor="flight-to"><select id="flight-to" value={draft.flightTo} onChange={(event) => update({ flightTo: event.target.value, flightId: '' })} className={fieldClass}>{AIRPORTS.map((item) => <option key={item.code} value={item.code}>{item.city} ({item.code})</option>)}</select></Field></div><p className="mt-3 text-xs text-[#66756d]">Illustrative one-way fares and schedules only; no live seats are shown.</p><div className="mt-3 max-h-[290px] space-y-2 overflow-y-auto">{sampleFlights.map((item) => <button key={item.id} type="button" aria-pressed={draft.flightId === item.id} onClick={() => update({ flightId: item.id })} className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-white p-3 text-left transition-colors cursor-pointer ${draft.flightId === item.id ? 'border-[#C99A4A] ring-2 ring-[#C99A4A]/15' : 'border-[#123B35]/12 hover:border-[#C99A4A]'}`}><span><span className="block text-xs font-semibold text-[#123B35]">{item.airline} / {item.flightNumber}</span><span className="mt-1 block text-[11px] text-[#66756d]">{item.fromCode} {item.departureTime} to {item.toCode} {item.arrivalTime} / {item.duration}</span></span><span className="shrink-0 text-xs font-bold text-[#A57832]">{formatPrice(item.fareEconomyUSD, currency)} pp</span></button>)}{!sampleFlights.length && <p className="rounded-xl bg-white p-4 text-xs text-[#66756d]">No example flight is listed for this route. Choose "Ask an advisor" for a tailored option.</p>}</div>{errors.flightId && <p className="mt-3 text-xs text-[#A34430]">{errors.flightId}</p>}</div>}
              </>}

              {step === 6 && <>
                <StepHeading eyebrow="06 / About you" title="Who should we speak with?" description="Only the lead traveller's contact details are needed for this enquiry preview. No passport or payment details are collected." />
                <div className="mt-8 grid gap-5 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="book-name" error={errors.fullName}><input id="book-name" autoComplete="name" required value={draft.fullName} onChange={(event) => update({ fullName: event.target.value })} placeholder="Lead traveller name" aria-invalid={!!errors.fullName} className={fieldClass} /></Field>
                  <Field label="Email address" htmlFor="book-email" error={errors.email}><input id="book-email" type="email" autoComplete="email" required value={draft.email} onChange={(event) => update({ email: event.target.value })} placeholder="you@example.com" aria-invalid={!!errors.email} className={fieldClass} /></Field>
                  <Field label="Phone number" htmlFor="book-phone" error={errors.phone}><input id="book-phone" type="tel" autoComplete="tel" required value={draft.phone} onChange={(event) => update({ phone: event.target.value })} placeholder="Include country code" aria-invalid={!!errors.phone} className={fieldClass} /></Field>
                  <Field label="Country of residence" htmlFor="book-country" error={errors.country}><input id="book-country" autoComplete="country-name" required value={draft.country} onChange={(event) => update({ country: event.target.value })} placeholder="e.g. Kenya" aria-invalid={!!errors.country} className={fieldClass} /></Field>
                </div>
                <div className="mt-5"><Field label="Other traveller names (optional)" htmlFor="book-companions"><input id="book-companions" value={draft.companionNames} onChange={(event) => update({ companionNames: event.target.value })} placeholder="Separate names with commas if you know them" className={fieldClass} /></Field></div>
                <div className="mt-5"><Field label="Travel wishes or accessibility needs (optional)" htmlFor="book-requests"><textarea id="book-requests" rows={4} value={draft.requests} onChange={(event) => update({ requests: event.target.value })} placeholder="Tell us about celebrations, dietary needs, preferred lodges, mobility or other requests..." className={`${fieldClass} resize-y`} /></Field></div>
                <p className="mt-5 text-xs leading-6 text-[#66756d]">These details remain in this browser session for the demo. No enquiry is sent until a real contact service is connected.</p>
              </>}

              {step === 7 && <>
                <StepHeading eyebrow="07 / A last look" title="Review your journey." description="Check every choice before preparing your enquiry. Use Edit to revisit any step." />
                <div className="mt-7 space-y-5">
                  <ReviewSection title="Destination and package" step={1} edit={() => goToStep(1)}><DetailLine label="Destination" value={destination ? `${destination.name}, ${destination.country}` : 'To be selected'} /><DetailLine label="Package" value={tour?.title ?? 'Tailor-made trip; package to be advised'} /></ReviewSection>
                  <ReviewSection title="Travel dates" step={2} edit={() => goToStep(2)}><DetailLine label="Dates" value={`${draft.startDate || 'Not selected'} to ${draft.endDate || 'Not selected'} (${estimate.tripNights} nights)`} /></ReviewSection>
                  <ReviewSection title="Travellers" step={3} edit={() => goToStep(3)}><DetailLine label="Party" value={`${draft.adults} adult${draft.adults === 1 ? '' : 's'}, ${draft.children} children; ${draft.luggage} bags`} />{draft.children > 0 && <DetailLine label="Children's ages" value={draft.childAges.join(', ')} />}</ReviewSection>
                  <ReviewSection title="Accommodation" step={4} edit={() => goToStep(4)}><DetailLine label="Stay" value={draft.hotelChoice === 'advisor' ? 'Advisor recommendation requested' : hotel?.name ?? 'Not selected'} /><DetailLine label="Rooms" value={hotel && room ? `${draft.roomCount} x ${room.name}` : 'To be advised'} /></ReviewSection>
                  <ReviewSection title="Transport" step={5} edit={() => goToStep(5)}><DetailLine label="Ground" value={draft.groundChoice === 'vehicle' ? `${vehicle?.name ?? 'Vehicle'} / ${route?.pickup ?? ''} to ${route?.dropoff ?? ''}` : draft.groundChoice === 'advisor' ? 'Advisor recommendation requested' : 'Self-arranged'} /><DetailLine label="Extra flight" value={draft.flightChoice === 'flight' ? `${flight?.airline ?? ''} / ${flight?.fromCode ?? ''} to ${flight?.toCode ?? ''}` : draft.flightChoice === 'advisor' ? 'Advisor recommendation requested' : 'Not requested'} /></ReviewSection>
                  <ReviewSection title="Lead traveller" step={6} edit={() => goToStep(6)}><DetailLine label="Name" value={draft.fullName} /><DetailLine label="Contact" value={`${draft.email} / ${draft.phone}`} /><DetailLine label="Country" value={draft.country} /></ReviewSection>
                </div>
                <PriceSummary estimate={estimate} currency={currency} hasPackage={!!tour} hotelChosen={draft.hotelChoice === 'hotel'} />
                <label className={`mt-7 flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${errors.agreed ? 'border-[#A34430] bg-[#FFF2ED]' : 'border-[#123B35]/15 bg-[#F7F5EF]'}`}><input type="checkbox" checked={draft.agreed} onChange={(event) => update({ agreed: event.target.checked })} className="mt-1 h-4 w-4 accent-[#123B35]" aria-invalid={!!errors.agreed} /><span className="text-xs leading-6 text-[#52635c]">I understand this is a frontend-only demo. Prices and availability are not live; sending this form will not place a booking, send a message, or process a payment.</span></label>
                {errors.agreed && <p className="mt-2 text-xs text-[#A34430]">{errors.agreed}</p>}
              </>}

              {step === 8 && <>
                <StepHeading eyebrow="08 / Enquiry preview" title="Your trip is ready to share." description="One final check before generating your local confirmation screen." />
                <div className="mt-8 rounded-2xl border border-[#C99A4A]/40 bg-[#FCF9F2] p-6"><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A57832]">Booking reference preview</p><p className="mt-2 font-mono text-2xl font-bold text-[#123B35]">{reference}</p><p className="mt-3 text-xs leading-6 text-[#52635c]">This reference identifies only this local demo enquiry. It is not an airline, hotel, or tour booking reference.</p></div>
                <div className="mt-6 space-y-3 text-sm text-[#52635c]"><p><strong className="text-[#123B35]">Journey:</strong> {tour?.title ?? destination?.name ?? 'Tailor-made trip'}</p><p><strong className="text-[#123B35]">Dates:</strong> {draft.startDate} to {draft.endDate}</p><p><strong className="text-[#123B35]">Lead traveller:</strong> {draft.fullName}</p><p><strong className="text-[#123B35]">Indicative selected-services estimate:</strong> {estimate.total ? formatPrice(estimate.total, currency) : 'To be quoted'}</p></div>
                <p className="mt-6 border-l-2 border-[#C99A4A] pl-4 text-xs leading-6 text-[#66756d]">After submitting, you can copy your itinerary details or open the travel advisor panel. Nothing will be sent automatically.</p>
              </>}

              <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[#123B35]/10 pt-6">
                <button type="button" onClick={() => step === 1 ? onNavigate('home') : goToStep(step - 1)} className="inline-flex items-center gap-2 text-xs font-semibold text-[#123B35] hover:text-[#A57832] cursor-pointer"><ArrowLeft className="h-4 w-4" /> {step === 1 ? 'Back to home' : 'Previous step'}</button>
                <button type="submit" disabled={pending} className="btn-depth inline-flex items-center gap-2 rounded-full bg-[#123B35] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-all hover:-translate-y-0.5 hover:bg-[#1A5048] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#C99A4A] cursor-pointer disabled:cursor-wait disabled:opacity-65">{pending ? 'Preparing preview...' : step === 8 ? 'Submit demo enquiry' : step === 7 ? 'Continue to submission' : 'Continue'} {step === 8 ? <Send className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}</button>
              </div>
            </form>

            <aside className="lg:sticky lg:top-28">
              <div className="overflow-hidden rounded-[24px] bg-[#123B35] text-white shadow-xl">
                <div className="relative h-36"><OptimizedImage src={destination?.image ?? 'https://images.pexels.com/photos/18960157/pexels-photo-18960157.jpeg?auto=compress&cs=tinysrgb&w=800'} alt="" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#123B35] to-transparent" /></div>
                <div className="px-6 pb-6"><p className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#DFB25E]">Your journey at a glance</p><h3 className="mt-2 font-display text-xl">{destination?.name ?? 'A journey waiting to be chosen'}</h3><div className="mt-5 space-y-3 border-t border-white/15 pt-5 text-xs"><SummaryLine icon={<MapPin className="h-4 w-4" />} label="Trip" value={tour?.title ?? 'Custom itinerary'} /><SummaryLine icon={<CalendarDays className="h-4 w-4" />} label="Dates" value={draft.startDate && draft.endDate ? `${draft.startDate} / ${estimate.tripNights} nights` : 'Not selected yet'} /><SummaryLine icon={<Users className="h-4 w-4" />} label="Travellers" value={`${estimate.travellerCount} total`} /><SummaryLine icon={<BedDouble className="h-4 w-4" />} label="Stay" value={hotel?.name ?? (draft.hotelChoice === 'advisor' ? 'Advisor to suggest' : 'Not selected yet')} /><SummaryLine icon={<CarFront className="h-4 w-4" />} label="Transport" value={vehicle?.category ?? (draft.groundChoice === 'self' ? 'Self-arranged' : draft.groundChoice === 'advisor' ? 'Advisor to suggest' : 'Not selected yet')} /></div><div className="mt-5 border-t border-white/15 pt-5"><p className="text-[10px] uppercase tracking-[0.15em] text-white/55">Illustrative selected-services estimate</p><p className="mt-1 font-display text-2xl text-[#DFB25E]">{estimate.total ? formatPrice(estimate.total, currency) : 'To be quoted'}</p><p className="mt-1 text-[11px] leading-5 text-white/55">Not a final price. Package rates may include accommodation; any upgrades or additional services will need a written quote.</p></div></div>
              </div>
              <button type="button" onClick={() => openSupportWidget('I have a question about planning my journey.', 'advisor')} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-[#123B35] underline decoration-[#C99A4A] underline-offset-4 cursor-pointer"><HelpCircle className="h-4 w-4" /> Need help choosing?</button>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}

function StepHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A57832]">{eyebrow}</p><h2 className="mt-2 font-display text-3xl leading-tight text-[#123B35] sm:text-4xl">{title}</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-[#66756d]">{description}</p></div>;
}

function Field({ label, htmlFor, error, children }: { label: string; htmlFor: string; error?: string; children: ReactNode }) {
  return <div><label htmlFor={htmlFor} className="mb-2 block text-xs font-semibold text-[#123B35]">{label}</label>{children}{error && <p className="mt-1.5 text-xs text-[#A34430]">{error}</p>}</div>;
}

function Counter({ label, detail, value, min, max, onChange }: { label: string; detail: string; value: number; min: number; max: number; onChange: (value: number) => void }) {
  return <div className="flex items-center justify-between gap-3 rounded-xl border border-[#123B35]/15 bg-[#F7F5EF] px-4 py-4"><div><p className="text-sm font-bold text-[#123B35]">{label}</p><p className="mt-0.5 text-[11px] text-[#66756d]">{detail}</p></div><div className="flex items-center gap-2"><button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={`Decrease ${label.toLowerCase()}`} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#123B35]/20 text-[#123B35] transition-colors hover:bg-white disabled:opacity-35 cursor-pointer"><Minus className="h-3.5 w-3.5" /></button><span className="w-5 text-center text-sm font-bold text-[#123B35]">{value}</span><button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={`Increase ${label.toLowerCase()}`} className="flex h-8 w-8 items-center justify-center rounded-full border border-[#123B35]/20 text-[#123B35] transition-colors hover:bg-white disabled:opacity-35 cursor-pointer"><Plus className="h-3.5 w-3.5" /></button></div></div>;
}

function SummaryLine({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="flex items-start gap-3"><span className="mt-0.5 shrink-0 text-[#DFB25E]">{icon}</span><span><span className="block text-white/55">{label}</span><span className="mt-0.5 block font-medium leading-5 text-white">{value}</span></span></div>;
}

function ReviewSection({ title, step, edit, children }: { title: string; step: number; edit: () => void; children: ReactNode }) {
  return <section className="rounded-2xl border border-[#123B35]/10 bg-[#FAF9F6] p-5"><div className="flex items-center justify-between gap-3"><h3 className="font-display text-lg font-semibold text-[#123B35]">{title}</h3><button type="button" onClick={edit} className="text-xs font-semibold text-[#A57832] underline underline-offset-4 cursor-pointer" aria-label={`Edit step ${step}: ${title}`}>Edit</button></div><div className="mt-4 space-y-2">{children}</div></section>;
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return <div className="flex flex-wrap justify-between gap-x-5 gap-y-1 text-xs"><span className="text-[#66756d]">{label}</span><span className="max-w-[65%] text-right font-semibold text-[#123B35]">{value}</span></div>;
}

function PriceSummary({ estimate, currency, hasPackage, hotelChosen }: { estimate: ReturnType<typeof getBookingEstimate>; currency: Currency; hasPackage: boolean; hotelChosen: boolean }) {
  return <section className="mt-6 rounded-2xl bg-[#123B35] p-6 text-white"><p className="text-[10px] font-bold uppercase tracking-[0.19em] text-[#DFB25E]">Indicative selected-services estimate</p><div className="mt-5 space-y-2.5"><DetailPrice label="Sample package" amount={estimate.packageEstimate} currency={currency} /><DetailPrice label={hasPackage ? 'Hotel preference (included in package)' : 'Sample accommodation'} amount={estimate.hotelEstimate} currency={currency} /><DetailPrice label="Sample transfer add-on" amount={estimate.transferEstimate} currency={currency} /><DetailPrice label="Sample one-way flight add-on" amount={estimate.flightEstimate} currency={currency} /></div><div className="mt-5 flex items-end justify-between border-t border-white/20 pt-4"><span className="text-sm font-semibold">Preview subtotal</span><span className="font-display text-2xl text-[#DFB25E]">{estimate.total ? formatPrice(estimate.total, currency) : 'To be quoted'}</span></div><p className="mt-4 text-[11px] leading-5 text-white/65">{hotelChosen && hasPackage ? 'Your selected hotel is a preference within the package, not an additional charge in this preview. ' : ''}This figure covers only priced sample selections. Child rates, upgrades, taxes and remaining services require a written quote. No payment is requested.</p></section>;
}

function DetailPrice({ label, amount, currency }: { label: string; amount: number; currency: Currency }) {
  return <div className="flex justify-between gap-3 text-xs"><span className="text-white/70">{label}</span><span className="font-semibold text-white">{amount ? formatPrice(amount, currency) : 'To be quoted / included'}</span></div>;
}

export default BookingWizardView;