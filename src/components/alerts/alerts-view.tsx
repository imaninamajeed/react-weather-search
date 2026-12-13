import { IconAlertTriangle, IconArrowRight, IconHome, IconShieldCheck } from "@tabler/icons-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AlertList } from "@/components/alerts/alert-list";
import { loadAlerts } from "@/components/alerts/load-alerts";
import { SourceNote } from "@/components/alerts/source-note";
import { Button } from "@/components/ui/button";
import { CardDescription, CardTitle } from "@/components/ui/card";
import { compareBySeverity } from "@/lib/alerts/describe";
import { formatPlaceSubtitle } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { placeHref, type Place } from "@/lib/places";
import { cn } from "@/lib/utils";
import type { Units } from "@/lib/weather/types";
import { AlertsFilter, type AlertsShown } from "./alerts-filter";
import { AlertsSummary } from "./alerts-summary";
import { PlaceAlertsCard } from "./place-alerts-card";
import { ReadingAlertsDialog } from "./reading-alerts-dialog";

/** Staggers a section's arrival, as on the dashboard; position only, and not at all with reduced motion. */
const rise = (index: number) => ({ "--i": index }) as CSSProperties;

/**
 * Every alert for every location you follow, grouped by place. The page is one screen: what heads it
 * and the note of what was checked stay put, and the alerts scroll in the room between them, however
 * many there are.
 *
 * With alerts to show, the head is a small "Alerts" heading and the tabs (all, each severity, and
 * official warnings only), whose counts are the summary. With none, it is the sky
 * banner instead: all clear, nothing found, or couldn't check. What the labels mean waits behind a
 * button, so the list itself carries nothing but the alerts.
 */
export async function AlertsView({
  places,
  homeKey,
  units,
  shown,
}: {
  places: Place[];
  homeKey: string;
  units: Units;
  shown: AlertsShown;
}) {
  const [{ entries, failed, sources }, { t }] = await Promise.all([loadAlerts(places), getI18n()]);
  const text = t.alerts.view;

  const everyAlert = entries.flatMap((entry) => entry.alerts);
  const warnings = everyAlert.filter((a) => a.severity === "warning").length;
  const advisories = everyAlert.length - warnings;
  const official = everyAlert.filter((a) => a.source !== "forecast").length;
  const none = everyAlert.length === 0;

  // Most serious first: within a place, and between places (most warnings). The sort
  // is stable, so places that tie stay in the order you follow them, home first.
  const warningCount = (alerts: { severity: string }[]) =>
    alerts.filter((a) => a.severity === "warning").length;
  const groups = entries
    .map((entry) => ({
      ...entry,
      alerts: entry.alerts
        .filter((a) =>
          shown === "all"
            ? true
            : shown === "official"
              ? a.source !== "forecast"
              : (a.severity === "warning") === (shown === "warnings"),
        )
        .toSorted(compareBySeverity),
    }))
    .filter((entry) => entry.alerts.length > 0)
    .toSorted((a, b) => warningCount(b.alerts) - warningCount(a.alerts));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {none ? (
        <>
          <h1 className="sr-only">{t.nav.alerts}</h1>
          <div className="rise shrink-0" style={rise(0)}>
            <AlertsSummary
              places={places.length}
              failed={failed}
              incomplete={failed > 0 || sources.some((source) => source.status === "unavailable")}
              checked={entries.map((entry) => entry.place)}
            />
          </div>
          <div className="rise flex shrink-0" style={rise(1)}>
            <ReadingAlertsDialog className="ml-auto" />
          </div>
        </>
      ) : (
        // The title has a row to itself, at the size of the app's other page titles, with the help
        // button at its far end. The tabs follow on their own row with clear air between, so the
        // page's name reads as a title and never as part of the filter.
        <div
          className="rise flex shrink-0 flex-col gap-4 pt-1 pb-1 sm:gap-5 sm:pt-2"
          style={rise(0)}
        >
          <div className="flex items-end gap-3">
            <h1 className="font-heading text-4xl leading-[0.95] sm:text-5xl">{t.nav.alerts}</h1>
            <ReadingAlertsDialog className="ml-auto" />
          </div>
          <AlertsFilter
            shown={shown}
            warnings={warnings}
            advisories={advisories}
            official={official}
          />
        </div>
      )}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        {groups.length === 0 ? (
          // With no alerts at all the banner already says so; only an empty tab needs a word here.
          !none && (
            <div
              className="rise flex flex-wrap items-center gap-x-3 gap-y-2 rounded-3xl border border-border px-4 py-3"
              style={rise(2)}
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"
              >
                <IconShieldCheck className="size-4" />
              </span>
              <p className="text-sm">
                <span className="font-medium">
                  {text.empty[shown === "all" ? "warnings" : shown].title}
                </span>{" "}
                <span className="text-muted-foreground">
                  {text.empty[shown === "all" ? "warnings" : shown].detail}
                </span>
              </p>
              <Button asChild variant="outline" size="sm" className="ml-auto">
                <Link href="/alerts">
                  {text.allAlerts}
                  <IconArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          )
        ) : (
          // The one part of the page that scrolls. Cards flow into balanced columns and pack under
          // one another, so places with one alert and places with ten sit together without gaps; one
          // place stays one wide column. It keeps a useful height, so a very short window scrolls
          // the page as a last resort instead of squeezing the list to nothing.
          <div
            role="region"
            aria-label={text.list}
            tabIndex={0}
            className="-mx-1 min-h-44 flex-1 overflow-y-auto overscroll-contain rounded-4xl px-1 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div
              className={cn(
                "gap-4",
                groups.length > 1 && "md:columns-2",
                groups.length > 2 && "2xl:columns-3",
              )}
            >
              {groups.map(({ place, alerts, now }, index) => (
                <section
                  key={place.key}
                  aria-labelledby={`alerts-${place.key}`}
                  className="rise mb-4 break-inside-avoid last:mb-0"
                  style={rise(index + 2)}
                >
                  <PlaceAlertsCard
                    name={place.name}
                    header={
                      <>
                        <CardTitle
                          id={`alerts-${place.key}`}
                          role="heading"
                          aria-level={2}
                          className="text-2xl leading-tight"
                        >
                          <Link
                            href={placeHref(place)}
                            className="underline decoration-transparent decoration-2 underline-offset-4 transition-colors hover:decoration-primary"
                          >
                            {place.name}
                          </Link>
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1.5">
                          {place.key === homeKey && (
                            <IconHome aria-hidden="true" className="size-3.5" />
                          )}
                          {[
                            place.key === homeKey && t.dashboard.hero.home,
                            formatPlaceSubtitle(place),
                            text.count(alerts.length),
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </CardDescription>
                      </>
                    }
                  >
                    <AlertList alerts={alerts} units={units} now={now} limit={10} />
                  </PlaceAlertsCard>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>

      <aside
        aria-label={text.about}
        className="rise flex shrink-0 flex-col gap-3 text-sm empty:hidden"
        style={rise(groups.length + 2)}
      >
        {(failed > 0 || sources.length > 0) && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 px-1">
            {failed > 0 && (
              <p className="flex items-center gap-2 font-medium">
                <IconAlertTriangle aria-hidden="true" className="size-4 shrink-0 text-warning" />
                {t.dashboard.overview.couldntCheck(failed)}
              </p>
            )}
            {sources.length > 0 && (
              <div className="[&_p]:mt-0">
                <SourceNote sources={sources} />
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
