import { formatPlaceSubtitle } from "@/lib/format";
import type { Place } from "@/lib/places";

/**
 * The title of a place's sub-pages (outlook, climate): the place's name and where it is, as plain
 * as the titles of Alerts and Locations. The tabs above say which view this is and each card names
 * its contents, so a banner restating them would only push the weather down a phone's screen.
 */
export function SubpageHeader({ place }: { place: Place }) {
  return (
    <header className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-1 sm:pt-2 fit:pt-0">
      <h1 className="font-heading text-4xl leading-[0.95] sm:text-5xl fit:text-4xl">
        {place.name}
      </h1>
      <p className="text-muted-foreground">{formatPlaceSubtitle(place)}</p>
    </header>
  );
}
