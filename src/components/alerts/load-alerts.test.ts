import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import fixture from "@/test/fixtures/forecast-subang-jaya.json";
import { getMetMalaysiaWarnings } from "@/lib/alerts/official/met-malaysia";
import { forecastResponseSchema, getForecast, normalizeForecast } from "@/lib/open-meteo/forecast";
import { DEFAULT_PLACE, type Place } from "@/lib/places";
import { loadAlerts } from "./load-alerts";

vi.mock("@/lib/open-meteo/forecast", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/open-meteo/forecast")>()),
  getForecast: vi.fn(),
}));
vi.mock("@/lib/alerts/official/met-malaysia", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/alerts/official/met-malaysia")>()),
  getMetMalaysiaWarnings: vi.fn(),
}));

const forecast = normalizeForecast(forecastResponseSchema.parse(structuredClone(fixture)));
const subang = DEFAULT_PLACE;
const tokyo: Place = {
  key: "1850147-tokyo",
  name: "Tokyo",
  latitude: 35.6895,
  longitude: 139.69171,
};
const never = () => new Promise<never>(() => {});

describe("loadAlerts", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getForecast).mockResolvedValue(forecast);
    vi.mocked(getMetMalaysiaWarnings).mockResolvedValue([]);
  });
  afterEach(() => vi.restoreAllMocks());

  it("checks every place and every feed when all answer in time", async () => {
    const result = await loadAlerts([subang, tokyo], { deadlineMs: 1000 });
    expect(result.failed).toBe(0);
    expect(result.entries.map((entry) => entry.place.name)).toEqual(["Subang Jaya", "Tokyo"]);
    expect(result.sources).toContainEqual(
      expect.objectContaining({ id: "met-malaysia", status: "ok" }),
    );
  });

  it("counts a place whose forecast misses the deadline as not checked, and shows the rest", async () => {
    vi.mocked(getForecast).mockImplementation((latitude) =>
      latitude === tokyo.latitude ? never() : Promise.resolve(forecast),
    );
    const result = await loadAlerts([subang, tokyo], { deadlineMs: 50 });
    expect(result.failed).toBe(1);
    expect(result.entries.map((entry) => entry.place.name)).toEqual(["Subang Jaya"]);
    expect(result.entries[0].alerts.length).toBeGreaterThan(0);
  });

  it("keeps a place's forecast signals when its official feed misses the deadline", async () => {
    vi.mocked(getMetMalaysiaWarnings).mockImplementation(never);
    const result = await loadAlerts([subang], { deadlineMs: 50 });
    expect(result.failed).toBe(0);
    expect(result.entries[0].alerts.every((alert) => alert.source === "forecast")).toBe(true);
    expect(result.entries[0].alerts.length).toBeGreaterThan(0);
    expect(result.sources).toContainEqual(
      expect.objectContaining({ id: "met-malaysia", status: "unavailable" }),
    );
  });
});
