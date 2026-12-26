import {
  IconArrowRight,
  IconCalendarWeek,
  IconDroplet,
  IconMap,
  IconMapPin,
} from "@tabler/icons-react";
import Link from "next/link";
import { sceneFor, SkyPanel } from "@/components/shared/sky-panel";
import { WeatherIcon } from "@/components/shared/weather-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatHour, formatPlaceSubtitle, formatWeekdayClock } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { placeHref, type Place } from "@/lib/places";
import { convertTemperature, formatSpeed, formatTemperature } from "@/lib/units";
import { cn } from "@/lib/utils";
import { describeWeather, isPrecipitation } from "@/lib/weather/codes";
import { summarizeToday } from "@/lib/weather/summary";
import type { Forecast, Units } from "@/lib/weather/types";
import { HourTrace, RAIN_FROM } from "./hour-trace";

/** How many hours a phone shows, side by side without a swipe. */
const PHONE_HOURS = 6;

/**
 * The dashboard's one focus: home, now, painted with the sky over it (sunny, golden, starry, wet,
 * stormy…). The place and what it is doing sit on the left; the temperature, its illustrated
 * condition and the day's four numbers (feels like, high / low, rain, wind) on the right; and the
 * next 24 hours are traced beneath (see HourTrace). A phone keeps the same grid, so the numbers sit
 * under the temperature beside the place, then the summary and the link onward: the weather comes
 * before the navigation. Text sits
 * straight on the sky, whose ink is chosen for contrast (see SkyPanel). From md, where the sidebar
 * lists the other places, it is the whole dashboard: it fills the height the page gives it, the trace
 * at its foot showing all 24 hours without a swipe from a 1366 px laptop up.
 */
