import { KENYA_DESTINATIONS } from './destinationsKenya';
import { INTL_DESTINATIONS } from './destinationsWorld';
import { DestinationDetail, DestinationRegion } from './destinationTypes';

export type { DestinationDetail, DestinationRegion, DestinationStyle, DestinationHotel, DestinationExperience, DestinationTransport } from './destinationTypes';
export { DESTINATION_STYLES } from './destinationTypes';

export const ALL_DESTINATIONS: DestinationDetail[] = [...KENYA_DESTINATIONS, ...INTL_DESTINATIONS];

export const DESTINATION_REGIONS: DestinationRegion[] = ['Kenya', 'East Africa', 'International'];

export const REGION_COUNT = {
  Kenya: KENYA_DESTINATIONS.length,
  'East Africa': INTL_DESTINATIONS.filter((d) => d.region === 'East Africa').length,
  International: INTL_DESTINATIONS.filter((d) => d.region === 'International').length,
};

export const getDestinationById = (id: string): DestinationDetail | undefined =>
  ALL_DESTINATIONS.find((d) => d.id === id);

export const getRelatedDestinations = (current: DestinationDetail, limit = 3): DestinationDetail[] =>
  ALL_DESTINATIONS.filter((d) => d.id !== current.id)
    .map((d) => {
      let score = 0;
      if (d.region === current.region) score += 2;
      score += d.styles.filter((s) => current.styles.includes(s)).length;
      return { d, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.d);

export const REGION_LABEL: Record<DestinationRegion, string> = {
  Kenya: 'Kenya',
  'East Africa': 'East Africa',
  International: 'International',
};
