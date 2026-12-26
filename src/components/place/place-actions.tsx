"use client";

import { IconBookmark, IconBookmarkFilled, IconHome, IconMap } from "@tabler/icons-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { removePlace, restoreHome, restorePlace, savePlace, setHome } from "@/app/actions";
import { useOnlineStatus } from "@/components/pwa/use-online-status";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";

interface PlaceActionsProps {
  placeKey: string;
  placeName: string;
  saved: boolean;
  isHome: boolean;
}

/** Save / set-home controls in the hero. Every change can be undone from its toast. */
export function PlaceActions({ placeKey, placeName, saved, isHome }: PlaceActionsProps) {
  const [pending, startTransition] = useTransition();
  const online = useOnlineStatus();
  const t = useMessages();
  const offlineHint = online ? undefined : t.place.actions.needsConnection;

  function toggleSaved() {
    startTransition(async () => {
      if (saved) {
        const result = await removePlace(placeKey);
        if (!result.ok) return void toast.error(result.error);
        toast(t.dashboard.controls.removed(placeName), {
          action: {
            label: t.common.undo,
            onClick: () => void restorePlace(placeKey, result.index, result.wasHome),
          },
        });
      } else {
        const result = await savePlace(placeKey);
        if (!result.ok) return void toast.error(result.error);
        // Undo removes it again, which also takes home back to none.
        const saved = result.home ? t.place.actions.savedAsHome : t.place.actions.saved;
        toast.success(saved(placeName), {
          action: { label: t.common.undo, onClick: () => void removePlace(placeKey) },
        });
      }
    });
  }

  function makeHome() {
    startTransition(async () => {
      const result = await setHome(placeKey);
      if (!result.ok) return void toast.error(result.error);
      toast.success(t.dashboard.controls.nowHome(placeName), {
        action: {
          label: t.common.undo,
          onClick: () => void restoreHome(placeKey, result.previousHomeKey, result.added),
        },
      });
    });
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <Button asChild variant="ghost" size="sm">
        <Link
          href={`/map?place=${encodeURIComponent(placeKey)}`}
          aria-label={t.dashboard.hero.mapFor(placeName)}
        >
          <IconMap aria-hidden="true" />
          {t.dashboard.hero.map}
        </Link>
      </Button>
      <Button
        variant="outline"
        size="sm"
        aria-pressed={saved}
        disabled={pending || !online}
        title={offlineHint}
        onClick={toggleSaved}
      >
        {saved ? <IconBookmarkFilled aria-hidden="true" /> : <IconBookmark aria-hidden="true" />}
        {saved ? t.place.actions.savedState : t.place.actions.save}
      </Button>
      {isHome ? (
        // A badge, as on the dashboard: plain grey text here read as a disabled button.
        <Badge variant="secondary">
          <IconHome aria-hidden="true" />
          {t.dashboard.hero.home}
        </Badge>
      ) : (
        <Button
          variant="ghost"
          size="sm"
          disabled={pending || !online}
          title={offlineHint}
          onClick={makeHome}
        >
          <IconHome aria-hidden="true" />
          {t.dashboard.controls.setAsHome}
        </Button>
      )}
    </div>
  );
}
