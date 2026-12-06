export interface McpProductSummary {
  id: number;
  name?: string;
  productName?: string;
  brand?: string;
  brandName?: string;
  category?: string;
  categoryName?: string;
  price?: number;
  discountPrice?: number;
  rating?: number;
  [key: string]: unknown;
}

export interface McpCategorySummary {
  id?: number;
  slug?: string;
  name?: string;
  [key: string]: unknown;
}

function getApiBaseUrl(): string | null {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  const fromProc = proc?.env?.VITE_API_BASE_URL || proc?.env?.API_BASE_URL;
  const fromImportMeta =
    typeof import.meta !== "undefined"
      ? (
          import.meta as unknown as {
            env?: Record<string, string | undefined>;
          }
        ).env?.VITE_API_BASE_URL
      : undefined;
  const url = (fromProc || fromImportMeta || "").trim().replace(/\/+$/, "");
  return url || null;
}

export async function fetchMcpJson<T>(path: string): Promise<T | null> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return null;
  try {
    const res = await fetch(`${baseUrl}${path}`);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
