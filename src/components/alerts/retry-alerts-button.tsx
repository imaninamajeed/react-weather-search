"use client";

import { IconLoader, IconRefresh } from "@tabler/icons-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { useMessages } from "@/lib/i18n/client";

/**
 * Checks the alerts again without a full reload: the page is rendered again on the server, where
 * anything that answered before comes from the cache and anything that failed is asked again.
 */
export function RetryAlertsButton({ className }: { className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const t = useMessages();
  return (
    <Button
      variant="outline"
      size="sm"
      className={className}
      disabled={pending}
      onClick={() => startTransition(() => router.refresh())}
    >
      {pending ? (
        <IconLoader aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
      ) : (
        <IconRefresh aria-hidden="true" />
      )}
      {pending ? t.alerts.summary.checking : t.common.tryAgain}
    </Button>
  );
}
