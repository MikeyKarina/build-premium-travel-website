import { useEffect, useState } from 'react';
import { type Currency, type Destination } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SupportWidget } from './components/SupportWidget';
import { PageMeta } from './components/PageMeta';
import { VisualEnhancements } from './components/VisualEnhancements';
import { BookingWizardView } from './views/BookingWizardView';
import { HomeView } from './views/HomeView';
import { AboutView } from './views/AboutView';
import { DestinationsView } from './views/DestinationsView';
import { DestinationDetailView } from './views/DestinationDetailView';
import { TourPackagesView } from './views/TourPackagesView';
import { PackageDetailView } from './views/PackageDetailView';
import { HotelsView } from './views/HotelsView';
import { HotelDetailView } from './views/HotelDetailView';
import { FlightsView } from './views/FlightsView';
import { TransfersView } from './views/TransfersView';
import { ReviewsView } from './views/ReviewsView';
import { FaqView } from './views/FaqView';
import { ContactView } from './views/ContactView';
import { ALL_DESTINATIONS } from './data/destinations';
import { type BookingService } from './utils/bookingWizard';
import { isPage, pushRoute, readRoute, type Page, type RouteLocation } from './utils/routes';

const homeDestinationIds: Record<string, string> = {
  'masai-mara': 'maasai-mara',
  amboseli: 'amboseli',
  'diani-beach': 'diani',
  samburu: 'samburu',
  serengeti: 'tanzania',
  zanzibar: 'zanzibar',
  nairobi: 'nairobi',
  dubai: 'dubai',
};

function resolveService(value: string): BookingService {
  return ['tour', 'hotel', 'flight', 'transfer', 'custom'].includes(value) ? value as BookingService : 'custom';
}

export function App() {
  const [route, setRoute] = useState<RouteLocation>(readRoute);
  const [currency, setCurrency] = useState<Currency>('USD');
  const [bookingRequest, setBookingRequest] = useState(() => ({
    id: 0,
    service: resolveService(route.bookingService),
    title: route.bookingTitle,
  }));

  useEffect(() => {
    const onPopState = () => {
      const next = readRoute();
      setRoute(next);
      if (next.page === 'booking') {
        setBookingRequest((current) => ({ id: current.id + 1, service: resolveService(next.bookingService), title: next.bookingTitle }));
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (page: Page, itemId: string | null = null, search = new URLSearchParams()) => {
    pushRoute(page, itemId, search);
    setRoute({ page, itemId, search, bookingService: '', bookingTitle: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetTab = (tab: string) => navigate(isPage(tab) ? tab : 'home');

  const openBookingModal = (service: BookingService = 'custom', title = '') => {
    const params = new URLSearchParams();
    if (service !== 'custom') params.set('service', service);
    if (title) params.set('selection', title);
    pushRoute('booking', null, params);
    setRoute({ page: 'booking', itemId: null, search: new URLSearchParams(), bookingService: service, bookingTitle: title });
    setBookingRequest((current) => ({ id: current.id + 1, service, title }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHomeDestination = (destination: Destination) => {
    const id = homeDestinationIds[destination.id] ?? ALL_DESTINATIONS.find((item) => item.name === destination.name)?.id;
    navigate('destinations', id ?? null);
  };

  const handleHomeSearch = (page: 'packages' | 'hotels' | 'flights' | 'transfers', search: URLSearchParams) => navigate(page, null, search);
  const itemId = route.itemId;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5EF] text-[#123B35]">
      <PageMeta page={route.page} itemId={itemId} />
      <VisualEnhancements routeKey={`${route.page}/${itemId ?? ''}`} />
      <a href="#main-content" className="sr-only focus:not-sr-only fixed left-4 top-4 z-[100] rounded-lg bg-[#C99A4A] px-5 py-3 text-sm font-semibold text-[#0B2420] shadow-xl">Skip to main content</a>
      <Navbar currentTab={route.page} setCurrentTab={handleSetTab} currency={currency} setCurrency={setCurrency} openBookingModal={openBookingModal} />

      <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 outline-none">
        {route.page === 'hotels' && itemId ? (
          <HotelDetailView hotelId={itemId} currency={currency} onBack={() => navigate('hotels')} onOpenHotel={(id) => navigate('hotels', id)} openBookingModal={openBookingModal} />
        ) : route.page === 'packages' && itemId ? (
          <PackageDetailView packageId={itemId} currency={currency} onBack={() => navigate('packages')} onOpenPackage={(id) => navigate('packages', id)} openBookingModal={openBookingModal} setCurrentTab={handleSetTab} />
        ) : route.page === 'destinations' && itemId ? (
          <DestinationDetailView destinationId={itemId} currency={currency} onBack={() => navigate('destinations')} onOpenDestination={(id) => navigate('destinations', id)} onOpenPackage={(id) => navigate('packages', id)} openBookingModal={openBookingModal} setCurrentTab={handleSetTab} />
        ) : (
          <>
            {route.page === 'booking' && <BookingWizardView key={bookingRequest.id} currency={currency} request={bookingRequest} onNavigate={handleSetTab} onStartOver={() => { pushRoute('booking', null, undefined, true); setBookingRequest((current) => ({ id: current.id + 1, service: 'custom', title: '' })); }} />}
            {route.page === 'home' && <HomeView currency={currency} setCurrentTab={handleSetTab} onSearch={handleHomeSearch} openBookingModal={openBookingModal} onOpenPackage={(id) => navigate('packages', id)} onOpenDestination={(id) => navigate('destinations', id)} onViewDestination={handleHomeDestination} />}
            {route.page === 'about' && <AboutView setCurrentTab={handleSetTab} openBookingModal={openBookingModal} />}
            {route.page === 'destinations' && <DestinationsView key={route.search.toString()} initialSearch={route.search} currency={currency} openBookingModal={openBookingModal} onOpenDestination={(id) => navigate('destinations', id)} setCurrentTab={handleSetTab} />}
            {route.page === 'packages' && <TourPackagesView key={route.search.toString()} initialSearch={route.search} currency={currency} onOpenPackage={(id) => navigate('packages', id)} openBookingModal={openBookingModal} setCurrentTab={handleSetTab} />}
            {route.page === 'hotels' && <HotelsView key={route.search.toString()} initialSearch={route.search} currency={currency} openBookingModal={openBookingModal} onOpenHotel={(id) => navigate('hotels', id)} />}
            {route.page === 'flights' && <FlightsView key={route.search.toString()} initialSearch={route.search} currency={currency} openBookingModal={openBookingModal} />}
            {route.page === 'transfers' && <TransfersView key={route.search.toString()} initialSearch={route.search} currency={currency} openBookingModal={openBookingModal} />}
            {route.page === 'reviews' && <ReviewsView />}
            {route.page === 'faqs' && <FaqView onNavigate={handleSetTab} />}
            {route.page === 'contact' && <ContactView onNavigate={handleSetTab} />}
          </>
        )}
      </main>

      <Footer setCurrentTab={handleSetTab} onOpenDestination={(id) => navigate('destinations', id)} openBookingModal={openBookingModal} />
      <SupportWidget onNavigate={handleSetTab} />
    </div>
  );
}

export default App;