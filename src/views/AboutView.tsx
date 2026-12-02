import { OptimizedImage } from '../components/OptimizedImage';
import React from 'react';
import {
  Compass,
  Heart,
  Globe2,
  Target,
  Eye,
  Sparkles,
  Users,
  Leaf,
  PawPrint,
  MessageSquare,
  ArrowRight,
  CheckCircle2,
  Star,
  Flag,
  MapPin,
  MessageCircle,
  Handshake,
  Sun,
} from 'lucide-react';

interface AboutViewProps {
  setCurrentTab: (tab: string) => void;
  openBookingModal: (service?: 'tour' | 'hotel' | 'flight' | 'transfer' | 'custom', title?: string) => void;
}

const OBJECTIVES = [
  { text: 'Provide convenient travel planning.', icon: Compass, note: 'One team for flights, stays, transfers and experiences — clearly coordinated.' },
  { text: 'Promote Kenya\u2019s tourist destinations.', icon: MapPin, note: 'Showcasing the safaris, coasts and cultures that make Kenya extraordinary.' },
  { text: 'Support local tourism and hospitality businesses.', icon: Handshake, note: 'Working with Kenyan guides, camps, resorts and operators at every step.' },
  { text: 'Offer personalised travel experiences.', icon: Heart, note: 'Itineraries shaped around each traveller\u2019s interests, pace and budget.' },
  { text: 'Provide transparent travel information.', icon: Eye, note: 'Clear costs, terms and timings — explained before you commit.' },
  { text: 'Deliver excellent customer service.', icon: MessageCircle, note: 'Responsive communication and dependable support, start to finish.' },
  { text: 'Encourage responsible tourism.', icon: Leaf, note: 'Travel that respects wildlife, cultures and the places we visit.' },
];

const VALUES = [
  {
    icon: Flag,
    title: 'Authenticity',
    text: 'Journeys that reveal the real Kenya and Africa — its landscapes, wildlife, cultures and people — rather than a rehearsed version of them.',
  },
  {
    icon: Heart,
    title: 'Personalisation',
    text: 'No two travellers are the same. Every itinerary is designed around the person in front of us, not copied from a template.',
  },
  {
    icon: Eye,
    title: 'Transparency',
    text: 'We explain costs, inclusions, terms and timings clearly, so every decision is made with confidence and without surprises.',
  },
  {
    icon: MessageCircle,
    title: 'Care & Hospitality',
    text: 'Kenyan warmth is our standard. We anticipate needs, respond promptly and look after travellers like guests in our own home.',
  },
  {
    icon: Leaf,
    title: 'Responsibility',
    text: 'We protect what makes these places special — the wildlife, the environments and the communities that welcome our guests.',
  },
  {
    icon: Star,
    title: 'Consistent Excellence',
    text: 'High standards on every detail, every time — from the first message to the moment of departure.',
  },
];

const WHY_CHOOSE = [
  { title: 'A Kenya-based, Africa-focused team', text: 'We live in the country we travel to. Our knowledge of routes, camps, coasts and local partners is first-hand.' },
  { title: 'Tailor-made itineraries, not fixed packages', text: 'Every journey is planned around your interests, dates, party size and budget — and adjusted as plans change.' },
  { title: 'One trusted team for everything', text: 'Flights, hotels, transfers, safaris and experiences — coordinated by a single point of contact before, during and after your trip.' },
  { title: 'Transparent information', text: 'You receive clear, honest details about what is included, what it costs, and what to expect — before you book.' },
  { title: 'Dependable on-the-ground service', text: 'Meet-and-greets, flight tracking, vehicle arrangements and local support that simply work when it matters.' },
  { title: 'Genuine local partnerships', text: 'We build on trusted relationships with Kenyan guides, conservancies, lodges and hospitality businesses.' },
];

const CUSTOMER_COMMITMENT = [
  { title: 'A dedicated travel director', text: 'One point of contact who knows your journey in detail and is easy to reach.' },
  { title: 'Responsive communication', text: 'Timely answers to your questions, from the first enquiry to travel day.' },
  { title: 'Clear, transparent information', text: 'Pricing, inclusions, terms and travel requirements explained plainly and in advance.' },
  { title: 'Flexible planning', text: 'Itineraries that adapt to flight changes, weather and evolving preferences.' },
  { title: 'Dependable logistics', text: 'Airport transfers, bookings and local arrangements handled with care and precision.' },
  { title: 'Support throughout', text: 'Assistance before you travel, during your journey and after you return.' },
];

