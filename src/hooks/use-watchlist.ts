import { useLocalStorageState } from "./use-local-storage";

export function useWatchlist() {
  const [vins, setVins] = useLocalStorageState<string[]>("truckval:watchlist", []);

  function toggle(vin: string) {
    setVins((prev) => (prev.includes(vin) ? prev.filter((v) => v !== vin) : [...prev, vin]));
  }

  function isSaved(vin: string) {
    return vins.includes(vin);
  }

  return { vins, toggle, isSaved };
}
