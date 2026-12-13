"use client";

import { IconChevronDown } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useMessages } from "@/lib/i18n/client";

/**
 * One location's card on the alerts page, with a button in its header that folds the alerts away
 * and brings them back. The page's list scrolls inside one screen, so folding a place you have read
 * brings the next one into view. Cards start open: an alert is never hidden until you hide it. The
 * header (name and count) and the alerts are rendered on the server and passed in.
 */
export function PlaceAlertsCard({
  name,
  header,
  children,
}: {
  /** The place's name, for the button's label. */
  name: string;
  header: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const text = useMessages().alerts.view;
  return (
    <Collapsible open={open} onOpenChange={setOpen} asChild>
      <Card>
        <CardHeader className="gap-1">
          {header}
          <CardAction>
            <CollapsibleTrigger asChild>
              <Button
                data-touch-target
                variant="ghost"
                size="icon"
                aria-label={open ? text.collapse(name) : text.expand(name)}
              >
                <IconChevronDown
                  aria-hidden="true"
                  className={open ? "rotate-180 transition-transform" : "transition-transform"}
                />
              </Button>
            </CollapsibleTrigger>
          </CardAction>
        </CardHeader>
        <CollapsibleContent>
          <CardContent>{children}</CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
