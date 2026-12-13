import { IconDroplet } from "@tabler/icons-react";
import { WeatherIcon } from "@/components/shared/weather-icon";
import { formatHour } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { formatTemperature } from "@/lib/units";
import { cn } from "@/lib/utils";
import { describeWeather, isPrecipitation } from "@/lib/weather/codes";
import type { Forecast, Units } from "@/lib/weather/types";

const HOURS = 12;
/** The vertical scale never spans less than this (°C), so a flat night reads as flat. */
const MIN_SPAN = 6;
/** Chance of rain is drawn and labelled from here up, and under any hour whose icon shows rain or
 * snow, so a wet icon never stands without its odds; below it the column stays clean. */
export const RAIN_FROM = 20;
/** Up to this many hours fit a phone-and-up strip at `min-w-2xl`; more get a column width each. */
const FIT_HOURS = 12;
/** A column's least width, in rem, when there are more than FIT_HOURS of them. */
const COLUMN_REM = 3.5;
/** The same when `dense`: the least that still keeps "12 AM" and "100%" apart from their neighbours,
 * so 24 hours fit the dashboard's hero on a 1366 px laptop without a swipe. */
const DENSE_COLUMN_REM = 2.7;
/** The band's top and bottom margin, in percent of its height, so a dot is never clipped. */
const PAD = 12;
/** The compact band's top margin: wider, so a peak in the line never touches the number above it. */
const COMPACT_PAD_TOP = 38;

/**
 * The next hours (twelve by default) drawn on the hero's sky as one line, the way a forecaster's meteogram does
 * it: the temperature is a trace you read by its shape (flat overnight, climbing after sunrise), and
 * a chance of rain is a bar rising from the baseline under the hour it belongs to. The line is the
 * sky's own ink, so it is tonal on every palette; "Now" keeps the brand's magenta dot.
 *
 * Every hour is still a list item with its words: the time, the condition, the temperature and a
 * labelled chance of rain. Those sit in rows above and below the band the line is drawn in, never on
 * it, so nothing drawn can pass behind text (e2e/zz-contrast.spec.ts measures the hero from pixels).
 * Narrower than its columns, it swipes sideways and fades at the edge. Ask for 24 hours and each
 * column keeps a least width, so the strip reaches a storm due this afternoon instead of stopping
 * short of it; on a wide screen all 24 fit, elsewhere the rest is a swipe away.
 *
 * `glass` is for sitting on a sky (see SkyPanel): the rain reads the sky's accent. The default tone
 * is for the page's own surface, where it uses the page's tokens.
 */
