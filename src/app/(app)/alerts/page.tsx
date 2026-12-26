import type { Metadata } from "next";
import { Suspense } from "react";
import { parseAlertsShown } from "@/components/alerts/alerts-filter";
import { AlertsView } from "@/components/alerts/alerts-view";
import { ReadingAlertsDialog } from "@/components/alerts/reading-alerts-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/lib/i18n/text";
import { getPreferences } from "@/lib/preferences";
import { hasChosenHome, homePlace } from "@/lib/preferences-core";

export const metadata: Metadata = {
  title: "Alerts",
  description: "Official warnings and forecast signals for every location you follow.",
};

async function AlertsContent({ searchParams }: Pick<PageProps<"/alerts">, "searchParams">) {
  const [preferences, params] = await Promise.all([getPreferences(), searchParams]);
  const home = homePlace(preferences);
  const places = [home, ...preferences.places.filter((place) => place.key !== home.key)];

  return (
    <AlertsView
      places={places}
      // Until a home is chosen the first place is the default city: an example, not marked as home.
      homeKey={hasChosenHome(preferences) ? home.key : ""}
      units={preferences.units}
      shown={parseAlertsShown(params.show)}
    />
  );
}

function AlertsSkeleton() {
  return (
    <div aria-hidden="true" className="flex min-h-0 flex-1 flex-col gap-3">
      <Skeleton className="h-10 w-80 max-w-full shrink-0 rounded-full" />
      <div className="grid min-h-0 flex-1 grid-cols-[repeat(auto-fit,minmax(min(100%,28rem),1fr))] gap-4">
        <Skeleton className="h-full rounded-4xl" />
        <Skeleton className="h-full rounded-4xl max-md:hidden" />
      </div>
    </div>
  );
}

/**
 * One screen: `data-screen` holds the page to the viewport (see the app layout), its head and the
 * source note keep their place, and the alerts scroll between them. The title and what the labels
 * mean are the same whatever the alerts are, so they are in the static shell and show at once; the
 * tabs and the list (or AlertsSummary, with nothing to list) stream in under them. The title has a
 * row to itself at the size of the app's other page titles, with clear air before the tabs, so it
 * reads as the page's name and never as part of the filter.
 */
export default function AlertsPage(props: PageProps<"/alerts">) {
  return (
    <main
      data-wide
      data-screen
      id="main"
      className="mx-auto flex min-h-0 w-full max-w-(--page-max) flex-1 flex-col gap-4 px-4 pt-2 pb-2 sm:gap-5 md:pt-4 md:pb-4"
    >
      <div className="flex shrink-0 items-end gap-3 pt-1 sm:pt-2">
        <h1 className="font-heading text-4xl leading-[0.95] sm:text-5xl">
          <Text id="nav.alerts" />
        </h1>
        <ReadingAlertsDialog className="ml-auto" />
      </div>
      <Suspense fallback={<AlertsSkeleton />}>
        <AlertsContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
