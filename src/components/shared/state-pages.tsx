"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { OpenSearchButton } from "@/components/dashboard/open-search-button";
import { NotFoundArt, OfflineArt } from "@/components/shared/illustrations";
import { StateScreen } from "@/components/shared/state-screen";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";

/** The not-found and offline pages' content. Both are prerendered, so the language is filled in by the browser. */
export function NotFoundState() {
  const t = useMessages();
  // A missing place and a mistyped address are different mistakes, and only one is about a location.
  const isPlace = usePathname().startsWith("/place/");
  return (
    <StateScreen
      art={<NotFoundArt />}
      label="404"
      title={isPlace ? t.states.notFound.title : t.states.notFound.pageTitle}
      actions={
        <>
          <OpenSearchButton label={t.states.notFound.search} />
          <Button asChild variant="outline">
            <Link href="/dashboard">{t.states.error.backToDashboard}</Link>
          </Button>
        </>
      }
    >
      <p>{isPlace ? t.states.notFound.body : t.states.notFound.pageBody}</p>
    </StateScreen>
  );
}

export function OfflineState() {
  const t = useMessages();
  return (
    <StateScreen
      art={<OfflineArt />}
      label={t.states.offline.label}
      title={t.states.offline.title}
      actions={
        <>
          <Button onClick={() => window.location.reload()}>{t.states.offline.retry}</Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">{t.states.offline.back}</Link>
          </Button>
        </>
      }
    >
      <p>{t.states.offline.body}</p>
    </StateScreen>
  );
}
