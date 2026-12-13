import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense, type CSSProperties } from "react";
import { SectionBoundary } from "@/components/shared/section-boundary";
import { Skeleton } from "@/components/ui/skeleton";
import { DISMISSED_COOKIE } from "@/lib/alerts/dismissed";
import { getForecast } from "@/lib/open-meteo/forecast";
import type { Place } from "@/lib/places";
import { getI18n } from "@/lib/i18n/server";
import { getPreferences } from "@/lib/preferences";
import { hasChosenHome, homePlace } from "@/lib/preferences-core";
import { cn } from "@/lib/utils";
import type { Units } from "@/lib/weather/types";
import { AddPlaceTile } from "./add-place-tile";
import { AlertsOverview } from "./alerts-overview";
import { DashboardHero } from "./dashboard-hero";
import { Onboarding } from "./onboarding";

// getForecast is cached, so the hero, the insights and the chart share one upstream call while
// each streams in (and can fail) on its own.
async function Hero({
  place,
  units,
  example,
  compact,
}: {
  place: Place;
  units: Units;
  example: boolean;
  compact: boolean;
}) {
  const forecast = await getForecast(place.latitude, place.longitude);
  return (
    <DashboardHero
      place={{ ...place, timezone: place.timezone ?? forecast.timezone }}
      forecast={forecast}
      units={units}
      example={example}
      compact={compact}
    />
  );
}

function HeroSkeleton() {
  return (
    <Skeleton aria-hidden="true" className="h-full min-h-48 w-full rounded-4xl sm:min-h-[26rem]" />
  );
}

/** Staggers a section's arrival; position only, and not at all with reduced motion. */
const rise = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * The personalised landing page, built to be read in one glance and to fit one screen at any size:
 * anything you need to know across your locations (the alerts banner), then home right now, whose
 * hero fills the rest. The other places you follow are not repeated here: the sidebar (from md) and
 * the Locations page list them, and the banner names any that needs attention. The only thing that
 * can follow the hero is a prompt: the first-run one, or the nudge to follow a second place.
 * Managing and comparing places lives on /places.
 */
export async function Dashboard({ searchParams }: { searchParams: Promise<{ manage?: string }> }) {
  const [preferences, params, { t }] = await Promise.all([
    getPreferences(),
    searchParams,
    getI18n(),
  ]);
  const text = t.dashboard;
  // Manage mode used to be a dashboard query; it is a page of its own now.
  if (params.manage) redirect("/places");

  const { units, places } = preferences;
  const home = homePlace(preferences);
  // Home is the hero; the others only matter here for the alerts banner and the prompts.
  const others = places.filter((place) => place.key !== home.key);
  const followed = [home, ...others];
  // The alerts you closed and haven't changed since: no banner.
  const dismissed = (await cookies()).get(DISMISSED_COOKIE)?.value;

  return (
    <div className="flex flex-1 flex-col gap-2.5 sm:gap-3">
      <h1 className="sr-only">{text.title}</h1>

      {/* No placeholder: most visits have no alerts, and a row that flashes in and out is worse than
          one that arrives. Hidden while it holds nothing, so it leaves no gap above the forecast. */}
      <div className="rise [&:not(:has(>:not(template)))]:hidden" style={rise(0)}>
        <SectionBoundary title={text.alerts}>
          <Suspense fallback={null}>
            <AlertsOverview places={followed} units={units} dismissed={dismissed} />
          </Suspense>
        </SectionBoundary>
      </div>

      {/* It takes whatever height the screen has left, so the page is one full screen and home is
          what fills it. */}
      <div className="rise grid min-w-0 flex-1" style={rise(1)}>
        <SectionBoundary title={text.homeForecast}>
          <Suspense fallback={<HeroSkeleton />}>
            <Hero
              place={home}
              units={units}
              example={!hasChosenHome(preferences)}
              // The first-run prompt below shares the screen, so the trace gives up some height.
              compact={places.length === 0}
            />
          </Suspense>
        </SectionBoundary>
      </div>

      {/* The two prompts the rest of the app does not make: nothing saved yet, and only home saved.
          Once you follow a second place there is nothing under the hero. */}
      {others.length === 0 && (
        <div
          className={cn(
            "rise min-w-0",
            // On the shortest phones the nudge gives way to home; the first-run prompt stays.
            places.length > 0 && "shortest:hidden",
          )}
          style={rise(2)}
        >
          {places.length === 0 ? <Onboarding /> : <AddPlaceTile description={text.onlyHome} />}
        </div>
      )}
    </div>
  );
}
