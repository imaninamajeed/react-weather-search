"use client";

import { catchError, type ErrorInfo } from "next/error";
import type { ReactNode } from "react";
import { OfflineArt } from "@/components/shared/illustrations";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";

interface ForecastBoundaryProps {
  /** The place's name and subtitle, for a page whose title needs the forecast (the Forecast tab's
   *  hero). Leave out where the page's title already stands outside the boundary. */
  name?: string;
  subtitle?: string;
  /** Map, Save and Set as Home: they don't need the forecast, so an outage doesn't take them away. */
  actions?: ReactNode;
}

function Fallback({ name, subtitle, actions }: ForecastBoundaryProps, { retry }: ErrorInfo) {
  const t = useMessages();
  const text = t.states.error;
  return (
    <div className="flex flex-col gap-4">
      {/* The page is still this place's: its name stays the heading, as when the forecast loads. */}
      {name && (
        <header>
          <h1 id="place-title" className="font-heading text-4xl sm:text-5xl">
            {name}
          </h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          {actions && <div className="mt-4">{actions}</div>}
        </header>
      )}
      <section
        role="alert"
        aria-labelledby="forecast-error-title"
        className="flex flex-col items-start gap-4 rounded-4xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:gap-6"
      >
        {/* Not ErrorArt: a storm cloud where the forecast should be reads as a forecast. */}
        <OfflineArt className="h-24 shrink-0" />
        <div className="flex flex-col items-start gap-2">
          <h2 id="forecast-error-title" className="font-heading text-2xl">
            {text.title}
          </h2>
          <p className="text-muted-foreground">{text.body}</p>
          <Button className="mt-2" onClick={() => retry()}>
            {t.common.tryAgain}
          </Button>
        </div>
      </section>
    </div>
  );
}

/**
 * Catches a forecast outage on a place's page, so the page keeps the place (its name, its tabs above
 * and its buttons) instead of becoming the app's error screen. Built on catchError so notFound() and
 * redirect() thrown inside still reach Next.js.
 */
export const ForecastBoundary = catchError(Fallback);
