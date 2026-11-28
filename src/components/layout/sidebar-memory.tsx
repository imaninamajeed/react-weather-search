"use client";

import { useEffect, useRef } from "react";
import { useSidebar } from "@/components/ui/sidebar";

/** From where the sidebar appears (md) up to where the page has room for it (lg). */
const TABLET = "(min-width: 768px) and (max-width: 1023.98px)";

/**
 * The sidebar writes its open or closed state to a cookie when you toggle it. The layout is
 * prerendered, so it can't read that cookie to start collapsed; this restores it once on arrival.
 * With nothing to restore, a tablet-width screen starts on the icon rail.
 */
export function SidebarMemory() {
  const { setOpen } = useSidebar();
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const cookies = document.cookie.split("; ");
    if (cookies.includes("sidebar_state=false")) return setOpen(false);
    // No choice made yet, on a tablet-width screen: the full sidebar would take a third of it, so
    // start as the icon rail. That is a default, not a choice, so it is not remembered.
    const undecided = !cookies.some((cookie) => cookie.startsWith("sidebar_state="));
    if (undecided && window.matchMedia(TABLET).matches) {
      setOpen(false);
      document.cookie = "sidebar_state=; path=/; max-age=0";
    }
  }, [setOpen]);
  return null;
}
