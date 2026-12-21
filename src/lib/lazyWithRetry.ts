import { lazy } from "react";

const RETRY_KEY = "haiit-lazy-chunk-retry";
const RETRY_WINDOW_MS = 10_000;

export const lazyWithRetry = <T extends React.ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>,
) => lazy(async () => {
  try {
    return await importer();
  } catch (error) {
    const previousRetry = Number(window.sessionStorage.getItem(RETRY_KEY) || 0);
    const canRetry = !previousRetry || Date.now() - previousRetry > RETRY_WINDOW_MS;

    if (canRetry) {
      window.sessionStorage.setItem(RETRY_KEY, String(Date.now()));
      const url = new URL(window.location.href);
      url.searchParams.set("chunkRetry", String(Date.now()));
      window.location.replace(url.toString());
      return new Promise<never>(() => undefined);
    }

    window.sessionStorage.removeItem(RETRY_KEY);
    throw error;
  }
});
