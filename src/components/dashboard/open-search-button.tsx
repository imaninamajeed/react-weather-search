"use client";

import { IconCurrentLocation, IconSearch } from "@tabler/icons-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { LOCATE_EVENT, OPEN_SEARCH_EVENT } from "@/components/search/search-command";
import { useMessages } from "@/lib/i18n/client";

export function OpenSearchButton({
  label,
  variant = "default",
  size = "default",
}: {
  /** Text, or <Text id="…"/> where the button sits in the prerendered shell. */
  label?: ReactNode;
  variant?: "default" | "outline";
  size?: "default" | "sm";
}) {
  const t = useMessages();
  return (
    <Button
      variant={variant}
      size={size}
      onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
    >
      <IconSearch aria-hidden="true" />
      {label ?? t.dashboard.searchLocation}
    </Button>
  );
}

/** Asks the browser where you are and opens that spot's forecast (the palette shows how it went). */
export function UseMyLocationButton() {
  const t = useMessages();
  return (
    <Button variant="outline" onClick={() => window.dispatchEvent(new Event(LOCATE_EVENT))}>
      <IconCurrentLocation aria-hidden="true" />
      {t.search.useMyLocation}
    </Button>
  );
}
