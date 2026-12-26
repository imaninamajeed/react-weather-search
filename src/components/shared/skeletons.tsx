"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useMessages } from "@/lib/i18n/client";

export function HeroSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-4xl border border-border bg-card p-6 md:p-10">
      <Skeleton className="h-3 w-40" />
      <Skeleton className="mt-4 h-14 w-2/3 max-w-md" />
      <Skeleton className="mt-3 h-4 w-48" />
      <Skeleton className="mt-8 h-5 w-full max-w-md" />
    </div>
  );
}

/** A place sub-page's plain title: its name and where it is (see SubpageHeader). */
function TitleSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-wrap items-end gap-x-4 gap-y-2 pt-1 sm:pt-2">
      <Skeleton className="h-9 w-56 sm:h-12" />
      <Skeleton className="h-4 w-36" />
    </div>
  );
}

export function ChartSkeleton() {
  return <Skeleton aria-hidden="true" className="h-64 w-full" />;
}

export function RowsSkeleton({ rows = 7 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-9 w-full" />
      ))}
    </div>
  );
}

export function TileSkeleton() {
  return <Skeleton aria-hidden="true" className="h-32 w-full rounded-3xl" />;
}

export function OutlookSkeleton() {
  const t = useMessages();
  return (
    <div role="status" aria-label={t.place.outlook.loading} className="space-y-6">
      <TitleSkeleton />
      <RowsSkeleton />
    </div>
  );
}

export function HistorySkeleton() {
  const t = useMessages();
  return (
    <div role="status" aria-label={t.place.history.loading} className="space-y-6">
      <TitleSkeleton />
      <ChartSkeleton />
      <RowsSkeleton rows={3} />
    </div>
  );
}

export function PlaceSkeleton() {
  const t = useMessages();
  return (
    <div role="status" aria-label={t.states.loadingForecast} className="space-y-4">
      <HeroSkeleton />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-40 rounded-4xl" />
        ))}
      </div>
      <Skeleton className="h-96 rounded-4xl" />
    </div>
  );
}