const RESPONSIBLE_TOURISM = [
  { title: 'Supporting local businesses', text: 'Prioritising Kenyan guides, camps, resorts, drivers and operators so tourism benefits the communities that host our guests.' },
  { title: 'Respecting wildlife', text: 'Ethical viewing practices and full compliance with park and conservancy guidelines on every safari we arrange.' },
  { title: 'Honouring cultures and communities', text: 'Cultural visits planned with respect, consent and fair compensation for the communities involved.' },
  { title: 'Minimising environmental impact', text: 'Practical guidance on luggage, water, waste and behaviour that helps protect natural areas.' },
  { title: 'Conservation-focused stays', text: 'Recommending accommodations and conservancies whose revenue supports conservation and local jobs.' },
  { title: 'Better-than-we-found-it travel', text: 'Encouraging every traveller to leave the places they visit in better shape than they found them.' },
];

const TEAM_DESKS = [
  {
    icon: Compass,
    title: 'Travel Design Desk',
    text: 'The planning heart of the company — crafting day-by-day itineraries, matching destinations to travellers, and keeping every detail coordinated.',
  },
  {
    icon: PawPrint,
    title: 'Safari & Wildlife Team',
    text: 'Arranging camps, conservancies, guides and vehicles for safaris across Kenya and East Africa, with a focus on ethical, well-paced game viewing.',
  },
  {
    icon: Globe2,
    title: 'Coastal & International Desk',
    text: 'Curating beach holidays, marine experiences and international getaways — and connecting them smoothly into one seamless journey.',
  },
];

