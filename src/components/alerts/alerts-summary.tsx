import { IconCheck } from "@tabler/icons-react";
import Link from "next/link";
import { AllClearArt, OfflineArt } from "@/components/shared/illustrations";
import { getI18n } from "@/lib/i18n/server";
import { placeHref, type Place } from "@/lib/places";
import { RetryAlertsButton } from "./retry-alerts-button";

interface AlertsSummaryProps {
  places: number;
  /** Places whose alerts couldn't be loaded, so an empty page is not read as "all clear". */
  failed: number;
  /** A feed was down or a place failed: what is shown may be missing something. */
  incomplete: boolean;
  /** The places that were checked, listed when everything is clear. */
  checked: Place[];
}

/**
 * What the alerts page says when there is nothing to list, in the room the list would take, laid out
 * like StateScreen (art above the words on a phone, beside them from md up): all clear, with the
 * places that were checked as links to them; nothing found in what could be reached; or nothing
 * could be checked. The last two are never an all-clear, so they offer to check again.
 */
export async function AlertsSummary({ places, failed, incomplete, checked }: AlertsSummaryProps) {
  const { t } = await getI18n();
  const text = t.alerts.summary;
  const unchecked = failed >= places;
  const clear = !incomplete;
  const placesLabel = places === 1 ? text.yourLocation : text.yourLocations(places);

  return (
    <section
      id="alerts-summary"
      aria-labelledby="alerts-summary-title"
      className="flex flex-1 flex-col items-start justify-center gap-6 py-6 md:flex-row md:items-center md:justify-start md:gap-12 md:px-6"
    >
      <div className="shrink-0 [&>svg]:h-28 md:[&>svg]:h-40">
        {clear ? <AllClearArt /> : <OfflineArt />}
      </div>
      <div className="flex flex-col items-start gap-3">
        <h2 id="alerts-summary-title" className="font-heading text-3xl sm:text-4xl">
          {unchecked ? text.couldntCheck : clear ? text.allClear : text.noneFound}
        </h2>
        <p className="max-w-prose text-muted-foreground">
          {unchecked ? text.unavailable : clear ? text.noActive(placesLabel) : text.incomplete}
        </p>

        {clear && checked.length > 0 && (
          <ul aria-label={text.locationsChecked} className="mt-2 flex flex-wrap gap-2">
            {checked.map((place) => (
              <li key={place.key}>
                <Link
                  data-touch-target
                  href={placeHref(place)}
                  className="flex items-center gap-1.5 rounded-full py-1 pr-3 pl-1.5 text-sm font-medium ring-1 ring-border transition-colors hover:bg-muted"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-5 place-items-center rounded-full bg-primary/10 text-primary"
                  >
                    <IconCheck className="size-3" stroke={3} />
                  </span>
                  {place.name}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {!clear && <RetryAlertsButton className="mt-2" />}
      </div>
    </section>
  );
}
