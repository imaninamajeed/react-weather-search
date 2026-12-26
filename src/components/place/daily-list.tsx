import { IconDroplets } from "@tabler/icons-react";
import { Fragment } from "react";
import { WeatherIcon } from "@/components/shared/weather-icon";
import { formatDayMonth, formatWeekday } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { temperatureColor, temperatureGradient } from "@/lib/temperature-color";
import { formatPrecipitation, formatTemperature } from "@/lib/units";
import { describeWeather } from "@/lib/weather/codes";
import type { ConfidenceLevel } from "@/lib/weather/confidence";
import type { Forecast, Units } from "@/lib/weather/types";
import { cn } from "@/lib/utils";
import { ConfidenceDots } from "./confidence-dots";

/** Beyond this many days the models drift apart too much for day-level detail to be firm. */
const FIRM_DAYS = 7;

/**
 * 14 days on one shared temperature scale, so bars are comparable down the whole list.
 * The gradient inside each bar uses the same absolute colour ramp as the rest of the app.
 */
export async function DailyList({
  forecast,
  units,
  limit,
  confidence,
}: {
  forecast: Forecast;
  units: Units;
  /** Show only the first N days (the scale still spans all of them, so bars stay comparable). */
  limit?: number;
  /** Model agreement per date; adds a confidence column for the days the models cover. */
  confidence?: Record<string, ConfidenceLevel | null>;
}) {
  const { locale, t } = await getI18n();
  const { daily, current } = forecast;
  const scaleMin = Math.floor(Math.min(...daily.map((d) => d.temperatureMin)) - 1);
  const scaleMax = Math.ceil(Math.max(...daily.map((d) => d.temperatureMax)) + 1);
  const span = scaleMax - scaleMin;
  const position = (celsius: number) => ((celsius - scaleMin) / span) * 100;

  return (
    <div className="@container/daily">
      {confidence && (
        // The rows show dots only, so the key spells the levels out once.
        <p className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="label-caps">{t.place.daily.confidenceLegend}</span>
          {(["high", "medium", "low"] as const).map((level) => (
            <span key={level} className="inline-flex items-center gap-1.5">
              <ConfidenceDots level={level} />
              {t.place.confidence.levels[level]}
            </span>
          ))}
        </p>
      )}
      <ol className="divide-y divide-border/70">
        {daily.slice(0, limit).map((day, index) => {
          const weather = describeWeather(day.weatherCode, true, locale);
          const left = position(day.temperatureMin);
          const width = Math.max(position(day.temperatureMax) - left, 2);
          return (
            <Fragment key={day.date}>
              {index === FIRM_DAYS && (
                <li className="label-caps py-3 text-center">
                  {t.place.daily.indicative(FIRM_DAYS + 1, daily.length)}
                </li>
              )}
              <li
                className={cn(
                  "grid items-center gap-x-2.5 @xl/daily:gap-x-3",
                  "py-2.5 fit:py-1.5",
                  // Below @sm the chance of rain sits under the icon, so the low-to-high bar keeps
                  // most of the row: given its own column there, the fixed columns ate all of it.
                  // From @sm it has a column; from @xl the condition's name joins it.
                  confidence
                    ? "grid-cols-[3.5rem_2.75rem_1fr_2.25rem] @sm/daily:grid-cols-[3.5rem_1.5rem_3.25rem_1fr_2.25rem] @xl/daily:grid-cols-[5.5rem_1.5rem_8rem_4rem_1fr_2.5rem]"
                    : "grid-cols-[3.5rem_2.75rem_1fr] @sm/daily:grid-cols-[3.5rem_1.5rem_3.25rem_1fr] @xl/daily:grid-cols-[5.5rem_1.5rem_8rem_4rem_1fr]",
                )}
              >
                <div>
                  <p className="text-sm font-medium">
                    {index === 0 ? t.common.today : formatWeekday(day.date, "short", locale)}
                  </p>
                  {/* The full list runs two weeks, so each weekday appears twice: there the date
                      always shows. A three-day teaser keeps it for wide cards only. */}
                  <p className={cn("label-caps", limit !== undefined && "hidden @xl/daily:block")}>
                    {formatDayMonth(day.date, locale)}
                  </p>
                </div>

                {/* One cell below @sm (icon over chance of rain); from @sm its parts take columns
                    of their own. The name stays out of the grid (sr-only) until @xl. */}
                <div className="flex flex-col items-center gap-0.5 @sm/daily:contents">
                  <WeatherIcon name={weather.icon} className="size-6" />
                  <span className="sr-only @xl/daily:not-sr-only @xl/daily:truncate @xl/daily:text-sm">
                    {weather.label}
                  </span>
                  <p
                    className="flex items-center gap-0.5 text-xs text-muted-foreground @sm/daily:gap-1 @sm/daily:text-sm"
                    title={formatPrecipitation(day.precipitationSum, units)}
                  >
                    <IconDroplets aria-hidden="true" className="size-3 @sm/daily:size-3.5" />
                    <span className="tnum">{day.precipitationProbabilityMax}%</span>
                    <span className="sr-only">{t.place.daily.chanceOfRain}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 @xl/daily:gap-3">
                  <span className="tnum w-8 text-right text-sm text-muted-foreground">
                    {formatTemperature(day.temperatureMin, units)}
                  </span>
                  <div aria-hidden="true" className="relative h-1.5 flex-1 rounded-full bg-muted">
                    <div
                      className="absolute inset-y-0 rounded-full"
                      style={{
                        left: `${left}%`,
                        width: `${width}%`,
                        backgroundImage: temperatureGradient(
                          day.temperatureMin,
                          day.temperatureMax,
                        ),
                      }}
                    />
                    {index === 0 && (
                      <span
                        className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card"
                        style={{
                          left: `${position(current.temperature)}%`,
                          backgroundColor: temperatureColor(current.temperature),
                        }}
                      />
                    )}
                  </div>
                  <span className="tnum w-8 text-sm font-medium">
                    {formatTemperature(day.temperatureMax, units)}
                  </span>
                </div>

                {confidence && (
                  <p className="flex items-center justify-end text-sm">
                    {confidence[day.date] ? (
                      <>
                        {/* Dots only: the key above names the levels, and words would take the
                            bar's room. */}
                        <ConfidenceDots level={confidence[day.date]} />
                        <span className="sr-only">
                          {t.place.daily.confidenceFor(
                            t.place.confidence.levels[confidence[day.date]!],
                          )}
                        </span>
                      </>
                    ) : index < FIRM_DAYS ? (
                      <span className="text-muted-foreground" title={t.place.daily.notRated}>
                        <span aria-hidden="true">–</span>
                        <span className="sr-only">{t.place.daily.notRated}</span>
                      </span>
                    ) : (
                      // Past the divider, which says why, a dash on every row would only repeat it.
                      <span className="sr-only">{t.place.daily.notRated}</span>
                    )}
                  </p>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}