export const AboutView: React.FC<AboutViewProps> = ({ setCurrentTab, openBookingModal }) => {
  return (
    <div className="w-full">
      {/* ================= HERO ================= */}
      <section className="relative min-h-[56vh] flex items-end overflow-hidden bg-[#0B2420]">
        <div className="absolute inset-0">
          <OptimizedImage priority
            src="https://images.pexels.com/photos/37475788/pexels-photo-37475788.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="Hot air balloons floating over the Maasai Mara savannah at sunrise"
            className="w-full h-full object-cover animate-kenburns"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B2420]/95 via-[#0B2420]/70 to-[#123B35]/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2420] via-transparent to-[#0B2420]/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-20 pb-12">
          <div className="max-w-2xl">
            <div className="flex items-center space-x-3">
              <span className="gold-rule" />
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E]">
                About Trip to N&rsquo; Tours
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.08] mt-5">
              The Company Behind
              <br />
              <span className="gold-text-gradient italic">Your Journey.</span>
            </h1>
            <p className="mt-4 text-sm sm:text-base text-gray-200 max-w-xl leading-relaxed">
              A Kenyan travel and tourism company — connecting travellers to Kenya, Africa, and the world
              through carefully planned, personalised and dependable journeys.
            </p>
          </div>
        </div>
      </section>

      {/* ================= COMPANY INTRODUCTION ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center mb-2">
                <Compass className="w-4 h-4 mr-2" /> Company Introduction
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] leading-tight">
                Personal Journeys, Professionally Planned
              </h2>
              <div className="mt-5 space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  <strong className="text-[#0B2420]">Trip to N&rsquo; Tours</strong> is a Kenyan travel and tourism
                  company that plans and delivers tailor-made journeys — from Maasai Mara safaris and South
                  Coast beach holidays to group tours, honeymoons, and international getaways.
                </p>
                <p>
                  We bring together flights, accommodation, transfers and experiences into one clearly
                  planned itinerary, then support the journey with dependable, personal service before,
                  during and after your trip.
                </p>
                <p>
                  Our focus is simple: <em className="text-[#A57832] font-medium">accessible, enjoyable and memorable
                  travel</em> — delivered with transparency, care and genuine local knowledge.
                </p>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-3">
                {[
                  { icon: MapPin, label: 'Kenya-based · Africa-focused' },
                  { icon: Heart, label: 'Tailor-made itineraries' },
                  { icon: Globe2, label: 'Kenya · Africa · the World' },
                  { icon: MessageCircle, label: 'Personal point of contact' },
                ].map((b) => (
                  <div key={b.label} className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#F7F5EF] border border-gray-100">
                    <span className="w-8 h-8 rounded-xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center shrink-0">
                      <b.icon className="w-4 h-4" />
                    </span>
                    <span className="text-[11px] font-semibold text-[#0B2420] leading-snug">{b.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-[#F7F5EF]">
                <OptimizedImage
                  src="https://images.pexels.com/photos/18960157/pexels-photo-18960157.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200"
                  alt="African elephants walking across the savannah in Kenya"
                  className="w-full h-96 object-cover"
                />
              </div>
              <div className="absolute -bottom-8 right-0 lg:-right-8 w-44 sm:w-60 rounded-2xl overflow-hidden shadow-2xl border-4 border-white hidden sm:block">
                <OptimizedImage
                  src="https://images.pexels.com/photos/15948257/pexels-photo-15948257.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
                  alt="White sand beach with palm trees on the Kenyan coast"
                  className="w-full h-36 object-cover"
                />
              </div>
              <div className="absolute top-6 -left-4 sm:-left-6 bg-[#0B2420]/95 backdrop-blur-md p-4 rounded-2xl border border-[#C99A4A]/40 text-[#F7F5EF] shadow-xl max-w-[190px]">
                <Sun className="w-5 h-5 text-[#DFB25E] mb-2" />
                <p className="text-[11px] leading-relaxed">
                  From savannah sunrises to quiet coastal mornings — journeys shaped around you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= OUR STORY ================= */}
      <section className="py-20 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <OptimizedImage
                  src="https://images.pexels.com/photos/37146089/pexels-photo-37146089.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200"
                  alt="A majestic lion resting on the African savannah"
                  className="w-full h-96 object-cover"
                />
              </div>
              <div className="absolute -bottom-8 -left-4 sm:-left-6 w-44 sm:w-56 rounded-2xl overflow-hidden shadow-2xl border-4 border-white hidden sm:block">
                <OptimizedImage
                  src="https://images.pexels.com/photos/7433811/pexels-photo-7433811.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
                  alt="Traditional dhow sailing on the Indian Ocean at sunset"
                  className="w-full h-36 object-cover"
                />
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center mb-2">
                <Flag className="w-4 h-4 mr-2" /> Our Story
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] leading-tight">
                Born of a Love for Kenya&rsquo;s Landscapes
              </h2>
              <div className="mt-5 space-y-4 text-sm text-gray-700 leading-relaxed">
                <p>
                  Trip to N&rsquo; Tours was born from a simple belief: Kenya and Africa are best experienced
                  through journeys that are personal, well-planned and deeply felt. What began as a passion
                  for sharing the Mara&rsquo;s sunrises and the South Coast&rsquo;s quiet beaches has grown into a
                  full-service travel and tourism company — planning safaris, beach escapes, group journeys and
                  international holidays for travellers from around the globe.
                </p>
                <p>
                  We are a Kenyan company at heart. We know the roads, the airstrips, the lodges and the local
                  operators because we live in this country — and that first-hand knowledge shapes every itinerary
                  we create.
                </p>
                <p>
                  Today we connect travellers to Kenya, Africa and the world with journeys designed around their
                  interests, supported by dependable service, and built on genuine local relationships.
                </p>
              </div>
              <blockquote className="mt-6 p-5 rounded-2xl bg-[#123B35] text-white border-l-4 border-[#C99A4A]">
                <p className="font-display text-base italic leading-relaxed text-[#F7F5EF]">
                  &ldquo;A great journey is measured by how well it was planned — and how personal it felt.&rdquo;
                </p>
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ================= MISSION & VISION ================= */}
      <section className="py-20 bg-[#0B2420] relative overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#C99A4A]/10 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DFB25E]">Purpose</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Our Mission &amp; Vision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-8 sm:p-10 rounded-3xl bg-[#123B35] border border-[#C99A4A]/30 shadow-xl flex flex-col">
              <span className="w-12 h-12 rounded-2xl bg-[#C99A4A]/15 border border-[#C99A4A]/40 flex items-center justify-center mb-5">
                <Target className="w-6 h-6 text-[#DFB25E]" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E]">Our Mission</span>
              <p className="mt-4 font-display text-xl sm:text-2xl leading-relaxed text-white">
                To make travel accessible, enjoyable, and memorable through carefully planned journeys and
                dependable travel services.
              </p>
            </div>

            <div className="p-8 sm:p-10 rounded-3xl bg-[#123B35] border border-[#C99A4A]/30 shadow-xl flex flex-col">
              <span className="w-12 h-12 rounded-2xl bg-[#C99A4A]/15 border border-[#C99A4A]/40 flex items-center justify-center mb-5">
                <Eye className="w-6 h-6 text-[#DFB25E]" />
              </span>
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E]">Our Vision</span>
              <p className="mt-4 font-display text-xl sm:text-2xl leading-relaxed text-white">
                To become a trusted travel and tourism brand connecting Kenya, Africa, and the world.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= OUR OBJECTIVES ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center justify-center">
              <Target className="w-4 h-4 mr-2" /> What We Set Out To Do
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] mt-2">Our Objectives</h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-3">
              Seven commitments that guide every itinerary we plan and every service we deliver.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {OBJECTIVES.map((o, i) => (
              <div
                key={i}
                className="group relative p-6 rounded-3xl bg-[#F7F5EF] border border-gray-100 hover:border-[#C99A4A]/50 hover:shadow-lg transition-all duration-300"
              >
                <span className="absolute top-5 right-5 font-display text-3xl font-bold text-[#C99A4A]/30 group-hover:text-[#C99A4A]/60 transition-colors">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="w-11 h-11 rounded-2xl bg-white border border-[#C99A4A]/30 text-[#A57832] flex items-center justify-center mb-4 group-hover:bg-[#123B35] group-hover:text-[#DFB25E] transition-colors">
                  <o.icon className="w-5 h-5" />
                </span>
                <h3 className="font-display text-base font-bold text-[#0B2420] leading-snug pr-8">{o.text}</h3>
                <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">{o.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= OUR VALUES ================= */}
      <section className="py-20 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center justify-center">
              <Heart className="w-4 h-4 mr-2" /> The Principles We Live By
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] mt-2">Our Values</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                <span className="w-11 h-11 rounded-2xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center mb-4">
                  <v.icon className="w-5 h-5" />
                </span>
                <h3 className="font-display text-lg font-bold text-[#0B2420]">{v.title}</h3>
                <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 items-start">
            <div className="lg:col-span-2 lg:sticky lg:top-36">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center mb-2">
                <Star className="w-4 h-4 mr-2" /> The Difference
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] leading-tight">
                Why Choose Trip to N&rsquo; Tours
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 mt-4 leading-relaxed">
                Choosing a travel partner is a matter of trust. Here is what you can expect when you plan a
                journey with us — in plain terms, and without shortcuts.
              </p>

              <div className="mt-7 rounded-3xl overflow-hidden shadow-xl">
                <OptimizedImage
                  src="https://images.pexels.com/photos/37392300/pexels-photo-37392300.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
                  alt="Lions resting in the savanna with a safari vehicle in the background"
                  className="w-full h-56 object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-3 space-y-4">
              {WHY_CHOOSE.map((w, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 p-5 rounded-2xl bg-[#F7F5EF] border border-gray-100 hover:border-[#C99A4A]/50 hover:shadow-md transition-all"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#123B35] text-[#DFB25E] text-xs font-extrabold flex items-center justify-center shrink-0">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B2420]">{w.title}</h3>
                    <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">{w.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= TRAVEL PHILOSOPHY ================= */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0">
          <OptimizedImage
            src="https://images.pexels.com/photos/3086257/pexels-photo-3086257.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1800"
            alt="A couple walking along a sunlit Kenyan beach"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0B2420]/85" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#123B35]/90 to-transparent" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#DFB25E] flex items-center justify-center">
            <Sparkles className="w-4 h-4 mr-2" /> Our Travel Philosophy
          </span>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white mt-4 leading-snug">
            &ldquo;Good travel is unhurried. It is planned carefully, delivered dependably, and remembered for a
            lifetime.&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-gray-200 mt-5 max-w-2xl mx-auto leading-relaxed">
            We believe a journey should be shaped around the traveller — their pace, their interests, their
            budget. The best memories come from thoughtful planning, genuine local connections and experiences
            that feel personal. Our role is to handle the details with care, so you can simply be a traveller.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 text-[11px]">
            {['Plan for the individual', 'Travel at a comfortable pace', 'Connect with local people', 'Remember it forever'].map((p) => (
              <span key={p} className="px-4 py-2 rounded-full bg-white/10 border border-white/25 text-white backdrop-blur-md">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ================= COMMITMENT TO CUSTOMERS ================= */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center justify-center">
              <MessageCircle className="w-4 h-4 mr-2" /> Service You Can Rely On
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] mt-2">
              Our Commitment to Customers
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-3">
              Promises we make to every traveller, from the first enquiry to the moment you are home.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CUSTOMER_COMMITMENT.map((c, i) => (
              <div key={i} className="p-5 rounded-2xl bg-[#F7F5EF] border border-gray-100 hover:border-[#C99A4A]/50 hover:shadow-md transition-all">
                <CheckCircle2 className="w-5 h-5 text-[#123B35] mb-3" />
                <h3 className="text-sm font-bold text-[#0B2420]">{c.title}</h3>
                <p className="text-[11px] text-gray-600 mt-1.5 leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= RESPONSIBLE TOURISM ================= */}
      <section className="py-20 bg-[#0B2420] relative overflow-hidden">
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#C99A4A]/10 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DFB25E] flex items-center mb-2">
                <Leaf className="w-4 h-4 mr-2" /> Travel With Conscience
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                Our Commitment to Responsible Tourism
              </h2>
              <p className="text-xs sm:text-sm text-gray-300 mt-4 leading-relaxed">
                Tourism has the power to protect — or to harm. We work to make sure that the journeys we plan
                benefit the wildlife, environments and communities that make Kenya and Africa so special.
              </p>

              <div className="mt-7 rounded-3xl overflow-hidden shadow-2xl border border-[#C99A4A]/30">
                <OptimizedImage
                  src="https://images.pexels.com/photos/29435756/pexels-photo-29435756.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
                  alt="Giraffes walking through the savannah in Samburu, Kenya"
                  className="w-full h-60 object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {RESPONSIBLE_TOURISM.map((r, i) => (
                <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-[#123B35] border border-[#C99A4A]/20 hover:border-[#C99A4A]/50 transition-colors">
                  <span className="w-9 h-9 rounded-xl bg-[#C99A4A]/15 border border-[#C99A4A]/40 flex items-center justify-center shrink-0">
                    <Leaf className="w-4 h-4 text-[#DFB25E]" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white">{r.title}</h3>
                    <p className="text-[11px] text-gray-300 mt-1 leading-relaxed">{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= THE TEAM ================= */}
      <section className="py-20 bg-[#F7F5EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C99A4A] flex items-center justify-center">
          <Users className="w-4 h-4 mr-2" /> The People
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0B2420] mt-2">
              The Team Behind Every Journey
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-3">
              Three dedicated desks work together so that every detail of your trip is planned, checked and
              supported.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TEAM_DESKS.map((t) => (
              <div
                key={t.title}
                className="bg-white rounded-3xl p-7 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 text-center"
              >
                <span className="mx-auto w-14 h-14 rounded-2xl bg-[#123B35] text-[#DFB25E] flex items-center justify-center mb-4">
                  <t.icon className="w-7 h-7" />
                </span>
                <h3 className="font-display text-lg font-bold text-[#0B2420]">{t.title}</h3>
                <p className="text-[11px] text-gray-600 mt-2.5 leading-relaxed">{t.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="py-16 bg-[#123B35] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <MessageSquare className="w-8 h-8 text-[#DFB25E] mx-auto mb-3" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold">
            Ready to Start Planning Your Journey?
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 mt-3 max-w-lg mx-auto">
            Tell us what kind of trip you are dreaming of — a safari, a beach escape, a group journey or a
            celebration — and we will shape it around you.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setCurrentTab('packages')}
              className="px-8 py-3.5 bg-gradient-to-r from-[#DFB25E] to-[#C99A4A] text-[#0B2420] text-xs font-bold uppercase tracking-wider rounded-xl shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center space-x-2"
            >
              <span>View Tour Packages</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => openBookingModal('custom', 'New Journey Planning')}
              className="px-8 py-3.5 bg-white/10 hover:bg-white/20 border border-white/30 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
            >
              Plan My Trip
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutView;
