import { getForecast } from "@/lib/open-meteo/forecast";
import { getPreferences } from "@/lib/preferences";
import { hasChosenHome, homePlace } from "@/lib/preferences-core";
import { sunWindows } from "@/lib/theme/auto";
import { SunTimes } from "./theme-provider";

/**
 * Sunrise and sunset at the home location, for the "Auto (Time)" theme. Reads the cookie, so it
 * must sit inside a `<Suspense>` boundary. Until a home is chosen there is nothing to follow (the
 * default city is only an example) and the theme goes by the device's clock; if the forecast
 * fails, whatever the browser saved last stays in use.
 */
export async function HomeSun() {
  const preferences = await getPreferences();
  if (!hasChosenHome(preferences)) return <SunTimes windows={null} />;
  const home = homePlace(preferences);
  const windows = await getForecast(home.latitude, home.longitude).then(
    (forecast) => sunWindows(forecast.daily, forecast.utcOffsetSeconds),
    () => null,
  );
  return windows && <SunTimes windows={windows} />;
}
