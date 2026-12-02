import { useEffect } from 'react';
import { getDestinationById } from '../data/destinations';
import { getHotelById } from '../data/hotels';
import { getPackageById } from '../data/packages';
import { type Page, routeUrl } from '../utils/routes';

const brand = "Trip to N' Tours";
const heroImage = 'https://images.pexels.com/photos/37475788/pexels-photo-37475788.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200';

const pageInfo: Record<Page, { title: string; description: string }> = {
  home: { title: `${brand} | Discover Kenya, Africa & the World`, description: 'Plan memorable Kenyan safaris, beach holidays and journeys beyond Africa with Trip to N\' Tours. Explore destinations and indicative sample itineraries.' },
  about: { title: `About Us | ${brand}`, description: 'Discover the story, values and travel philosophy behind Trip to N\' Tours, a Kenyan travel company creating thoughtful journeys.' },
  destinations: { title: `Destinations | ${brand}`, description: 'Explore Kenya, East Africa and international destinations, from the Maasai Mara and Diani Beach to Zanzibar and beyond.' },
  packages: { title: `Tour Packages | ${brand}`, description: 'Browse sample safari, beach, family and international packages. Compare itineraries and request a tailored travel enquiry.' },
  hotels: { title: `Hotels & Safari Lodges | ${brand}`, description: 'Explore sample hotels, safari lodges and beach resorts in Kenya and East Africa. Prices shown are indicative, not live availability.' },
  flights: { title: `Flights & Bush Charters | ${brand}`, description: 'Search sample domestic, regional and international flights with indicative fares. Live airline availability will be connected later.' },
  transfers: { title: `Airport Transfers | ${brand}`, description: 'Compare sample airport transfer routes and vehicles in Kenya. Indicative estimates only; live dispatch is not connected.' },
  reviews: { title: `Travel Stories & Sample Reviews | ${brand}`, description: 'Read clearly labelled sample travel testimonials for safaris, beach holidays, hotels and international journeys.' },
  faqs: { title: `Travel FAQs & Customer Support | ${brand}`, description: 'Find answers about travel bookings, payments, cancellations, documents, hotels and flights in the Trip to N\' Tours help centre.' },
  contact: { title: `Contact Us | ${brand}`, description: 'Prepare an enquiry about safaris, hotels, flights or transfers. Contact details are placeholders while this frontend is in development.' },
  booking: { title: `Plan Your Trip | ${brand}`, description: 'Build a personalised demo travel enquiry in eight steps. No payment is processed and no booking is confirmed.' },
};

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, key);
    document.head.appendChild(tag);
  }
  tag.content = content;
}

export function PageMeta({ page, itemId }: { page: Page; itemId: string | null }) {
  useEffect(() => {
    let { title, description } = pageInfo[page];
    let image = new URL(`${import.meta.env.BASE_URL}images/og-cover.jpg`, window.location.origin).href;
    let imageAlt = 'Hot air balloons over the Maasai Mara, Kenya';

    if (page === 'destinations' && itemId) {
      const destination = getDestinationById(itemId);
      if (destination) {
        const place = destination.name.toLowerCase() === destination.country.toLowerCase() ? destination.name : `${destination.name}, ${destination.country}`;
        title = `${place} | ${brand}`;
        description = destination.description;
        image = destination.image;
        imageAlt = `${destination.name}, ${destination.country}`;
      }
    }
    if (page !== 'home' && !itemId) image = heroImage;
    if (page === 'packages' && itemId) {
      const pkg = getPackageById(itemId);
      if (pkg) {
        title = `${pkg.title} | ${brand}`;
        description = `${pkg.subtitle}. Sample ${pkg.durationDays}-day itinerary with indicative prices; enquire for current details.`;
        image = pkg.image;
        imageAlt = pkg.title;
      }
    }
    if (page === 'hotels' && itemId) {
      const hotel = getHotelById(itemId);
      if (hotel) {
        title = `${hotel.name}, ${hotel.destination} | ${brand}`;
        description = `${hotel.shortDescription} Sample rates only; enquire for current availability.`;
        image = hotel.image;
        imageAlt = hotel.name;
      }
    }

    description = description.slice(0, 165);
    document.title = title;
    const canonical = new URL(routeUrl(page, itemId), window.location.origin).href;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', page === 'booking' ? 'noindex,follow' : 'index,follow');
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', brand);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:alt', imageAlt);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;
  }, [page, itemId]);

  return null;
}