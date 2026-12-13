import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

/**
 * Which alerts the page lists: all of them, one severity, or only those issued by a national
 * weather service. Lives in the URL as `?show=`.
 */
export type AlertsShown = "all" | "warnings" | "advisories" | "official";

export function parseAlertsShown(value: string | string[] | undefined): AlertsShown {
  return value === "warnings" || value === "advisories" || value === "official" ? value : "all";
}

/**
 * The tabs that head the alerts page when something is active: All, Warnings, Advisories and
 * Official, each with its count, so the counts the page opens with are also the way to narrow it.
 * Links, not client tabs, because the choice is in the URL and the list is rendered on the server;
 * they are set in the same type and colours as the `Tabs` on the Locations page, so the two read as
 * one control.
 * On a phone the four share the width (each as wide as its label needs, plus an even share of what
 * is left), so every tab stays in view in one row with nothing to scroll; only if
 * they still don't fit does a label wrap its count onto a second line.
 */
export async function AlertsFilter({
  shown,
  warnings,
  advisories,
  official,
}: {
  shown: AlertsShown;
  warnings: number;
  advisories: number;
  /** Alerts from a national weather service, of either severity. */
  official: number;
}) {
  const { t } = await getI18n();
  const text = t.alerts.filter;
  const options: { value: AlertsShown; href: string; label: string }[] = [
    { value: "all", href: "/alerts", label: text.all(warnings + advisories) },
    { value: "warnings", href: "/alerts?show=warnings", label: text.warnings(warnings) },
    { value: "advisories", href: "/alerts?show=advisories", label: text.advisories(advisories) },
    { value: "official", href: "/alerts?show=official", label: text.official(official) },
  ];

  return (
    <nav
      aria-label={text.label}
      className="flex min-h-9 shrink-0 items-stretch rounded-3xl bg-muted p-1 sm:inline-flex sm:self-start sm:rounded-full"
    >
      {options.map(({ value, href, label }) => (
        <Link
          key={value}
          data-touch-target
          href={href}
          aria-current={value === shown ? "page" : undefined}
          className={cn(
            "grid flex-auto place-items-center rounded-full px-1 py-1 text-center text-sm leading-tight font-medium transition-colors sm:px-3 sm:whitespace-nowrap",
            value === shown
              ? "bg-background text-foreground dark:bg-input/30"
              : "text-foreground/60 hover:text-foreground dark:text-muted-foreground",
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
