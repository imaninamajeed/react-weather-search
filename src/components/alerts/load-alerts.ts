import { getPlaceAlerts } from "@/lib/alerts";
import type { SourceStatus, WeatherAlert } from "@/lib/alerts/types";
import { withDeadline } from "@/lib/deadline";
import { getForecast } from "@/lib/open-meteo/forecast";
import type { Place } from "@/lib/places";

export interface PlaceAlertEntry {
  place: Place;
  alerts: WeatherAlert[];
  /** The place's current local time, for phrasing "until…" correctly. */
  now: string;
}

/**
 * How long a page that lists every place waits for them. A healthy answer takes well under a second;
 * a feed that is down takes 6 s to time out, then the same again on its retry. Past this, a place
 * whose forecast hasn't arrived is counted as not checked and a feed that hasn't answered as
 * unavailable, and the page says so (with a way to try again) instead of holding everything else.
 */
export const ALERTS_DEADLINE_MS = 4000;

/**
 * Alerts for every place the visitor follows. One place failing doesn't hide the rest: it is counted
 * in `failed` so the UI can say it couldn't check, instead of implying "all clear". All the places
 * share one deadline (see ALERTS_DEADLINE_MS), so the slowest of them can't hold up the page.
 */
export async function loadAlerts(places: Place[], { deadlineMs = ALERTS_DEADLINE_MS } = {}) {
  const deadline = AbortSignal.timeout(deadlineMs);
  const results = await Promise.allSettled(
    places.map(async (place): Promise<PlaceAlertEntry & { sources: SourceStatus[] }> => {
      const forecast = await withDeadline(getForecast(place.latitude, place.longitude), deadline);
      const { alerts, sources } = await getPlaceAlerts(place, forecast, { deadline });
      return { place, alerts, sources, now: forecast.current.time };
    }),
  );

  const entries = results.flatMap((result) =>
    result.status === "fulfilled" ? [result.value] : [],
  );

  // One note covering every feed consulted; a feed counts as down if it failed for any place.
  const sources = new Map<string, SourceStatus>();
  for (const { sources: list } of entries) {
    for (const source of list) {
      if (sources.get(source.id)?.status !== "unavailable") sources.set(source.id, source);
    }
  }

  return {
    entries: entries.map(({ place, alerts, now }) => ({ place, alerts, now })),
    failed: results.length - entries.length,
    sources: [...sources.values()],
  };
}
