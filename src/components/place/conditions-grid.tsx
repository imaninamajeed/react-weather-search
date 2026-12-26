import { IconCloud, IconDroplet, IconEye, IconGauge, IconSun } from "@tabler/icons-react";
import { Suspense, type ReactNode } from "react";
import { SectionBoundary } from "@/components/shared/section-boundary";
import { TileSkeleton } from "@/components/shared/skeletons";
import { formatHourRange } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import type { Messages } from "@/lib/i18n/messages";
import { convertDistance, convertPressure, formatTemperature, unitLabels } from "@/lib/units";
import type { Forecast, Units } from "@/lib/weather/types";
import { dewPointComfort, pressureLevel } from "@/lib/weather/comfort";
import { uvCategory, uvProtectionWindow } from "@/lib/weather/uv";
import { AirQualityTile } from "./air-quality";
import { SunArc } from "./sun-arc";
import { Meter, Tile, type MeterTone } from "./tile";
import { WindCompass } from "./wind-compass";

const UV_TONES: MeterTone[] = ["good", "good", "advisory", "warning", "warning"];

function describeVisibility(metres: number, t: Messages) {
  const levels = t.place.conditions.visibilityLevels;
  if (metres >= 10_000) return levels.clear;
  if (metres >= 4_000) return levels.slightlyHazy;
  if (metres >= 1_000) return levels.hazy;
  return levels.poor;
}

function describeCloudCover(percent: number, t: Messages) {
  const levels = t.place.conditions.cloudLevels;
  if (percent < 20) return levels.clearSkies;
  if (percent < 50) return levels.mostlyClear;
  if (percent < 80) return levels.mostlyCloudy;
  return levels.overcast;
}

export async function ConditionsGrid({ forecast, units }: { forecast: Forecast; units: Units }) {
  const { locale, t } = await getI18n();
  const text = t.place.conditions;
  const { current, hourly } = forecast;
  const uv = uvCategory(current.uvIndex, locale);
  const protection = uvProtectionWindow(hourly, current.time);
  const labels = unitLabels(units);

  const tiles: ReactNode[] = [
    <Tile
      key="humidity"
      label={text.humidity}
      icon={IconDroplet}
      accent="var(--icon-rain)"
      value={Math.round(current.humidity)}
      unit="%"
      caption={text.dewPoint(
        text.comfortLevels[dewPointComfort(current.dewPoint)],
        formatTemperature(current.dewPoint, units),
      )}
    />,
    <Tile
      key="uv"
      label={text.uvIndex}
      icon={IconSun}
      accent="var(--icon-sun-shade)"
      value={Math.round(current.uvIndex)}
      unit={uv.label}
      caption={
        protection
          ? text.sunProtection(formatHourRange(protection.first, protection.last, locale))
          : text.noSunProtection
      }
    >
      <Meter
        value={current.uvIndex}
        max={11}
        tone={UV_TONES[uv.level]}
        label={text.uvMeter(uv.label)}
      />
    </Tile>,
    <div key="air-quality" className="contents">
      <SectionBoundary title={t.place.view.airQuality}>
        <Suspense fallback={<TileSkeleton />}>
          <AirQualityTile latitude={forecast.latitude} longitude={forecast.longitude} />
        </Suspense>
      </SectionBoundary>
    </div>,
    <Tile
      key="pressure"
      label={text.pressure}
      icon={IconGauge}
      accent="var(--chart-5)"
      value={
        units === "imperial"
          ? convertPressure(current.pressure, units).toFixed(2)
          : Math.round(current.pressure)
      }
      unit={labels.pressure}
      caption={text.pressureLevels[pressureLevel(current.pressure)]}
    />,
    <Tile
      key="visibility"
      label={text.visibility}
      icon={IconEye}
      accent="var(--icon-fog)"
      value={Number(convertDistance(current.visibility, units).toFixed(1))}
      unit={labels.distance}
      caption={describeVisibility(current.visibility, t)}
    />,
    <Tile
      key="cloud"
      label={text.cloudCover}
      icon={IconCloud}
      accent="var(--icon-cloud-shade)"
      value={Math.round(current.cloudCover)}
      unit="%"
      caption={describeCloudCover(current.cloudCover, t)}
    />,
  ];

  return (
    // Two columns even on a phone: eight full-width tiles made this the longest scroll on the page.
    // Four by two on wide screens, each tile one row: spanning two rows left the sun and the wind
    // half empty, and five columns were too narrow for their own labels.
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 fit:grid-cols-4">
      <SunArc forecast={forecast} className="col-span-2 fit:col-span-1" />
      <WindCompass forecast={forecast} units={units} className="max-lg:row-span-2" />
      {tiles}
    </div>
  );
}
