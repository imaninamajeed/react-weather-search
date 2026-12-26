import type { Metadata } from "next";
import { Suspense } from "react";
import { BackToPlace } from "@/components/map/back-to-place";
import { ReadingMapDialog } from "@/components/map/reading-map-dialog";
import { WeatherMap, type MapPlace } from "@/components/map/weather-map";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/lib/i18n/text";
import { getRadarFrames } from "@/lib/radar";
import { getPreferences } from "@/lib/preferences";
import { homePlace } from "@/lib/preferences-core";
import { lookupPlace } from "@/lib/resolve-place";

export const metadata: Metadata = {
  title: "Map",
  description:
    "Live rain radar with your saved locations. Click anywhere for the weather at that spot.",
};

async function MapContent({ searchParams }: Pick<PageProps<"/map">, "searchParams">) {
  const [preferences, params] = await Promise.all([getPreferences(), searchParams]);
  const home = homePlace(preferences);
  // `?place=<key>` opens the map on that place (a link from each place page), even if it isn't saved.
  const focusKey = typeof params.place === "string" ? params.place : null;
  const focus = focusKey ? await lookupPlace(focusKey) : null;
  const places = [...(focus ? [focus] : []), home, ...preferences.places].filter(
    (place, index, all) => all.findIndex((other) => other.key === place.key) === index,
  );

  // The radar is the only thing that can fail here, and it cannot break the map.
  const radar = await getRadarFrames().catch((error: unknown) => {
    console.error("radar unavailable", error);
    return null;
  });

  const markers: MapPlace[] = places.map((place) => ({
    key: place.key,
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    isHome: place.key === home.key,
  }));

  return (
    <WeatherMap
      // Remount when the places or units change, since the map is created once.
      key={`${preferences.units}:${focus?.key ?? ""}:${markers.map((marker) => marker.key).join(",")}`}
      places={markers}
      radar={radar && radar.frames.length > 0 ? radar : null}
      units={preferences.units}
      center={{
        latitude: (focus ?? home).latitude,
        longitude: (focus ?? home).longitude,
      }}
      focused={focus !== null}
    />
  );
}

/**
 * One screen, as on the Alerts page: `data-screen` holds the page to the viewport (see the app
 * layout), the title row and the radar controls keep their place, and the map takes all the height
 * between them. The title is the page's name with the legend's button at its far end; a way back to
 * a place's forecast sits above it when the map was opened from one.
 */
export default function MapPage(props: PageProps<"/map">) {
  return (
    <main
      data-wide
      data-screen
      id="main"
      className="mx-auto flex min-h-0 w-full max-w-(--page-max) flex-1 flex-col gap-3 px-4 pt-2 pb-2 md:pt-4 md:pb-4"
    >
      <div className="flex shrink-0 flex-col gap-2 pt-1 sm:pt-2">
        <Suspense fallback={null}>
          <BackToPlace searchParams={props.searchParams} />
        </Suspense>
        <div className="flex items-end gap-3">
          <h1 className="font-heading text-4xl leading-[0.95] sm:text-5xl">
            <Text id="nav.map" />
          </h1>
          <ReadingMapDialog className="ml-auto" />
        </div>
      </div>
      <Suspense
        fallback={<Skeleton aria-hidden="true" className="min-h-72 w-full flex-1 rounded-xl" />}
      >
        <MapContent searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
