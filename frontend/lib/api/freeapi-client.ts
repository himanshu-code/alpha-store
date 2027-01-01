const DEFAULT_FREEAPI_BASE_URL =
  "https://prod-main-api-704464-00tre1p1erm.compute.instacloud-edge.com/api/v1";
const DEFAULT_DUMMYJSON_BASE_URL = "https://dummyjson.com";

export function getFreeApiBaseUrl(): string {
  return (process.env.FREEAPI_BASE_URL ?? DEFAULT_FREEAPI_BASE_URL).replace(
    /\/+$/,
    "",
  );
}

export function getDummyJsonBaseUrl(): string {
  return (process.env.DUMMYJSON_BASE_URL ?? DEFAULT_DUMMYJSON_BASE_URL).replace(
    /\/+$/,
    "",
  );
}

export class FreeApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    message: string,
    status: number,
    code = "FREEAPI_ERROR",
    details?: unknown,
  ) {
    super(message);
    this.name = "FreeApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function fetchJsonWithLogging<T>(
  label: string,
  url: string,
  init?: RequestInit,
): Promise<T> {
  const method = init?.method ?? "GET";
  const startedAt = Date.now();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);

  console.info(`[${label}] -> ${method} ${url}`);

  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/json",
        ...init?.headers,
      },
      signal: init?.signal ?? controller.signal,
    });

    const elapsedMs = Date.now() - startedAt;
    const rawText = await response.text();
    let payload: unknown = null;

    if (rawText) {
      try {
        payload = JSON.parse(rawText);
      } catch {
        console.warn(
          `[${label}] Non-JSON response (${response.headers.get("content-type") ?? "unknown"}) from ${url}:`,
          rawText.slice(0, 200),
        );
      }
    }

    console.info(`[${label}] <- ${response.status} ${method} ${url} (${elapsedMs}ms)`);

    if (!response.ok) {
      const message =
        typeof payload === "object" &&
        payload !== null &&
        "message" in payload &&
        typeof (payload as { message?: unknown }).message === "string"
          ? (payload as { message: string }).message
          : `${label} request failed with status ${response.status}`;

      console.error(`[${label}] HTTP Error ${response.status} for ${url}:`, message);
      throw new FreeApiError(message, response.status, "UPSTREAM_HTTP_ERROR", payload);
    }

    return payload as T;
  } catch (error) {
    const elapsedMs = Date.now() - startedAt;
    if (error instanceof FreeApiError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      console.error(`[${label}] Timeout after ${elapsedMs}ms for ${method} ${url}`);
      throw new FreeApiError(`${label} request timed out`, 504, "UPSTREAM_TIMEOUT");
    }
    console.error(`[${label}] Network error after ${elapsedMs}ms for ${method} ${url}:`, error);
    throw new FreeApiError(
      error instanceof Error ? error.message : `Failed to reach ${label}`,
      502,
      "UPSTREAM_NETWORK_ERROR",
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchFromFreeApi<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${getFreeApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  return fetchJsonWithLogging<T>("FreeAPI", url, init);
}

export async function fetchFromDummyJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${getDummyJsonBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  return fetchJsonWithLogging<T>("DummyJSON", url, init);
}
