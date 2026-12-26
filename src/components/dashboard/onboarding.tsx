import Link from "next/link";
import { NoPlacesArt } from "@/components/shared/illustrations";
import { Button } from "@/components/ui/button";
import { getI18n } from "@/lib/i18n/server";
import { OpenSearchButton, UseMyLocationButton } from "./open-search-button";

export async function Onboarding() {
  const { t } = await getI18n();
  const text = t.dashboard.onboarding;
  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-muted/50 p-4 sm:flex-row sm:items-center sm:p-6 md:px-6 md:py-4">
      {/* Kept short from md, where it shares one screen with the hero above it. */}
      {/* No art on a phone: the prompt and the hero above it share one screen. */}
      <NoPlacesArt className="h-28 self-start max-sm:hidden sm:h-32 sm:self-center md:h-24" />
      <div>
        <h3 className="font-heading text-xl sm:text-2xl">{text.title}</h3>
        <p className="mt-1 max-w-prose text-sm text-muted-foreground sm:mt-2 sm:text-base md:mt-1 md:max-w-none md:text-sm shorter:hidden">
          {/* The same word as the button on a place's page, so it is easy to find. With no home
              chosen, the first place saved becomes home. */}
          {text.before}{" "}
          <strong className="font-medium text-foreground">{t.place.actions.save}</strong>{" "}
          {text.after}
        </p>
        <div className="mt-3 flex flex-wrap gap-2 sm:mt-5 md:mt-3">
          <OpenSearchButton />
          <span className="contents shortest:hidden">
            <UseMyLocationButton />
          </span>
          <Button asChild variant="ghost" className="max-sm:hidden">
            <Link href="/">{text.whatIsobarDoes}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
