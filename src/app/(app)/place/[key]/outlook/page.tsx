import type { Metadata } from "next";
import { Suspense } from "react";
import { ConfidencePanel } from "@/components/place/confidence-panel";
import { DailyList } from "@/components/place/daily-list";
import { ForecastBoundary } from "@/components/place/forecast-boundary";
import { OutlookDaily } from "@/components/place/outlook-daily";
import { PlaceNav } from "@/components/place/place-nav";
import { SubpageHeader } from "@/components/place/subpage-header";
import { SectionCard } from "@/components/shared/section-card";
import { SectionBoundary } from "@/components/shared/section-boundary";
import { OutlookSkeleton, RowsSkeleton } from "@/components/shared/skeletons";
import { getI18n } from "@/lib/i18n/server";
import { getForecast } from "@/lib/open-meteo/forecast";
import type { Place } from "@/lib/places";
import { getPreferences } from "@/lib/preferences";
import { lookupPlace, resolvePlace } from "@/lib/resolve-place";
import type { Units } from "@/lib/weather/types";

export async function generateMetadata({
  params,
}: PageProps<"/place/[key]/outlook">): Promise<Metadata> {
  const { key } = await params;
  const place = await lookupPlace(key);
  return { title: place ? `${place.name} 14-Day Outlook` : "Location Not Found" };
}

async function OutlookSections({ place, units }: { place: Place; units: Units }) {
  const [forecast, { t }] = await Promise.all([
    getForecast(place.latitude, place.longitude),
    getI18n(),
  ]);
  const text = t.place.outlook;

  return (
    // At fit the confidence card keeps its own height rather than stretching to the list's.
    <div className="contents fit:grid fit:grid-cols-12 fit:items-start fit:gap-3">
      <SectionCard id="daily" title={text.daily} className="fit:col-span-5">
        {/* The list renders immediately; the model-agreement column joins it when that fetch lands. */}
        <Suspense fallback={<DailyList forecast={forecast} units={units} />}>
          <OutlookDaily forecast={forecast} units={units} />
        </Suspense>
      </SectionCard>

      <SectionCard id="confidence" title={text.confidence} className="fit:col-span-7">
        <SectionBoundary title={text.confidence}>
          <Suspense fallback={<RowsSkeleton rows={3} />}>
            <ConfidencePanel
              latitude={forecast.latitude}
              longitude={forecast.longitude}
              units={units}
              today={forecast.daily[0].date}
            />
          </Suspense>
        </SectionBoundary>
      </SectionCard>
    </div>
  );
}

async function OutlookRoute({ params }: Pick<PageProps<"/place/[key]/outlook">, "params">) {
  const { key } = await params;
  const [place, { units }] = await Promise.all([resolvePlace(key, "/outlook"), getPreferences()]);

  return (
    <div className="flex flex-col gap-4 fit:gap-3">
      <SubpageHeader place={place} />
      {/* An outage keeps the place's title and tabs, with the reason and Try Again below them. */}
      <ForecastBoundary>
        <OutlookSections place={place} units={units} />
      </ForecastBoundary>
    </div>
  );
}

async function Nav({ params }: Pick<PageProps<"/place/[key]/outlook">, "params">) {
  const { key } = await params;
  const place = await lookupPlace(key);
  return place ? <PlaceNav placeKey={place.key} current="outlook" /> : null;
}

export default function OutlookPage(props: PageProps<"/place/[key]/outlook">) {
  return (
    <main
      data-wide
      id="main"
      className="mx-auto w-full max-w-(--page-max) flex-1 px-4 pt-2 pb-8 md:pt-4 fit:pb-3"
    >
      {/* The same frame as the Forecast tab's, so the tabs stay put when switching views. */}
      <div className="flex flex-col gap-4 fit:gap-2">
        <Suspense fallback={null}>
          <Nav params={props.params} />
        </Suspense>
        <Suspense fallback={<OutlookSkeleton />}>
          <OutlookRoute params={props.params} />
        </Suspense>
      </div>
    </main>
  );
}
