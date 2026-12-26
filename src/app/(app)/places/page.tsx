import type { Metadata } from "next";
import { Suspense } from "react";
import { OpenSearchButton } from "@/components/dashboard/open-search-button";
import { PlacesView } from "@/components/dashboard/places-view";
import { RowsSkeleton } from "@/components/shared/skeletons";
import { Text } from "@/lib/i18n/text";

export const metadata: Metadata = {
  title: "Locations",
  description: "Manage the locations you follow and compare the week ahead across all of them.",
};

/**
 * As on the Alerts page, the head is a plain title with the page's one action at its far end, and
 * the tabs follow on a row of their own. Neither reads the cookie, so both are in the static shell
 * and only the lists below stream in.
 */
export default function PlacesPage() {
  return (
    <main
      id="main"
      className="mx-auto w-full max-w-(--page-max) flex-1 px-4 pt-2 pb-6 md:pt-4 fit:pb-3"
    >
      <div className="flex flex-col gap-4 sm:gap-5 fit:gap-3">
        <div className="flex items-end justify-between gap-3 pt-1 sm:pt-2">
          <h1 className="font-heading text-4xl leading-[0.95] sm:text-5xl">
            <Text id="nav.locations" />
          </h1>
          <OpenSearchButton
            label={<Text id="dashboard.view.addLocation" />}
            variant="outline"
            size="sm"
          />
        </div>
        <Suspense fallback={<RowsSkeleton rows={4} />}>
          <PlacesView />
        </Suspense>
      </div>
    </main>
  );
}
