import type { ReactNode } from "react";
import { sceneFor, SkyPanel } from "@/components/shared/sky-panel";
import { WeatherIcon } from "@/components/shared/weather-icon";
import { formatPlaceSubtitle, formatWeekdayClock } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { Place } from "@/lib/places";
import { cn } from "@/lib/utils";
import {
  compassPoint,
  convertTemperature,
  formatPrecipitation,
  formatSpeed,
  formatTemperature,
} from "@/lib/units";
import { describeWeather } from "@/lib/weather/codes";
import { summarizeToday } from "@/lib/weather/summary";
import type { Forecast, Units } from "@/lib/weather/types";

interface PlaceHeroProps {
  place: Place;
  forecast: Forecast;
  units: Units;
  /** Badges and buttons, top right. */
  actions?: ReactNode;
  /** The dashboard owns the page's h1, so its hero heading is an h2. */
  headingLevel?: 1 | 2;
  className?: string;
}

/**
 * The opening panel of a place's forecast, painted with the sky over the place right now (see
 * SkyPanel): its gradient, drifting clouds, rain or stars behind, and the condition's illustrated
 * icon beside the temperature. Text sits straight on the sky in the sky's own ink. Beneath it, the
 * day's four numbers (feels like, high / low, rain, wind). The hours are the page's next section,
 * so the hero doesn't repeat them.
 */
export async function PlaceHero({
  place,
  forecast,
  units,
  actions,
  headingLevel = 1,
  className,
}: PlaceHeroProps) {
  const { locale, t } = await getI18n();
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const { current } = forecast;
  const today = forecast.daily[0];
  const weather = describeWeather(current.weatherCode, current.isDay, locale);
  const temperature = Math.round(convertTemperature(current.temperature, units));

  return (
    <SkyPanel
      as="header"
      scene={sceneFor(forecast)}
      className={cn("fit:flex fit:flex-col", className)}
    >
      {/* Where and when, with the weather beside it: on a phone the number sits next to the name,
          not under it, so the alerts below are on the first screen (DESIGN.md, "Content order").
          The fit column is too narrow for that, so there they stack. */}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-4 p-5 sm:p-6 md:gap-x-8 md:p-10 fit:grid-cols-1 fit:gap-y-3 fit:p-4 fit:pb-3">
        <div>
          <p className="label-caps">{formatWeekdayClock(current.time, locale)}</p>
          <Heading
            id="place-title"
            className="mt-2 font-heading text-4xl leading-[0.95] wrap-break-word sm:text-5xl md:mt-3 md:text-6xl lg:text-7xl fit:text-5xl"
          >
            {place.name}
          </Heading>
          <p className="mt-2 text-muted-foreground">{formatPlaceSubtitle(place)}</p>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 md:gap-5">
          <WeatherIcon
            name={weather.icon}
            animated
            className="size-12 drop-shadow-lg sm:size-16 md:size-24 lg:size-28 fit:size-20"
          />
          <div>
            <p className="font-heading text-6xl leading-none font-medium tracking-tight md:text-8xl lg:text-9xl fit:text-6xl">
              <span className="sr-only">
                {units === "metric"
                  ? t.common.degreesCelsius(temperature)
                  : t.common.degreesFahrenheit(temperature)}
              </span>
              <span aria-hidden="true">
                {temperature}
                <span className="align-top text-2xl font-normal text-muted-foreground md:text-4xl lg:text-5xl fit:text-3xl">
                  {units === "metric" ? "°C" : "°F"}
                </span>
              </span>
            </p>
            <p className="mt-1 sm:text-lg">{weather.label}</p>
          </div>
        </div>

        <p className="col-span-full max-w-prose text-balance sm:text-lg fit:line-clamp-2 fit:text-base">
          {summarizeToday(forecast, units, locale)}
        </p>
        {/* Under the weather they belong to, never above it (DESIGN.md, "Content order"). */}
        {actions && <div className="col-span-full">{actions}</div>}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border bg-background px-5 py-4 sm:px-6 md:px-10 fit:gap-y-2 fit:px-4">
        <Stat
          label={t.place.hero.feelsLike}
          value={formatTemperature(current.apparentTemperature, units)}
        />
        <Stat
          label={t.place.hero.highLow}
          value={`${formatTemperature(today.temperatureMax, units)} / ${formatTemperature(today.temperatureMin, units)}`}
        />
        <Stat
          label={t.place.hero.rainToday}
          value={`${today.precipitationProbabilityMax}%`}
          detail={formatPrecipitation(today.precipitationSum, units)}
        />
        <Stat
          label={t.place.hero.wind}
          value={formatSpeed(current.windSpeed, units)}
          detail={t.place.hero.from(compassPoint(current.windDirection, locale))}
        />
      </dl>
    </SkyPanel>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <div>
      <dt className="label-caps">{label}</dt>
      <dd className="mt-1 text-xl font-medium">
        {value}
        {/* Beside the number, a line saved on a phone; it wraps under when the column is narrow. */}
        {detail && (
          <span className="ml-2 inline-block text-sm font-normal text-muted-foreground">
            {detail}
          </span>
        )}
      </dd>
    </div>
  );
}
