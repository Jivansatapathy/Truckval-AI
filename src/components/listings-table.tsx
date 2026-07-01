import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown, ExternalLink, Star } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { Listing } from "@/lib/truck-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useWatchlist } from "@/hooks/use-watchlist";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const fmtEur = (n: number) =>
  new Intl.NumberFormat("en-EU", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(n);
const fmtKm = (n: number) => new Intl.NumberFormat("en-EU").format(n) + " km";

export const MAX_COMPARE = 3;

export function ListingsTable({
  data,
  selected,
  onToggleSelect,
}: {
  data: Listing[];
  selected?: Set<string>;
  onToggleSelect?: (vin: string) => void;
}) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "price", desc: true }]);
  const watchlist = useWatchlist();

  const columns = useMemo<ColumnDef<Listing>[]>(
    () => [
      {
        id: "watch",
        header: "",
        cell: ({ row }) => {
          const vin = row.original.vin;
          const saved = watchlist.isSaved(vin);
          return (
            <button
              type="button"
              aria-label={saved ? `Remove ${vin} from watchlist` : `Add ${vin} to watchlist`}
              onClick={(e) => {
                e.stopPropagation();
                watchlist.toggle(vin);
              }}
              className="text-muted-foreground hover:text-primary"
            >
              <Star className={cn("h-4 w-4", saved && "fill-primary text-primary")} />
            </button>
          );
        },
      } satisfies ColumnDef<Listing>,
      ...(onToggleSelect
        ? [
            {
              id: "select",
              header: "",
              cell: ({ row }: { row: { original: Listing } }) => {
                const vin = row.original.vin;
                const isSelected = selected?.has(vin) ?? false;
                const atLimit = (selected?.size ?? 0) >= MAX_COMPARE && !isSelected;
                return (
                  <Checkbox
                    checked={isSelected}
                    disabled={atLimit}
                    aria-label={`Select ${vin} for comparison`}
                    onClick={(e) => e.stopPropagation()}
                    onCheckedChange={() => onToggleSelect(vin)}
                  />
                );
              },
            } satisfies ColumnDef<Listing>,
          ]
        : []),
      {
        accessorKey: "vin",
        header: "VIN",
        cell: ({ getValue }) => (
          <span className="font-mono text-[11px] text-muted-foreground">
            {String(getValue()).slice(0, 10)}…
          </span>
        ),
      },
      { accessorKey: "make", header: "Make" },
      { accessorKey: "model", header: "Model" },
      {
        accessorKey: "year",
        header: "Year",
        cell: ({ getValue }) => <span className="font-mono tabular">{String(getValue())}</span>,
      },
      {
        accessorKey: "mileage",
        header: "Mileage",
        cell: ({ getValue }) => (
          <span className="font-mono tabular">{fmtKm(getValue() as number)}</span>
        ),
      },
      {
        accessorKey: "euroStandard",
        header: "Euro",
        cell: ({ getValue }) => (
          <Badge variant="outline" className="font-mono text-[10px]">
            {String(getValue())}
          </Badge>
        ),
      },
      {
        accessorKey: "horsepower",
        header: "HP",
        cell: ({ getValue }) => <span className="font-mono tabular">{String(getValue())}</span>,
      },
      {
        accessorKey: "axleConfig",
        header: "Axle",
        cell: ({ getValue }) => <span className="font-mono">{String(getValue())}</span>,
      },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ getValue }) => (
          <span className="font-mono font-semibold tabular text-primary">
            {fmtEur(getValue() as number)}
          </span>
        ),
      },
      { accessorKey: "country", header: "Country" },
      {
        accessorKey: "dealer",
        header: "Dealer",
        cell: ({ getValue }) => (
          <span className="text-xs text-muted-foreground">{String(getValue())}</span>
        ),
      },
      {
        accessorKey: "registrationDate",
        header: "Registered",
        cell: ({ getValue }) => (
          <span className="font-mono text-xs tabular">{String(getValue())}</span>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Link
            to="/truck/$vin"
            params={{ vin: row.original.vin }}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:border-primary hover:text-primary"
            onClick={(e) => e.stopPropagation()}
          >
            View <ExternalLink className="h-3 w-3" />
          </Link>
        ),
      },
    ],
    [selected, onToggleSelect, watchlist],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 10 } },
  });
  const navigate = useNavigate();
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="border-b bg-muted/40 hover:bg-muted/40">
                {hg.headers.map((h) => {
                  const sorted = h.column.getIsSorted();
                  return (
                    <TableHead
                      key={h.id}
                      className="h-9 whitespace-nowrap text-[10px] uppercase tracking-wider"
                    >
                      {h.isPlaceholder ? null : (
                        <button
                          type="button"
                          onClick={h.column.getToggleSortingHandler()}
                          className="inline-flex items-center gap-1 hover:text-foreground"
                        >
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          {sorted === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : sorted === "desc" ? (
                            <ArrowDown className="h-3 w-3" />
                          ) : (
                            <ArrowUpDown className="h-3 w-3 opacity-40" />
                          )}
                        </button>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  No listings match the current filters.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className="cursor-pointer border-b last:border-0 hover:bg-muted/30"
                  onClick={() => navigate({ to: "/truck/$vin", params: { vin: row.original.vin } })}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2.5 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-mono">
          Page {table.getState().pagination.pageIndex + 1} of {Math.max(1, table.getPageCount())}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
