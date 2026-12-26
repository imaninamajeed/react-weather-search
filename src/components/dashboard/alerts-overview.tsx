import { IconAlertOctagon, IconAlertTriangle, IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import { loadAlerts } from "@/components/alerts/load-alerts";
import { RetryAlertsButton } from "@/components/alerts/retry-alerts-button";
import { SourceNote } from "@/components/alerts/source-note";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { compareBySeverity, describeAlert } from "@/lib/alerts/describe";
import { alertsSignature } from "@/lib/alerts/dismissed";
import { getI18n } from "@/lib/i18n/server";
import { placeHref, type Place } from "@/lib/places";
import { cn } from "@/lib/utils";
import type { Units } from "@/lib/weather/types";
import { AlertsInfo } from "./alerts-info";
import { DismissibleAlerts } from "./dismissible-alerts";

/** How many alerts the dashboard shows; the full list lives on /alerts. */
const SUMMARY_LIMIT = 2;

/**
 * The dashboard's Alerts, there only when there is something to say. With nothing active and every
 * check done it renders nothing: a row at the top of every visit to say nothing is wrong is noise. If
 * nothing was found but a feed or a place could not be checked, it is a single line that says so, as
 * silence would then read as an all-clear. With alerts it is a banner tinted by the most serious one:
 * how many of each kind, the two most important as chips (each a link to its place, serious ones
 * first) and a "+N more", and the way to the rest. It has a close button that remembers what you
 * have seen (see lib/alerts/dismissed). What was checked, and anything that could not be, is behind
 * a small info button. The full notices, the detail and the per-place grouping all live on /alerts.
 */
export async function AlertsOverview({
  places,
  units,
  dismissed,
}: {
  places: Place[];
  units: Units;
  /** The signature of the alerts last dismissed (from the cookie), if any. */
  dismissed?: string;
}) {
  const [{ entries, failed, sources }, { locale, t }] = await Promise.all([
    loadAlerts(places),
    getI18n(),
  ]);
  const text = t.dashboard.overview;

  const all = entries
    .flatMap(({ place, alerts, now }) => alerts.map((alert) => ({ alert, place, now })))
    // Most serious first, whoever issued it: the headline counts warnings first, so the chips do too.
    .sort((a, b) => compareBySeverity(a.alert, b.alert));
  const shown = all.slice(0, SUMMARY_LIMIT);
  const signature = alertsSignature(all.map(({ alert, place }) => `${place.key}:${alert.id}`));
  const allAlerts = (
    // On a phone only the arrow shows, so the count beside it keeps to one line; the name stays
    // for a screen reader.
    <Button asChild variant="outline" size="sm" className="shrink-0 max-sm:size-8 max-sm:px-0">
      <Link href="/alerts">
        <span className="max-sm:sr-only">{text.allAlerts}</span>
        <IconArrowRight aria-hidden="true" />
      </Link>
    </Button>
  );
  const failedNote = failed > 0 && (
    <p className="flex items-center gap-1.5 font-medium">
      <IconAlertTriangle aria-hidden="true" className="size-3.5 shrink-0 text-warning" />
      {text.couldntCheck(failed)}
    </p>
  );
  const sourceNote = sources.length > 0 && (
    <div className="[&_p]:mt-0">
      <SourceNote sources={sources} />
    </div>
  );
  // Whether silence (or the list) can be trusted: a feed that was down is not an all-clear.
  const checkFailed = failed > 0 || sources.some((source) => source.status === "unavailable");

  if (all.length === 0) {
    // Nothing active and everything checked: nothing to say, so no row.
    if (!checkFailed) return null;
    return (
      <section
        aria-labelledby="alerts-title"
        className="flex min-h-13 items-center gap-3 rounded-3xl border border-border px-4 py-2"
      >
        <h2 id="alerts-title" className="sr-only">
          {t.dashboard.alerts}
        </h2>
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-warning/10 text-warning"
        >
          <IconAlertTriangle className="size-4" />
        </span>
        <p className="min-w-0 flex-1 text-sm">
          <span className="font-medium">{text.unchecked}</span>{" "}
          <span className="text-muted-foreground">{text.uncheckedDetail}</span>
        </p>
        {/* The row already says a check failed, so the info button is the plain "what was checked";
            the other is the way to check again. */}
        <div className="flex shrink-0 items-center gap-2">
          <AlertsInfo warn={false}>
            {sourceNote}
            {failedNote}
          </AlertsInfo>
          <RetryAlertsButton compact />
        </div>
      </section>
    );
  }

  // Closed by you, and nothing has changed since: leave it out.
  if (dismissed === signature) return null;

  const warnings = all.filter(({ alert }) => alert.severity === "warning").length;
  const advisories = all.length - warnings;
  const hasWarning = warnings > 0;
  const SeverityIcon = hasWarning ? IconAlertOctagon : IconAlertTriangle;
  // "1 warning and 2 advisories": what the most serious thing is comes first.
  const headline = [
    warnings > 0 && t.common.warnings(warnings),
    advisories > 0 && t.common.advisories(advisories),
  ]
    .filter(Boolean)
    .join(text.and);
  // Where, for a phone, which has no room for the chips that name each place: the most serious
  // first, so a first visit's warnings read as the example city's, not yours.
  const where = [...new Set(all.map(({ place }) => place.name))];
  const whereLabel =
    where.length <= 2 ? where.join(text.and) : text.andMore(where[0], where.length - 1);

  return (
    <section aria-labelledby="alerts-title">
      <h2 id="alerts-title" className="sr-only">
        {t.dashboard.alerts}
      </h2>
      <DismissibleAlerts signature={signature}>
        {/* Tinted by the most serious alert, so it is read before the forecast it sits above. On a
            phone it sits right against the hero, so it is a slim strip there (no glow, no pulse,
            body type): the colour and the icon carry the severity, and home keeps the screen. */}
        <Card
          size="sm"
          className={cn(
            "min-h-13 justify-center gap-0 py-0 max-sm:min-h-11",
            hasWarning
              ? "bg-warning/10 ring-warning/40 sm:shadow-[0_0_40px_-16px_var(--warning)]"
              : "bg-advisory/15 ring-advisory/50",
          )}
        >
          {/* One line at every width: how many, the chips that fit (none on a phone, one below lg,
              two from there), and the way to the rest. Nothing wraps; a long title is cut short. */}
          <CardContent className="flex items-center gap-x-4 py-2 pr-12 max-sm:gap-x-2 max-sm:py-1.5">
            {/* How serious, and how many. */}
            <div className="flex min-w-0 items-center gap-3 max-sm:flex-1 max-sm:gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "relative grid size-8 shrink-0 place-items-center rounded-full max-sm:size-6",
                  hasWarning
                    ? "bg-warning text-warning-foreground"
                    : "bg-advisory text-advisory-foreground",
                )}
              >
                {hasWarning && (
                  <span className="absolute inset-0 rounded-full bg-warning/50 motion-safe:animate-ping max-sm:hidden" />
                )}
                <SeverityIcon className="relative size-4 max-sm:size-3.5" />
              </span>
              <p className="min-w-0 truncate">
                <span className="sr-only">{text.activeAlerts}</span>
                <span className="font-heading text-lg leading-tight font-medium whitespace-nowrap max-sm:block max-sm:truncate max-sm:font-sans max-sm:text-sm">
                  {headline}
                </span>
                <span className="block truncate text-xs text-muted-foreground sm:hidden">
                  {whereLabel}
                </span>
              </p>
            </div>

            {/* What and where: each a link to its place. When it ends is in the tooltip. */}
            <ul className="flex min-w-0 flex-1 items-center gap-2 max-sm:hidden max-lg:[&>li:nth-child(2):has(a)]:hidden">
              {shown.map(({ alert, place, now }) => {
                const description = describeAlert(alert, units, now, locale);
                const isWarning = alert.severity === "warning";
                const Icon = isWarning ? IconAlertOctagon : IconAlertTriangle;
                return (
                  <li key={`${place.key}:${alert.id}`} className="min-w-0 shrink">
                    <Link
                      data-touch-target
                      href={placeHref(place)}
                      title={description.when}
                      className="flex items-center gap-1.5 rounded-full border border-border bg-background/70 py-1 pr-3 pl-2 text-sm transition-colors hover:bg-background dark:bg-background/40 dark:hover:bg-background/60"
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-3.5 shrink-0",
                          isWarning
                            ? "text-warning"
                            : "text-advisory-foreground dark:text-advisory",
                        )}
                      />
                      <span className="sr-only">
                        {isWarning ? t.common.warning : t.common.advisory}:{" "}
                      </span>
                      <span className="truncate font-medium">{description.title}</span>
                      <Separator
                        orientation="vertical"
                        className="h-3.5 data-vertical:self-center"
                      />
                      <span className="truncate text-muted-foreground">{place.name}</span>
                      <span className="sr-only">, {description.when}</span>
                    </Link>
                  </li>
                );
              })}
              {all.length > shown.length && (
                <li className="text-sm whitespace-nowrap text-muted-foreground">
                  {t.common.more(all.length - shown.length)}
                </li>
              )}
            </ul>

            {/* The way to the rest; what was checked only when a check failed. */}
            <div className="flex shrink-0 items-center gap-1">
              {checkFailed && (
                <AlertsInfo warn>
                  {sourceNote}
                  {failedNote}
                </AlertsInfo>
              )}
              {allAlerts}
            </div>
          </CardContent>
        </Card>
      </DismissibleAlerts>
    </section>
  );
}