export async function HourTrace({
  forecast,
  units,
  tone = "default",
  hours: count = HOURS,
  compact = false,
  dense = false,
  bleed = "-mx-6 px-6",
  className,
}: {
  forecast: Forecast;
  units: Units;
  tone?: "default" | "glass";
  hours?: number;
  /** A shorter band, for squeezing the trace into a fixed-height page. */
  compact?: boolean;
  /** Narrower columns when there are more than twelve hours, to fit them all without a swipe. */
  dense?: boolean;
  /** How far the swipe area runs past the parent's padding; match the parent, or "" for none. */
  bleed?: string;
  className?: string;
}) {
  const { locale, t } = await getI18n();
  const glass = tone === "glass";
  // Two traces can share a page (the place page keeps one per layout), so the gradient is named.
  const fillId = `hour-trace-fill-${tone}-${count}`;
  const { current } = forecast;
  const hours = forecast.hourly.slice(0, count);
  if (hours.length < 2) return null;
  const long = hours.length > FIT_HOURS;

  // "Now" is the observation, as in the hero above it; the hour's forecast can differ.
  const temps = hours.map((hour, index) => (index === 0 ? current.temperature : hour.temperature));
  const low = Math.min(...temps);
  const high = Math.max(...temps);
  const span = Math.max(high - low, MIN_SPAN);
  const floor = (low + high) / 2 - span / 2;
  /** A temperature's height in the band, in percent from its top. */
  // The compact band sits right under the row of temperatures, so its line keeps further below them.
  const padTop = compact ? COMPACT_PAD_TOP : PAD;
  const y = (value: number) => padTop + (1 - (value - floor) / span) * (100 - padTop - PAD);

  // One unit per column, each point at its column's centre. Segments ease in and out horizontally,
  // so the line never overshoots a value, and it runs level to both edges.
  const line = temps.reduce((path, value, index) => {
    const x = index + 0.5;
    if (index === 0) return `M0 ${y(value).toFixed(2)} L${x} ${y(value).toFixed(2)}`;
    const before = y(temps[index - 1]).toFixed(2);
    return `${path} C${x - 0.5} ${before} ${x - 0.5} ${y(value).toFixed(2)} ${x} ${y(value).toFixed(2)}`;
  }, "");
  const end = `L${hours.length} ${y(temps[temps.length - 1]).toFixed(2)}`;

  return (
    <div className={cn("@container", className)}>
      <div
        className={cn(
          "overflow-x-auto pb-1",
          // The fade says there is more to swipe to; only while the strip is wider than its box.
          // The breakpoints are the strip's least width: 24 columns of COLUMN_REM or DENSE_COLUMN_REM.
          long
            ? dense
              ? "@max-[64.8rem]:[mask-image:linear-gradient(to_right,black_88%,transparent)]"
              : "@max-[84rem]:[mask-image:linear-gradient(to_right,black_88%,transparent)]"
            : "@max-2xl:[mask-image:linear-gradient(to_right,black_88%,transparent)]",
          bleed,
        )}
        // It scrolls sideways on a phone, so a keyboard needs to be able to reach it.
        tabIndex={0}
        role="group"
        aria-label={t.dashboard.nextHours(hours.length)}
      >
        <div
          className={cn("relative", !long && "min-w-2xl")}
          style={
            long
              ? { minWidth: `${hours.length * (dense ? DENSE_COLUMN_REM : COLUMN_REM)}rem` }
              : undefined
          }
        >
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${hours.length} 100`}
            preserveAspectRatio="none"
            // Over the band each column draws its dot in: below the column's padding and its row of
            // temperatures, and as tall as the band (h-14, or h-9 when compact).
            // Set inline, so the line can never be drawn anywhere but over its dots.
            className="pointer-events-none absolute inset-x-0 w-full overflow-visible"
            style={
              compact ? { top: "1.75rem", height: "2.25rem" } : { top: "2rem", height: "3.5rem" }
            }
          >
            <defs>
              <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="currentColor" stopOpacity={0.14} />
                <stop offset="1" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <path d={`${line} ${end} V100 H0 Z`} fill={`url(#${fillId})`} />
            <path
              d={`${line} ${end}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          <ol
            className="relative grid"
            style={{ gridTemplateColumns: `repeat(${hours.length}, minmax(0, 1fr))` }}
          >
            {hours.map((hour, index) => {
              const now = index === 0;
              const weather = now
                ? describeWeather(current.weatherCode, current.isDay, locale)
                : describeWeather(hour.weatherCode, hour.isDay, locale);
              const rain = hour.precipitationProbability;
              const code = now ? current.weatherCode : hour.weatherCode;
              const showRain = rain >= RAIN_FROM || isPrecipitation(code);
              // "Now" on the page's own surface has a primary tint behind it, where the muted ink
              // falls just short of 4.5:1; its small text takes the full ink there (forced: label-caps sets its own).
              const onTint = now && !glass;
              return (
                <li
                  key={hour.time}
                  className={cn(
                    "flex flex-col items-center rounded-2xl py-2",
                    compact && "py-1",
                    now &&
                      (glass
                        ? "bg-background ring-1 ring-border"
                        : "bg-primary/10 ring-1 ring-primary/30"),
                  )}
                >
                  <span className="tnum h-6 text-base leading-6 font-medium">
                    {formatTemperature(temps[index], units)}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn("relative block h-14 w-full", compact && "h-9")}
                  >
                    {showRain && (
                      <span
                        className={cn(
                          "absolute bottom-0 left-1/2 w-1.5 -translate-x-1/2 rounded-full",
                          glass ? "bg-sky-accent/45" : "bg-icon-rain/45",
                        )}
                        style={{ height: `${rain}%` }}
                      />
                    )}
                    <span
                      className={cn(
                        "absolute left-1/2 -translate-1/2 rounded-full",
                        now
                          ? "size-2.5 bg-(--brand-magenta) ring-2 ring-foreground"
                          : "size-1.5 bg-foreground",
                      )}
                      style={{ top: `${y(temps[index])}%` }}
                    />
                  </span>
                  <WeatherIcon
                    name={weather.icon}
                    className={cn("mt-1.5 size-6", compact && "mt-1")}
                  />
                  <span className="sr-only">{weather.label}</span>
                  <span
                    className={cn(
                      "label-caps mt-1.5 whitespace-nowrap",
                      onTint && "text-foreground!",
                      compact && "mt-0.5",
                      dense && "tracking-normal",
                    )}
                  >
                    {now ? t.common.now : formatHour(hour.time, locale)}
                  </span>
                  {/* A bare percentage reads as humidity or cloud; the drop and the hidden words say rain. */}
                  {/* In the ink, not the accent: with no pill behind it the accent falls just short of
                      4.5:1 on the palest part of a deep sky (snow, dark theme). The drop keeps the colour. */}
                  <span
                    className={cn(
                      "tnum mt-0.5 inline-flex min-h-4 items-center gap-0.5 text-xs text-muted-foreground",
                      onTint && "text-foreground!",
                    )}
                  >
                    {showRain && (
                      <>
                        <IconDroplet
                          aria-hidden="true"
                          className={cn("size-3", glass ? "text-sky-accent" : "text-icon-rain")}
                        />
                        {rain}%<span className="sr-only"> {t.place.daily.chanceOfRain}</span>
                      </>
                    )}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
