import { OptimizedImage } from '../components/OptimizedImage';
import { useState, type FormEvent } from 'react';
import { ArrowRight, MessageSquareQuote, Send, Star, Quote } from 'lucide-react';
import { REVIEW_CATEGORIES, SAMPLE_REVIEWS, type CustomerReview, type ReviewCategory } from '../data/sampleReviews';
import { usePreviewAction } from '../hooks/usePreviewAction';

const inputClass = 'w-full rounded-xl border border-[#123B35]/15 bg-[#FAF9F6] px-4 py-3 text-sm text-[#123B35] placeholder:text-[#82908a] outline-none transition-colors focus:border-[#C99A4A] focus:ring-2 focus:ring-[#C99A4A]/15';

export function ReviewsView() {
  const [category, setCategory] = useState<'All' | ReviewCategory>('All');
  const [draftReviews, setDraftReviews] = useState<CustomerReview[]>([]);
  const [notice, setNotice] = useState(false);
  const [formError, setFormError] = useState('');
  const { pending, prepare } = usePreviewAction();
  const [form, setForm] = useState({ name: '', destination: '', packageName: '', category: 'Safari Experiences' as ReviewCategory, travelDate: '', rating: 5, text: '' });

  const displayed = [...draftReviews, ...SAMPLE_REVIEWS].filter((review) => category === 'All' || review.category === category);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (form.name.trim().length < 2 || !form.destination.trim() || !form.packageName.trim()) { setFormError('Enter your name, destination and travel package.'); return; }
    if (!form.travelDate || form.travelDate > new Date().toISOString().slice(0, 10)) { setFormError('Choose a travel date that is not in the future.'); return; }
    if (form.text.trim().length < 20) { setFormError('Write at least 20 characters about your journey.'); return; }
    setFormError('');
    const snapshot = { ...form };
    prepare(() => {
      const date = new Date(`${snapshot.travelDate}T12:00:00`);
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      setDraftReviews((current) => [{
        id: `local-${Date.now()}`,
        name: snapshot.name.trim(), destination: snapshot.destination.trim(), packageName: snapshot.packageName.trim(),
        category: snapshot.category, travelDate: label, rating: snapshot.rating, text: snapshot.text.trim(), kind: 'preview',
      }, ...current]);
      setCategory('All');
      setNotice(true);
      setForm({ name: '', destination: '', packageName: '', category: 'Safari Experiences', travelDate: '', rating: 5, text: '' });
      requestAnimationFrame(() => document.getElementById('review-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    });
  };

  return (
    <div className="bg-[#F7F5EF]">
      <section className="relative flex min-h-[440px] items-end overflow-hidden bg-[#0B2420] text-white sm:min-h-[510px]">
        <OptimizedImage priority
          src="https://images.pexels.com/photos/18960157/pexels-photo-18960157.jpeg?auto=compress&cs=tinysrgb&w=2000"
          alt="Elephants crossing the Kenyan savannah"
          className="absolute inset-0 h-full w-full object-cover animate-kenburns"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/75 to-[#0B2420]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-transparent" />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-28 sm:px-8 lg:px-10">
          <div className="max-w-2xl animate-fade-up">
            <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB25E]"><span className="gold-rule" /> The journeys behind the stories</p>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.1] sm:text-6xl">Every journey <span className="italic text-[#DFB25E]">has a story.</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">Explore the kinds of moments our trips are designed to create, and share a story of your own.</p>
            <a href="#share-review" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#C99A4A] px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#0B2420] transition-colors hover:bg-[#DFB25E]">Share your experience <ArrowRight className="h-4 w-4" /></a>
          </div>
        </div>
      </section>

      <section className="border-b border-[#123B35]/10 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8 lg:px-10">
          <div className="flex items-start gap-3">
            <MessageSquareQuote className="mt-0.5 h-5 w-5 shrink-0 text-[#A57832]" />
            <p className="max-w-2xl text-xs leading-6 text-[#52635c]"><strong className="text-[#123B35]">A note on these reviews:</strong> The stories below are illustrative sample testimonials, not verified customer accounts. Real reviews will be added once they are available.</p>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A57832]">Sample content only</span>
        </div>
      </section>

      <section id="review-list" className="mx-auto max-w-7xl scroll-mt-36 px-5 py-20 sm:px-8 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#A57832]">Travel stories</p>
            <h2 className="mt-2 font-display text-4xl text-[#123B35]">Find a journey like yours.</h2>
          </div>
          <p className="text-xs text-[#66756d]">{displayed.length} {displayed.length === 1 ? 'story' : 'stories'} in this view</p>
        </div>

        {notice && (
          <div role="status" className="mt-7 flex items-start justify-between gap-4 border-l-2 border-[#C99A4A] bg-white px-5 py-4 text-xs leading-6 text-[#123B35]">
            <p><strong>Your review is a local preview only.</strong> It has not been submitted, verified, or published and will disappear when you leave this page.</p>
            <button type="button" onClick={() => setNotice(false)} className="shrink-0 font-semibold underline cursor-pointer">Dismiss</button>
          </div>
        )}

        <div className="mt-8 flex gap-7 overflow-x-auto border-b border-[#123B35]/15" role="tablist" aria-label="Review categories">
          {(['All', ...REVIEW_CATEGORIES] as const).map((item) => (
            <button key={item} type="button" role="tab" aria-selected={category === item} onClick={() => setCategory(item)} className={`shrink-0 border-b-2 pb-4 text-xs font-semibold transition-colors cursor-pointer ${category === item ? 'border-[#C99A4A] text-[#123B35]' : 'border-transparent text-[#6d7c73] hover:text-[#123B35]'}`}>{item === 'All' ? 'All stories' : item}</button>
          ))}
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {displayed.map((review, index) => (
            <article key={review.id} className="flex flex-col justify-between rounded-[24px] border border-[#123B35]/8 bg-white p-7 shadow-[0_10px_30px_rgba(10,38,30,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C99A4A]/45 hover:shadow-[0_20px_45px_rgba(10,38,30,0.08)] sm:p-8">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${review.kind === 'preview' ? 'text-[#168a4e]' : 'text-[#A57832]'}`}>{review.kind === 'preview' ? 'Local preview / not published' : `${review.category} / sample`}</span>
                  <Quote className="h-7 w-7 shrink-0 text-[#C99A4A]/50" strokeWidth={1.5} />
                </div>
                <div className="mt-3 flex gap-1 text-[#C99A4A]" aria-label={`${review.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }, (_, star) => <Star key={star} className={`h-3.5 w-3.5 ${star < review.rating ? 'fill-current' : 'text-[#C99A4A]/25'}`} />)}
                </div>
                <p className="mt-5 font-display text-xl leading-relaxed text-[#123B35] sm:text-[22px]">&ldquo;{review.text}&rdquo;</p>
              </div>
              <div className="mt-7 flex items-end justify-between gap-4 border-t border-[#123B35]/10 pt-5">
                <div>
                  <p className="text-sm font-bold text-[#123B35]">{review.name}</p>
                  <p className="mt-1 text-xs text-[#66756d]">{review.destination} / {review.packageName}</p>
                  <p className="mt-1 text-[11px] text-[#A57832]">Travel date: {review.travelDate}</p>
                </div>
                <span className="font-display text-3xl text-[#C99A4A]/30">{String(index + 1).padStart(2, '0')}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="share-review" className="scroll-mt-28 bg-[#123B35] py-20 text-white sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-10">
          <div className="lg:pt-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#DFB25E]">Share a story</p>
            <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">Your experience, in your words.</h2>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/70">What made your trip memorable? Tell us where you went, what you booked, and the moment you would go back for.</p>
            <p className="mt-8 max-w-md border-l-2 border-[#C99A4A] pl-4 text-xs leading-6 text-white/70">The form below is a frontend preview. It shows your review locally; it does not publish or verify it.</p>
            <OptimizedImage src="https://images.pexels.com/photos/15948257/pexels-photo-15948257.jpeg?auto=compress&cs=tinysrgb&w=900" alt="Palm-lined beach in Kenya" loading="lazy" className="mt-10 hidden aspect-[1.7] w-full rounded-2xl object-cover lg:block" />
          </div>

          <form onSubmit={submit} noValidate aria-busy={pending} className="rounded-[28px] bg-[#F7F5EF] p-6 text-[#123B35] shadow-xl sm:p-9">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl">Share your review</h3>
              <MessageSquareQuote className="h-6 w-6 text-[#C99A4A]" />
            </div>
            <p className="mt-2 text-xs text-[#66756d]">Fields marked * are required. The submitted result remains a local preview.</p>
            {formError && <p role="alert" className="mt-4 rounded-lg bg-[#FFF2ED] px-4 py-3 text-xs font-semibold text-[#A34430]">{formError}</p>}
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="review-name" className="mb-2 block text-xs font-semibold">Customer name *</label>
                <input id="review-name" required minLength={2} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="review-destination" className="mb-2 block text-xs font-semibold">Destination *</label>
                <input id="review-destination" required value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} placeholder="e.g. Maasai Mara, Kenya" className={inputClass} />
              </div>
              <div>
                <label htmlFor="review-package" className="mb-2 block text-xs font-semibold">Travel package *</label>
                <input id="review-package" required value={form.packageName} onChange={(e) => setForm({ ...form, packageName: e.target.value })} placeholder="Name of your trip or stay" className={inputClass} />
              </div>
              <div>
                <label htmlFor="review-category" className="mb-2 block text-xs font-semibold">Category</label>
                <select id="review-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as ReviewCategory })} className={inputClass}>{REVIEW_CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select>
              </div>
              <div>
                <label htmlFor="review-date" className="mb-2 block text-xs font-semibold">Travel date *</label>
                <input id="review-date" required type="date" max={new Date().toISOString().slice(0, 10)} value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })} className={inputClass} />
              </div>
              <fieldset>
                <legend className="mb-2 block text-xs font-semibold">Rating *</legend>
                <div className="flex items-center gap-1" aria-label="Select a rating">
                  {[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} onClick={() => setForm({ ...form, rating })} aria-label={`${rating} stars`} aria-pressed={form.rating === rating} className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#C99A4A] cursor-pointer"><Star className={`h-6 w-6 text-[#C99A4A] ${rating <= form.rating ? 'fill-current' : ''}`} /></button>)}
                </div>
              </fieldset>
            </div>
            <div className="mt-5">
              <label htmlFor="review-text" className="mb-2 block text-xs font-semibold">Your review *</label>
              <textarea id="review-text" required minLength={20} rows={5} value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} placeholder="Tell us what stayed with you..." className={`${inputClass} resize-y`} />
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-5 border-t border-[#123B35]/10 pt-5">
              <span className="max-w-[240px] text-[11px] leading-5 text-[#66756d]">Nothing is sent or published from this demo form.</span>
              <button type="submit" disabled={pending} className="btn-depth inline-flex items-center gap-2 rounded-full bg-[#123B35] px-6 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white transition-all hover:-translate-y-0.5 hover:bg-[#1A5048] cursor-pointer disabled:cursor-wait disabled:opacity-65"><Send className="h-4 w-4" /> {pending ? 'Preparing preview...' : 'Preview my review'}</button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}