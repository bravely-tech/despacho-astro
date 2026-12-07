import { getCollection, type CollectionEntry } from 'astro:content';
import { assertPairedFields, pairByLocale, type LocalePair } from './pairs';

type ServiceData = CollectionEntry<'services'>['data'];

// Everything that is not translated copy. Drift here is invisible in review
// because the two locales are read on separate pages.
const PAIRED_SERVICE_FIELDS = ['order', 'icon'] as const;

export type ServicePair = LocalePair<ServiceData>;

export async function getServicePairs(): Promise<ServicePair[]> {
  const pairs = pairByLocale(await getCollection('services'), 'services');
  assertPairedFields(pairs, PAIRED_SERVICE_FIELDS, 'services');
  return pairs.sort((a, b) => a.en.order - b.en.order);
}
