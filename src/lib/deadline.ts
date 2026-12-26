/**
 * Waits for `promise`, but no longer than `deadline` allows: once the signal aborts, the result
 * rejects with the signal's reason (a `TimeoutError` for `AbortSignal.timeout`). The work itself
 * carries on, so a late answer still lands in its cache for the next visit.
 *
 * One signal can be shared by many calls, which gives them a common deadline rather than one each.
 */
export function withDeadline<T>(
  promise: Promise<T>,
  deadline: AbortSignal | undefined,
): Promise<T> {
  if (!deadline) return promise;
  if (deadline.aborted) return Promise.reject(deadline.reason);
  return new Promise<T>((resolve, reject) => {
    const expire = () => reject(deadline.reason);
    deadline.addEventListener("abort", expire, { once: true });
    promise.then(
      (value) => {
        deadline.removeEventListener("abort", expire);
        resolve(value);
      },
      (error: unknown) => {
        deadline.removeEventListener("abort", expire);
        reject(error);
      },
    );
  });
}
