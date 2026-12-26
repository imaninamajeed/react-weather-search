"use client";

import { catchError, type ErrorInfo } from "next/error";
import { OfflineArt } from "@/components/shared/illustrations";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";

function Fallback({ title }: { title: string }, { retry }: ErrorInfo) {
  const t = useMessages();
  return (
    <div role="alert" className="@container h-full min-h-28 rounded-3xl bg-muted/50 p-4">
      {/* Side by side where there's room. A failed reading's tile is too narrow for that (the row
          spilled over the next tile), so there the art sits above the words. */}
      <div className="flex h-full flex-col items-start justify-center gap-3 @xs:flex-row @xs:items-center @xs:justify-start @xs:gap-4">
        {/* Not ErrorArt: a storm cloud where the weather should be reads as a forecast. */}
        <OfflineArt className="h-12 shrink-0 @xs:h-16" />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-sm font-medium">{t.common.unavailable(title)}</p>
          <p className="text-sm text-muted-foreground">{t.common.providerDidntRespond}</p>
          <Button variant="outline" size="sm" onClick={() => retry()}>
            {t.common.tryAgain}
          </Button>
        </div>
      </div>
    </div>
  );
}

/**
 * Isolates one section's failure so a single upstream outage degrades a card, not the page.
 * Built on catchError so notFound()/redirect() thrown inside still reach Next.js.
 */
export const SectionBoundary = catchError(Fallback);
