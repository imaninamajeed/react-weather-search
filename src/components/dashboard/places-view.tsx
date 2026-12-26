import { Suspense } from "react";
import { SectionBoundary } from "@/components/shared/section-boundary";
import { SectionCard } from "@/components/shared/section-card";
import { Skeleton } from "@/components/ui/skeleton";
import { getI18n } from "@/lib/i18n/server";
import { getPreferences } from "@/lib/preferences";
import { hasChosenHome, homePlace } from "@/lib/preferences-core";
import { Onboarding } from "./onboarding";
import { HomeCard } from "./home-card";
import { PlacesTabs } from "./places-tabs";
import { SavedGrid } from "./saved-grid";
import { SavedLayoutMenu } from "./saved-layout-menu";
import { SavedTile } from "./saved-tile";
import { WeekAheadTable } from "./week-ahead-table";

/**
 * The locations you follow, as two tabs in the Alerts page's calm layout: Home, a hero card for the one
 * location the dashboard leads with, and Saved Locations, the others as square tiles you can reorder and open for their seven days.
 * Management (reorder, set home, remove) is always on, in each card's menu, so there is no
 * "manage mode". Home is not in the reorderable list, so nothing can be dropped above it.
 */
export async function PlacesView() {
  const [preferences, { t }] = await Promise.all([getPreferences(), getI18n()]);
  const { units, places } = preferences;
  const text = t.dashboard.view;
  const home = homePlace(preferences);
  const homeSaved = places.some((place) => place.key === home.key);
  const others = places.filter((place) => place.key !== home.key);

  return (
    <PlacesTabs
      homeLabel={text.homeTab}
      savedLabel={text.savedTab}
      savedCount={others.length}
      savedAction={others.length > 1 ? <SavedLayoutMenu /> : null}
      home={
        <div className="flex flex-col gap-3">
          {/* The card's "Example" badge says what this is; this line says how to change it. */}
          {!hasChosenHome(preferences) && (
            <p className="px-1 text-sm text-muted-foreground">{text.exampleHome(home.name)}</p>
          )}
          {/* A home that is only the default city is not saved, so it has nothing to reorder or remove. */}
          <Suspense
            fallback={<Skeleton aria-hidden="true" className="h-[30rem] w-full rounded-4xl" />}
          >
            <HomeCard
              place={home}
              units={units}
              manage={homeSaved ? { isFirst: true, isLast: true } : undefined}
              example={!homeSaved}
            />
          </Suspense>
        </div>
      }
      saved={
        others.length === 0 ? (
          places.length === 0 ? (
            <Onboarding />
          ) : (
            <p className="rounded-3xl border border-dashed border-border p-6 text-muted-foreground">
              {t.dashboard.onlyHome}
            </p>
          )
        ) : (
          <div className="flex flex-col gap-4 fit:gap-3">
            <SavedGrid
              items={others.map((place, index) => ({
                key: place.key,
                name: place.name,
                node: (
                  <Suspense
                    fallback={
                      <Skeleton aria-hidden="true" className="aspect-square w-full rounded-4xl" />
                    }
                  >
                    <SavedTile
                      place={place}
                      units={units}
                      manage={{ isFirst: index === 0, isLast: index === others.length - 1 }}
                    />
                  </Suspense>
                ),
              }))}
            />
            {/* The comparison in plain sight: the tiles keep theirs behind a hover or a tap, which
                nobody finds unprompted. */}
            <SectionCard id="week-ahead" title={text.weekAhead}>
              <SectionBoundary title={text.weekAhead}>
                <Suspense
                  fallback={<Skeleton aria-hidden="true" className="h-48 w-full rounded-2xl" />}
                >
                  <WeekAheadTable
                    places={[home, ...others]}
                    units={units}
                    homeKey={homeSaved ? home.key : ""}
                  />
                </Suspense>
              </SectionBoundary>
            </SectionCard>
            <p className="px-1 text-xs text-muted-foreground">{text.note}</p>
          </div>
        )
      }
    />
  );
}