export async function DashboardHero({
  place,
  forecast,
  units,
  example = false,
  compact = false,
}: {
  place: Place;
  forecast: Forecast;
  units: Units;
  /** No home chosen yet: this is the default city, so it is badged "Example". */
  example?: boolean;
  /** A shorter trace, for when the first-run prompt shares the screen with the hero. */
  compact?: boolean;
}) {
  const { locale, t } = await getI18n();
  const { current } = forecast;
  const today = forecast.daily[0];
  const weather = describeWeather(current.weatherCode, current.isDay, locale);
  const temperature = Math.round(convertTemperature(current.temperature, units));
  const href = placeHref(place);
  const feelsLike = `${t.place.hero.feelsLike} ${formatTemperature(current.apparentTemperature, units)}`;
  const highLow = `${t.common.high} ${formatTemperature(today.temperatureMax, units)} / ${t.common.low} ${formatTemperature(today.temperatureMin, units)}`;
  const rainToday = `${t.place.hero.rainToday} ${today.precipitationProbabilityMax}%`;
  const wind = `${t.place.hero.wind} ${formatSpeed(current.windSpeed, units)}`;

  return (
    <SkyPanel as="header" scene={sceneFor(forecast)} className="flex h-full flex-col">
      {/* One grid at every width: the place and its temperature share the first row, the summary and
          the links onward follow. A phone keeps the same order, with one way on: the other links
          are a tap away. */}
      <div className="grid flex-1 grid-cols-[minmax(0,1fr)_auto] content-center items-center gap-x-4 gap-y-3 p-5 sm:gap-y-4 sm:p-6 lg:gap-x-8 shorter:gap-y-2 shorter:p-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            {/* Home needs no label on your own dashboard; a city you did not choose does. */}
            {example && (
              <Badge variant="secondary">
                <IconMapPin aria-hidden="true" />
                {t.dashboard.hero.example}
              </Badge>
            )}
            {/* Home's own day and time; the offset is on its forecast page. */}
            <p className="label-caps">{formatWeekdayClock(current.time, locale)}</p>
          </div>

          <h2
            id="place-title"
            className="mt-2 font-heading text-3xl leading-none sm:mt-3 sm:text-5xl sm:leading-[0.95] lg:text-6xl 2xl:text-8xl"
          >
            <Link
              href={href}
              className="underline decoration-transparent decoration-2 underline-offset-8 transition-colors hover:decoration-current"
            >
              {place.name}
            </Link>
          </h2>
          <p className="mt-1 text-muted-foreground max-sm:truncate max-sm:text-sm sm:mt-2 2xl:mt-3 2xl:text-xl">
            {formatPlaceSubtitle(place)}
          </p>
        </div>

        {/* On a phone the icon sits beside the number, not halfway down the numbers under it. */}
        <div className="flex items-center gap-2 max-sm:items-start sm:row-span-3 sm:gap-5">
          <WeatherIcon
            name={weather.icon}
            animated
            className="size-12 drop-shadow-lg max-sm:mt-1.5 sm:size-24 2xl:size-40"
          />
          <div>
            <p className="font-heading text-6xl leading-none font-medium tracking-tight sm:text-8xl 2xl:text-[10rem]">
              <span className="sr-only">
                {units === "metric"
                  ? t.common.degreesCelsius(temperature)
                  : t.common.degreesFahrenheit(temperature)}
              </span>
              <span aria-hidden="true">
                {temperature}
                <span className="align-top text-xl font-normal text-muted-foreground sm:text-4xl 2xl:text-6xl">
                  {units === "metric" ? "°C" : "°F"}
                </span>
              </span>
            </p>
            {/* The condition and the day's four numbers, at every width. On a phone they wrap in the
                narrow column beside the place rather than widen it. Feels like is what the
                summary's "hot and humid" is read from, so the words have their number. */}
            <div className="max-sm:max-w-36 shortest:sr-only">
              <p className="mt-1 leading-snug sm:mt-2 sm:text-lg 2xl:text-2xl">{weather.label}</p>
              <ul className="mt-0.5 text-sm text-muted-foreground tabular-nums sm:mt-1 2xl:text-base">
                <li>{feelsLike}</li>
                <li>{highLow}</li>
                <li>{rainToday}</li>
                <li>{wind}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className={cn("max-sm:col-span-2", compact && "short:hidden")}>
          <p className="max-w-prose text-lg leading-snug text-balance sm:leading-normal 2xl:text-2xl">
            {summarizeToday(forecast, units, locale)}
          </p>
        </div>

        <div
          className={cn(
            "flex flex-wrap items-center gap-2 max-sm:col-span-2 shortest:hidden",
            // Beside the first-run prompt the example city gives its button up sooner.
            compact && "short:hidden",
          )}
        >
          {/* The outlook is on the forecast page and the map is a tab, so a phone keeps one button. */}
          <Button asChild>
            <Link href={href}>
              {t.dashboard.hero.fullForecast}
              <IconArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="max-sm:hidden">
            <Link href={`${href}/outlook`}>
              <IconCalendarWeek aria-hidden="true" />
              {t.dashboard.hero.outlook}
            </Link>
          </Button>
          <Button asChild variant="outline" className="max-sm:hidden">
            <Link
              href={`/map?place=${encodeURIComponent(place.key)}`}
              aria-label={t.dashboard.hero.mapFor(place.name)}
            >
              <IconMap aria-hidden="true" />
              {t.dashboard.hero.map}
            </Link>
          </Button>
        </div>
      </div>

      {/* A phone gets the next six hours as plain columns: no swipe, and short enough for one screen. */}
      <ol
        aria-label={t.dashboard.nextHours(PHONE_HOURS)}
        className={cn(
          // A short phone gives the hours up first: they are one tap away on the forecast.
          "grid grid-cols-6 border-t border-border px-2 py-3 sm:hidden shorter:hidden",
          // The first-run prompt needs the room on a phone.
          compact && "hidden",
        )}
      >
        {forecast.hourly.slice(0, PHONE_HOURS).map((hour, index) => {
          const now = index === 0;
          const code = now ? current.weatherCode : hour.weatherCode;
          const hourWeather = describeWeather(code, now ? current.isDay : hour.isDay, locale);
          const rain = hour.precipitationProbability;
          return (
            <li key={hour.time} className="flex flex-col items-center">
              <span className="label-caps">
                {now ? t.common.now : formatHour(hour.time, locale)}
              </span>
              <WeatherIcon name={hourWeather.icon} className="mt-1 size-6" />
              <span className="sr-only">{hourWeather.label}</span>
              <span className="tnum mt-0.5 leading-5 font-medium">
                {formatTemperature(now ? current.temperature : hour.temperature, units)}
              </span>
              <span className="tnum inline-flex min-h-4 items-center gap-0.5 text-xs text-muted-foreground">
                {(rain >= RAIN_FROM || isPrecipitation(code)) && (
                  <>
                    <IconDroplet aria-hidden="true" className="size-3 text-sky-accent" />
                    {rain}%<span className="sr-only"> {t.place.daily.chanceOfRain}</span>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ol>

      <div className={cn("border-t border-border px-4 py-4 max-sm:hidden", compact && "py-2")}>
        <HourTrace
          forecast={forecast}
          units={units}
          tone="glass"
          hours={24}
          dense
          compact={compact}
          bleed="-mx-4 px-4"
        />
      </div>
    </SkyPanel>
  );
}
