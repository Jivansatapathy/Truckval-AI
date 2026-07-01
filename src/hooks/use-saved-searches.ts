import { useLocalStorageState } from "./use-local-storage";
import type { ListingFilters } from "./use-listing-filters";

export type SavedSearch = {
  id: string;
  name: string;
  make: string;
  model: string;
  country: string;
  euro: string;
  axle: string;
  yearRange: [number, number];
  mileageRange: [number, number];
  priceRange: [number, number];
};

export function useSavedSearches() {
  const [searches, setSearches] = useLocalStorageState<SavedSearch[]>(
    "truckval:saved-searches",
    [],
  );

  function save(name: string, filters: ListingFilters) {
    const entry: SavedSearch = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      make: filters.make,
      model: filters.model,
      country: filters.country,
      euro: filters.euro,
      axle: filters.axle,
      yearRange: filters.yearRange,
      mileageRange: filters.mileageRange,
      priceRange: filters.priceRange,
    };
    setSearches((prev) => [entry, ...prev].slice(0, 10));
  }

  function remove(id: string) {
    setSearches((prev) => prev.filter((s) => s.id !== id));
  }

  function apply(entry: SavedSearch, filters: ListingFilters) {
    filters.setMake(entry.make);
    filters.setModel(entry.model);
    filters.setCountry(entry.country);
    filters.setEuro(entry.euro);
    filters.setAxle(entry.axle);
    filters.setYearRange(entry.yearRange);
    filters.setMileageRange(entry.mileageRange);
    filters.setPriceRange(entry.priceRange);
  }

  return { searches, save, remove, apply };
}
