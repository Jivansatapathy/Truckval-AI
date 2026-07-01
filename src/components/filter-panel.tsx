import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Filter, RotateCcw, BookmarkPlus, Trash2 } from "lucide-react";
import { ALL, type ListingFilters } from "@/hooks/use-listing-filters";
import { useSavedSearches } from "@/hooks/use-saved-searches";
import { MAKES, COUNTRIES_LIST, EURO_LIST, AXLE_LIST } from "@/lib/truck-data";

export function FilterPanel({
  filters,
  className,
}: {
  filters: ListingFilters;
  className?: string;
}) {
  const savedSearches = useSavedSearches();
  const [searchName, setSearchName] = useState("");

  function handleSave() {
    const name = searchName.trim();
    if (!name) return;
    savedSearches.save(name, filters);
    setSearchName("");
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Filter className="h-4 w-4 text-primary" /> Filters
        </CardTitle>
        <CardDescription>Refine the market view</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[560px] pr-3">
          <div className="space-y-4">
            <Field label="Make">
              <Select
                value={filters.make}
                onValueChange={(v) => {
                  filters.setMake(v);
                  filters.setModel(ALL);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All makes</SelectItem>
                  {MAKES.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Model">
              <Select value={filters.model} onValueChange={filters.setModel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All models</SelectItem>
                  {filters.modelsForMake.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Country">
              <Select value={filters.country} onValueChange={filters.setCountry}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All countries</SelectItem>
                  {COUNTRIES_LIST.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Euro Standard">
              <Select value={filters.euro} onValueChange={filters.setEuro}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All standards</SelectItem>
                  {EURO_LIST.map((e) => (
                    <SelectItem key={e} value={e}>
                      {e}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Axle Configuration">
              <Select value={filters.axle} onValueChange={filters.setAxle}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All axles</SelectItem>
                  {AXLE_LIST.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Separator />
            <RangeField
              label="Year"
              value={filters.yearRange}
              min={2015}
              max={2024}
              step={1}
              format={(v) => v.toString()}
              onChange={(v) => filters.setYearRange(v as [number, number])}
            />
            <RangeField
              label="Mileage (km)"
              value={filters.mileageRange}
              min={0}
              max={1_500_000}
              step={10_000}
              format={(v) => (v / 1000).toFixed(0) + "k"}
              onChange={(v) => filters.setMileageRange(v as [number, number])}
            />
            <RangeField
              label="Price (€)"
              value={filters.priceRange}
              min={0}
              max={200_000}
              step={1000}
              format={(v) => "€" + (v / 1000).toFixed(0) + "k"}
              onChange={(v) => filters.setPriceRange(v as [number, number])}
            />
            <Button variant="outline" size="sm" className="w-full" onClick={filters.reset}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset filters
            </Button>

            <Separator />

            <div className="space-y-2">
              <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Saved searches
              </Label>
              <div className="flex gap-1.5">
                <Input
                  placeholder="Name this search…"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSave()}
                  className="h-8 text-xs"
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 shrink-0"
                  disabled={!searchName.trim()}
                  onClick={handleSave}
                  aria-label="Save current search"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                </Button>
              </div>
              {savedSearches.searches.length > 0 && (
                <div className="space-y-1">
                  {savedSearches.searches.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-1.5 rounded-md border px-2 py-1"
                    >
                      <button
                        type="button"
                        className="flex-1 truncate text-left text-xs hover:text-primary"
                        onClick={() => savedSearches.apply(s, filters)}
                      >
                        {s.name}
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete saved search ${s.name}`}
                        className="text-muted-foreground hover:text-destructive"
                        onClick={() => savedSearches.remove(s.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

export function RangeField({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: [number, number];
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {label}
        </Label>
        <span className="font-mono text-[11px] text-foreground/80">
          {format(value[0])} – {format(value[1])}
        </span>
      </div>
      <Slider value={value} min={min} max={max} step={step} onValueChange={onChange} />
    </div>
  );
}
