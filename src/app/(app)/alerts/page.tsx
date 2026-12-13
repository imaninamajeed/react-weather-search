import type { Metadata } from "next";
import { Suspense } from "react";
import { parseAlertsShown } from "@/components/alerts/alerts-filter";
import { AlertsView } from "@/components/alerts/alerts-view";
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
      <Skeleton className="h-8 w-28 shrink-0 rounded-full" />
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
 * source note keep their place, and the alerts scroll between them. The `h1` comes with the content
 * (visible above the severity tabs, or for assistive tech only when the banner is the heading), so
 * the loading state carries a hidden one.
 */
export default function AlertsPage(props: PageProps<"/alerts">) {
  return (
    <main
      data-wide
      data-screen
      id="main"
      className="mx-auto flex min-h-0 w-full max-w-(--page-max) flex-1 flex-col px-4 pt-2 pb-2 md:pt-4 md:pb-4"
    >
      <Suspense
        fallback={
          <>
            <h1 className="sr-only">
              <Text id="nav.alerts" />
            </h1>
            <AlertsSkeleton />
          </>
        }
      >
        <AlertsContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
