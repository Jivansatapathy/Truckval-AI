import { useMemo, useState } from "react";
import { LISTINGS, type Listing } from "@/lib/truck-data";

export const ALL = "__all__";

export function useListingFilters() {
  const [make, setMake] = useState<string>(ALL);
  const [model, setModel] = useState<string>(ALL);
  const [country, setCountry] = useState<string>(ALL);
  const [euro, setEuro] = useState<string>(ALL);
  const [axle, setAxle] = useState<string>(ALL);
  const [yearRange, setYearRange] = useState<[number, number]>([2015, 2024]);
  const [mileageRange, setMileageRange] = useState<[number, number]>([0, 1_500_000]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 200_000]);
  const [search, setSearch] = useState("");

  const modelsForMake = useMemo(
    () =>
      Array.from(
        new Set(LISTINGS.filter((l) => make === ALL || l.make === make).map((l) => l.model)),
      ).sort(),
    [make],
  );

  const filtered: Listing[] = useMemo(() => {
    return LISTINGS.filter((l) => {
      if (make !== ALL && l.make !== make) return false;
      if (model !== ALL && l.model !== model) return false;
      if (country !== ALL && l.country !== country) return false;
      if (euro !== ALL && l.euroStandard !== euro) return false;
      if (axle !== ALL && l.axleConfig !== axle) return false;
      if (l.year < yearRange[0] || l.year > yearRange[1]) return false;
      if (l.mileage < mileageRange[0] || l.mileage > mileageRange[1]) return false;
      if (l.price < priceRange[0] || l.price > priceRange[1]) return false;
      if (search) {
        const s = search.toLowerCase();
        if (
          !l.vin.toLowerCase().includes(s) &&
          !l.dealer.toLowerCase().includes(s) &&
          !l.model.toLowerCase().includes(s)
        )
          return false;
      }
      return true;
    });
  }, [make, model, country, euro, axle, yearRange, mileageRange, priceRange, search]);

  function reset() {
    setMake(ALL);
    setModel(ALL);
    setCountry(ALL);
    setEuro(ALL);
    setAxle(ALL);
    setYearRange([2015, 2024]);
    setMileageRange([0, 1_500_000]);
    setPriceRange([0, 200_000]);
    setSearch("");
  }

  return {
    make,
    setMake,
    model,
    setModel,
    country,
    setCountry,
    euro,
    setEuro,
    axle,
    setAxle,
    yearRange,
    setYearRange,
    mileageRange,
    setMileageRange,
    priceRange,
    setPriceRange,
    search,
    setSearch,
    modelsForMake,
    filtered,
    reset,
  };
}

export type ListingFilters = ReturnType<typeof useListingFilters>;
