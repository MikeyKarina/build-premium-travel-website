export const PAGES = [
  'home', 'about', 'destinations', 'packages', 'hotels', 'flights',
  'transfers', 'reviews', 'faqs', 'contact', 'booking',
] as const;

export type Page = (typeof PAGES)[number];

export interface RouteLocation {
  page: Page;
  itemId: string | null;
  search: URLSearchParams;
  bookingService: string;
  bookingTitle: string;
}

export function isPage(value: string): value is Page {
  return PAGES.some((page) => page === value);
}

export function readRoute(): RouteLocation {
  if (typeof window === 'undefined') {
    return { page: 'home', itemId: null, search: new URLSearchParams(), bookingService: '', bookingTitle: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('page') ?? 'home';
  const page = isPage(requested) ? requested : 'home';
  const itemId = ['destinations', 'packages', 'hotels'].includes(page) ? params.get('item') : null;
  const bookingService = page === 'booking' ? params.get('service') ?? '' : '';
  const bookingTitle = page === 'booking' ? params.get('selection') ?? '' : '';
  params.delete('page');
  params.delete('item');
  params.delete('service');
  params.delete('selection');
  return { page, itemId, search: params, bookingService, bookingTitle };
}

export function routeUrl(page: Page, itemId?: string | null, search?: URLSearchParams): string {
  const params = new URLSearchParams();
  if (page !== 'home') params.set('page', page);
  if (itemId && ['destinations', 'packages', 'hotels'].includes(page)) params.set('item', itemId);
  if (search) search.forEach((value, key) => { if (value) params.set(key, value); });
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname;
  const query = params.toString();
  return pathname + (query ? `?${query}` : '');
}

export function pushRoute(page: Page, itemId?: string | null, search?: URLSearchParams, replace = false) {
  if (typeof window === 'undefined') return;
  const url = routeUrl(page, itemId, search);
  const current = window.location.pathname + window.location.search;
  if (current === url) return;
  window.history[replace ? 'replaceState' : 'pushState']({ page, itemId }, '', url);
}