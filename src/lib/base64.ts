/**
 * Cleans a base64 string by removing data URI prefixes and whitespace.
 * Returns the raw base64 payload, or "" if invalid/empty.
 */
export function cleanBase64(base64String?: string | null): string {
  if (!base64String) return "";
  let cleaned = String(base64String).trim();

  // Remove data URL prefix if present (e.g. "data:image/png;base64,xxxx")
  if (cleaned.startsWith("data:") && cleaned.includes(",")) {
    cleaned = cleaned.split(",")[1] ?? "";
  }

  // Remove whitespace/newlines that may appear in chunked base64 payloads
  cleaned = cleaned.replace(/\s/g, "");

  // Validate base64 charset
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) {
    console.error("Invalid base64 string after cleaning");
    return "";
  }

  return cleaned;
}

/**
 * Converts a value coming from the API into a usable <img src="..."> string.
 * Accepts:
 *   - A regular URL (https://..., http://..., /path, blob:..., data:...)
 *   - A raw base64 payload
 *   - A base64 payload prefixed with a data URI
 *
 * @param value     The raw value from the API
 * @param mimeType  MIME type to use when wrapping a raw base64 payload
 * @param fallback  Image URL to return when the value is empty/invalid
 */
export function toImageSrc(
  value?: string | null,
  mimeType: string = "image/png",
  fallback: string = "/placeholder.svg",
): string {
  if (!value) return fallback;

  const trimmed = String(value).trim();

  // Already a usable src — return as-is.
  if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("data:")
  ) {
    return trimmed;
  }

  // Otherwise treat as raw base64.
  const cleaned = cleanBase64(trimmed);
  if (!cleaned) return fallback;
  return `data:${mimeType};base64,${cleaned}`;
}
