import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconChartLine,
  IconChevronDown,
  IconClock,
  IconExternalLink,
  IconShieldCheck,
} from "@tabler/icons-react";
import { describeAlert } from "@/lib/alerts/describe";
import type { WeatherAlert } from "@/lib/alerts/types";
import type { Units } from "@/lib/weather/types";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

interface AlertItemProps {
  alert: WeatherAlert;
  units: Units;
  /** The place's current local time, to phrase "until…" and "today/tomorrow" correctly. */
  now: string;
}

/**
 * One fact on an alert's line, with a hairline before it in the gap. The line clips at its left
 * edge, so the hairline of a fact that starts a line (the first, or one that wrapped) falls outside
 * and is never left dangling at either end of a line.
 */
const fact =
  "relative inline-flex items-center gap-1 before:absolute before:top-1/2 before:-left-2 before:h-3 before:w-px before:-translate-y-1/2 before:bg-border";

/**
 * One title and one line of facts: how serious, who says so, and when. A flat row, split from its
 * neighbours by the list's hairlines, so it sits cleanly inside whatever card holds it. Severity is carried by icon +
 * word + colour, never colour alone, and the colour stays on the icon so a long list is not a wall of
 * red and amber.
 * Official warnings are visibly distinct from our own forecast signals (the source in the facts line,
 * and a full notice to open) so nobody mistakes one for the other.
 */
export async function AlertItem({ alert, units, now }: AlertItemProps) {
  const { locale, t } = await getI18n();
  const description = describeAlert(alert, units, now, locale);
  const isWarning = alert.severity === "warning";
  const Icon = isWarning ? IconAlertOctagon : IconAlertTriangle;
  const official = alert.source !== "forecast";
  const SourceIcon = official ? IconShieldCheck : IconChartLine;

  return (
    <li className="flex gap-4 py-5">
      <span
        aria-hidden="true"
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-full",
          isWarning ? "bg-warning text-warning-foreground" : "bg-advisory text-advisory-foreground",
        )}
      >
        <Icon className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="font-heading text-lg leading-tight font-medium">{description.title}</p>

        <ul className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 overflow-hidden text-sm text-muted-foreground">
          <li
            className={`${fact} font-heading text-xs font-semibold tracking-[0.08em] text-foreground uppercase`}
          >
            {isWarning ? t.common.warning : t.common.advisory}
          </li>
          <li className={fact}>
            <SourceIcon aria-hidden="true" className="size-3.5 shrink-0" />
            {official ? t.alerts.item.official(alert.issuer) : t.alerts.item.forecastSignal}
          </li>
          <li className={fact}>
            <IconClock aria-hidden="true" className="size-3.5 shrink-0" />
            {description.when}
          </li>
        </ul>

        {description.detail && <p className="mt-2.5">{description.detail}</p>}
        {description.advice && (
          <p className="mt-1 text-sm text-muted-foreground">{description.advice}</p>
        )}

        {alert.source !== "forecast" && (
          <details className="group mt-3 text-sm">
            <summary
              data-touch-target
              className="inline-flex cursor-pointer items-center gap-1 rounded-full font-medium select-none"
            >
              {t.alerts.item.fullNotice}
              <IconChevronDown
                aria-hidden="true"
                className="size-4 transition-transform group-open:rotate-180"
              />
            </summary>
            <div className="mt-3 space-y-2 rounded-2xl bg-muted/60 p-3.5">
              {alert.summary && <p className="font-medium">{alert.summary}</p>}
              <p className="whitespace-pre-line text-muted-foreground">{alert.text}</p>
              {alert.instruction && <p className="whitespace-pre-line">{alert.instruction}</p>}
              <a
                href={alert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-border underline-offset-4 hover:text-foreground"
              >
                {t.alerts.item.source(alert.issuer)}
                <IconExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
                <span className="sr-only">{t.alerts.item.opensInNewTab}</span>
              </a>
            </div>
          </details>
        )}
      </div>
    </li>
  );
}
