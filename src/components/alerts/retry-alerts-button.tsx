"use client";

import { IconLoader, IconRefresh } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/**
 * Checks the alerts again without a full reload: the page is rendered again on the server, where
 * anything that answered before comes from the cache and anything that failed is asked again.
 */
export function RetryAlertsButton({
  compact = false,
  className,
}: {
  /** On a phone, the icon alone (the name stays for a screen reader), for a slim row. */
  compact?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const t = useMessages();
  return (
    <Button
      variant="outline"
      size="sm"
      className={cn(compact && "max-sm:size-8 max-sm:px-0", className)}
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? (
        <IconLoader aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
      ) : (
        <IconRefresh aria-hidden="true" />
      )}
      <span className={cn(compact && "max-sm:sr-only")}>
        {pending ? t.alerts.summary.checking : t.common.tryAgain}
      </span>
    </Button>
  );
}
