/**
 * Lightweight, privacy-safe behavioral analytics & activity tracking types.
 *
 * Designed jointly for:
 *  - Engineering: small flat payloads, strict types, UUID idempotency, bounded buffers
 *  - Marketing: UTM/referrer attribution, banner viewability/CTR, funnel & purchase ROAS
 *  - Sellers / Merchandising: OOS demand, variant popularity, PricingStrategy elasticity
 *  - Product / UX: zero-result search/filter demand, PDP scroll/dwell, checkout step drop-off
 */

export type ActivityEventType =
  | "session_start"
  | "page_view"
  | "page_leave"
  | "banner_impression"
  | "banner_click"
  | "search_performed"
  | "filter_applied"
  | "product_impression"
  | "product_click"
  | "product_quick_view"
  | "product_view"
  | "product_variant_select"
  | "product_tab_view"
  | "product_engagement"
  | "wishlist_toggle"
  | "compare_toggle"
  | "product_share"
  | "add_to_cart"
  | "update_cart_qty"
  | "remove_from_cart"
  | "cart_view"
  | "checkout_step"
  | "checkout_friction"
  | "promo_code_attempt"
  | "purchase"
  | "web_vitals"
  | "user_identify";

export type ActivityEntityType =
  | "product"
  | "category"
  | "banner"
  | "order"
  | "search"
  | "cart"
  | "checkout"
  | "performance"
  | "user";

export type ActivityPriority = "low" | "normal" | "critical";

export type ActivityMetadataValue = string | number | boolean | null;

export interface ActivityEventInput {
  eventType: ActivityEventType;
  entityType?: ActivityEntityType;
  entityId?: string | number;
  /** Monetary value (price / order total) or numeric metric (e.g. dwellMs). */
  value?: number;
  quantity?: number;
  path?: string;
  metadata?: Record<string, unknown>;
  /** Explicit priority; defaults based on eventType. */
  priority?: ActivityPriority;
  /** Optional deduplication key (e.g. "imp:product:42"). */
  dedupeKey?: string;
  /** Scope for dedupeKey: "route" clears on navigation, "session" lasts the session. */
  dedupeScope?: "route" | "session";
}

export interface ActivityEvent {
  eventId: string;
  eventType: ActivityEventType;
  occurredAt: string;
  path: string;
  entityType?: ActivityEntityType;
  entityId?: string;
  value?: number;
  quantity?: number;
  metadata?: Record<string, ActivityMetadataValue>;
}

export interface ActivitySessionContext {
  deviceType: "mobile" | "tablet" | "desktop";
  viewport?: string;
  screen?: string;
  timezone?: string;
  language?: string;
  referrer?: string;
  landingPath?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}

export interface ActivityBatchPayload {
  sessionId: string;
  anonymousId: string;
  userId?: string | null;
  sentAt: string;
  context: ActivitySessionContext;
  events: ActivityEvent[];
}

export interface ActivityTransportResult {
  ok: boolean;
  status?: number;
  retryable: boolean;
}

export type ActivityTransportFn = (
  payload: ActivityBatchPayload,
  options?: { unload?: boolean },
) => Promise<ActivityTransportResult>;
