import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { withDeadline } from "./deadline";

describe("withDeadline", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const later = <T>(value: T, ms: number) =>
    new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

  it("returns the promise itself without a deadline", () => {
    const promise = Promise.resolve(1);
    expect(withDeadline(promise, undefined)).toBe(promise);
  });

  it("resolves with the value when it arrives in time", async () => {
    const result = withDeadline(later("forecast", 100), AbortSignal.timeout(1000));
    await vi.advanceTimersByTimeAsync(100);
    await expect(result).resolves.toBe("forecast");
  });

  it("rejects with the signal's reason when the deadline passes first", async () => {
    const controller = new AbortController();
    const result = withDeadline(later("forecast", 5000), controller.signal);
    const settled = expect(result).rejects.toThrow("too slow");
    controller.abort(new Error("too slow"));
    await settled;
  });

  it("rejects at once when the deadline has already passed", async () => {
    const controller = new AbortController();
    controller.abort(new Error("too slow"));
    await expect(withDeadline(later("forecast", 10), controller.signal)).rejects.toThrow(
      "too slow",
    );
  });

  it("passes on the promise's own failure", async () => {
    const controller = new AbortController();
    await expect(
      withDeadline(Promise.reject(new Error("unreachable")), controller.signal),
    ).rejects.toThrow("unreachable");
  });

  it("gives every call sharing a signal the same deadline", async () => {
    const controller = new AbortController();
    const fast = withDeadline(later("fast", 100), controller.signal);
    const slow = withDeadline(later("slow", 5000), controller.signal);
    await vi.advanceTimersByTimeAsync(100);
    const slowSettled = expect(slow).rejects.toThrow("too slow");
    controller.abort(new Error("too slow"));
    await expect(fast).resolves.toBe("fast");
    await slowSettled;
  });
});
