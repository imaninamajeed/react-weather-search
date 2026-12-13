import { IconCheck } from "@tabler/icons-react";
import Link from "next/link";
import { AlertsNextDialog } from "@/components/alerts/alerts-next-dialog";
import { AllClearArt } from "@/components/shared/illustrations";
import { PageBanner } from "@/components/shared/page-banner";
import { getI18n } from "@/lib/i18n/server";
import { placeHref, type Place } from "@/lib/places";

interface AlertsSummaryProps {
  places: number;
  /** Places whose alerts couldn't be loaded, so an empty page is not read as "all clear". */
  failed: number;
  /** A feed was down or a place failed: what is shown may be missing something. */
  incomplete: boolean;
  /** The places that were checked, listed on the banner when everything is clear. */
  checked: Place[];
}

/**
 * The alerts page's banner (see PageBanner) for when there is nothing to list: all clear, nothing
 * found in what could be reached, or nothing could be checked. With alerts to show the page opens
 * with its severity tabs instead (see AlertsView), so the list gets the height. All clear gets a
 * clear sky, an illustration and the places that were checked; the other two a plain overcast one.
 */
export async function AlertsSummary({ places, failed, incomplete, checked }: AlertsSummaryProps) {
  const { t } = await getI18n();
  const text = t.alerts.summary;
  const unchecked = failed >= places;
  const clear = !incomplete;

  const placesLabel = places === 1 ? text.yourLocation : text.yourLocations(places);

  return (
    <PageBanner
      id="alerts-summary"
      label={text.label}
      title={unchecked ? text.couldntCheck : clear ? text.allClear : text.noneFound}
      lead={unchecked ? text.unavailable : clear ? text.noActive(placesLabel) : text.incomplete}
      palette={clear ? "clear-day" : "overcast-day"}
      aside={clear && <AllClearArt className="hidden h-36 sm:block" />}
    >
      {clear && checked.length > 0 && (
        <ul aria-label={text.locationsChecked} className="mt-6 flex flex-wrap gap-2">
          {checked.map((place) => (
            <li key={place.key}>
              <Link
                href={placeHref(place)}
                className="flex items-center gap-1.5 rounded-full bg-background py-1 pr-3 pl-1.5 text-sm font-medium ring-1 ring-border backdrop-blur transition-colors hover:bg-card"
              >
                <span
                  aria-hidden="true"
                  className="grid size-5 place-items-center rounded-full bg-card text-sky-accent"
                >
                  <IconCheck className="size-3" stroke={3} />
                </span>
                {place.name}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {clear && (
        <div className="mt-6">
          <AlertsNextDialog />
        </div>
      )}
    </PageBanner>
  );
}
