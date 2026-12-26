"use client";

import { IconPlus } from "@tabler/icons-react";
import Link from "next/link";
import { OPEN_SEARCH_EVENT } from "@/components/search/search-command";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/**
 * How to follow another place, as a slim row under the dashboard's hero while home is the only place
 * followed. One primary action (search, the same palette as the header and the sidebar's "+", so
 * there is a single way in) and a quiet link to the map for people who would rather find a place by
 * where it is. A short phone keeps the action and drops the explanation.
 */
export function AddPlaceTile({
  description,
  className,
}: {
  description?: string;
  className?: string;
}) {
  const t = useMessages().dashboard.addTile;
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl border border-dashed border-primary/30 bg-primary/5 px-4 py-3",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/10 text-primary"
      >
        <IconPlus className="size-4" />
      </span>
      <p className="min-w-48 flex-1 text-sm">
        <span className="font-medium">{t.followAnother}</span>{" "}
        {/* A short phone keeps the action and drops the explanation. */}
        <span className="text-muted-foreground short:hidden">{description ?? t.description}</span>
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          type="button"
          size="sm"
          onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
        >
          {t.addLocation}
        </Button>
        <Link
          data-touch-target
          href="/map"
          className={cn(
            "text-sm text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground hover:decoration-foreground",
            "short:hidden",
          )}
        >
          {t.orPickOnMap}
        </Link>
      </div>
    </div>
  );
}
