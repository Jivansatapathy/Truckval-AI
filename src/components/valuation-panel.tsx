import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Sparkles, FileText } from "lucide-react";
import { EURO_LIST, MAKES, LISTINGS, estimateValue, type EuroStandard } from "@/lib/truck-data";

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);

export function ValuationPanel() {
  const navigate = useNavigate();
  const [make, setMake] = useState("Volvo");
  const modelsForMake = useMemo(
    () => Array.from(new Set(LISTINGS.filter((l) => l.make === make).map((l) => l.model))).sort(),
    [make],
  );
  const [model, setModel] = useState(modelsForMake[0] ?? "FH");
  const [year, setYear] = useState(2020);
  const [mileage, setMileage] = useState(450_000);
  const [horsepower, setHorsepower] = useState(460);
  const [euro, setEuro] = useState<EuroStandard>("Euro 6d");

  const result = useMemo(
    () => estimateValue({ make, model, year, mileage, horsepower, euroStandard: euro }),
    [make, model, year, mileage, horsepower, euro],
  );

  // Position of estimate inside the [low, high] band
  const pct =
    result.high === result.low
      ? 50
      : Math.max(
          4,
          Math.min(96, ((result.estimated - result.low) / (result.high - result.low)) * 100),
        );

  return (
    <Card className="sticky top-4 overflow-hidden border-primary/30 bg-card">
      <div className="grid-bg absolute inset-0 opacity-40" aria-hidden />
      <div
        className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-primary/20 blur-3xl"
        aria-hidden
      />
      <CardHeader className="relative pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary/15 text-primary">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <CardTitle className="text-sm">AI Valuation</CardTitle>
            <CardDescription className="text-xs">Estimate market value from spec</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Make">
            <Select
              value={make}
              onValueChange={(v) => {
                setMake(v);
                const newModels = Array.from(
                  new Set(LISTINGS.filter((l) => l.make === v).map((l) => l.model)),
                );
                if (!newModels.includes(model)) setModel(newModels[0] ?? "");
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MAKES.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Model">
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {modelsForMake.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Year">
            <Input
              type="number"
              min={2015}
              max={2025}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="font-mono"
            />
          </Field>
          <Field label="Mileage (km)">
            <Input
              type="number"
              min={0}
              step={5000}
              value={mileage}
              onChange={(e) => setMileage(Number(e.target.value))}
              className="font-mono"
            />
          </Field>
          <Field label="Horsepower">
            <Input
              type="number"
              min={300}
              max={700}
              step={10}
              value={horsepower}
              onChange={(e) => setHorsepower(Number(e.target.value))}
              className="font-mono"
            />
          </Field>
          <Field label="Euro Standard">
            <Select value={euro} onValueChange={(v) => setEuro(v as EuroStandard)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EURO_LIST.map((e) => (
                  <SelectItem key={e} value={e}>
                    {e}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Button
          className="w-full gap-2"
          variant="default"
          onClick={() =>
            navigate({
              to: "/report",
              search: { make, model, year, mileage, horsepower, euro },
            })
          }
        >
          <FileText className="h-4 w-4" /> Generate valuation report
        </Button>

        <Separator />

        <div className="space-y-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Estimated Value
            </div>
            <div className="font-mono text-3xl font-semibold tracking-tight text-primary tabular">
              {fmtEur(result.estimated)}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-wider text-muted-foreground">Market Range</span>
              <span className="font-mono text-foreground/80">
                {fmtEur(result.low)} – {fmtEur(result.high)}
              </span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
              <div className="absolute inset-y-0 left-0 right-0 bg-gradient-to-r from-chart-3/40 via-primary/40 to-chart-2/40" />
              <div
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-md"
                style={{ left: `${pct}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px]">
              <span className="uppercase tracking-wider text-muted-foreground">
                Confidence Score
              </span>
              <span className="font-mono text-foreground/80">
                {result.confidence}% · {result.sampleSize} comps
              </span>
            </div>
            <Progress value={result.confidence} className="h-2" />
          </div>

          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Based on {result.sampleSize.toLocaleString()} comparable listings, weighted by age,
            mileage, output and emissions class. Demo model — not financial advice.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
