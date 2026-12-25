import { API_BASE_URL } from '@/lib/api';

export interface ProductReviewItem {
  id: number | string;
  productId: number;
  userId?: number | string;
  userName: string;
  userAvatar?: string;
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
  isVerifiedPurchase?: boolean;
  status?: 'approved' | 'pending' | 'rejected' | string;
}

export interface ProductReviewsResponse {
  reviews: ProductReviewItem[];
  averageRating: number;
  totalApprovedCount: number;
  ratingDistribution: Record<number, number>;
  page: number;
  pageSize: number;
}

export interface SubmitProductReviewInput {
  rating: number;
  title?: string;
  comment: string;
}

export class ReviewApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ReviewApiError';
    this.status = status;
  }
}

function readStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const authToken = window.localStorage.getItem('auth_token');
    if (authToken) {
      const expiresAt = Number(window.localStorage.getItem('auth_token_expires_at') || 0);
      if (!expiresAt || Date.now() < expiresAt) return authToken;
    }
    return window.localStorage.getItem('token');
  } catch {
    return null;
  }
}

function unwrapPayload<T>(raw: T | { data?: T }): T {
  if (raw && typeof raw === 'object' && 'data' in raw && (raw as { data?: T }).data !== undefined) {
    return (raw as { data: T }).data;
  }
  return raw as T;
}

function mapReviewItem(raw: Record<string, unknown>, fallbackProductId: number): ProductReviewItem {
  const userObj = (raw.user && typeof raw.user === 'object' ? raw.user : undefined) as
    | Record<string, unknown>
    | undefined;
  return {
    id: (raw.id as number | string | undefined) ?? `${Date.now()}-${Math.random()}`,
    productId: Number(raw.productId ?? fallbackProductId),
    userId: (raw.userId ?? userObj?.id) as number | string | undefined,
    userName: String(
      raw.userName ?? raw.authorName ?? userObj?.name ?? userObj?.username ?? 'کاربر',
    ),
    userAvatar: (raw.userAvatar ?? userObj?.avatar) as string | undefined,
    rating: Number(raw.rating ?? 0),
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : undefined,
    comment: String(raw.comment ?? raw.body ?? ''),
    createdAt: String(raw.createdAt ?? raw.date ?? new Date().toISOString()),
    isVerifiedPurchase: Boolean(raw.isVerifiedPurchase ?? false),
    status: typeof raw.status === 'string' ? raw.status : 'approved',
  };
}

function normalizeDistribution(
  rawDist: unknown,
  reviews: ProductReviewItem[],
): Record<number, number> {
  const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (rawDist && typeof rawDist === 'object' && !Array.isArray(rawDist)) {
    for (const star of [5, 4, 3, 2, 1]) {
      const val = (rawDist as Record<string, unknown>)[String(star)];
      counts[star] = typeof val === 'number' && Number.isFinite(val) ? val : 0;
    }
    return counts;
  }
  if (Array.isArray(rawDist)) {
    for (const item of rawDist as Array<Record<string, unknown>>) {
      const star = Number(item?.star ?? item?.stars ?? item?.rating);
      const count = Number(item?.count ?? 0);
      if (star >= 1 && star <= 5 && Number.isFinite(count)) {
        counts[Math.round(star)] = count;
      }
    }
    return counts;
  }
  for (const r of reviews) {
    const bucket = Math.min(5, Math.max(1, Math.round(r.rating)));
    counts[bucket] += 1;
  }
  return counts;
}

export async function fetchProductReviews(
  productId: number,
  page = 1,
  pageSize = 10,
  signal?: AbortSignal,
): Promise<ProductReviewsResponse> {
  const base = API_BASE_URL.replace(/\/+$/, '');
  const url = `${base}/products/${encodeURIComponent(String(productId))}/reviews?page=${page}&pageSize=${pageSize}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal,
  });

  if (!res.ok) {
    throw new ReviewApiError(res.status, `Failed to load reviews (${res.status})`);
  }

  const json = await res.json();
  const payload = unwrapPayload<unknown>(json);

  if (Array.isArray(payload)) {
    const mapped = payload.map((item) =>
      mapReviewItem((item ?? {}) as Record<string, unknown>, productId),
    );
    const total = mapped.length;
    const avg = total > 0 ? mapped.reduce((sum, r) => sum + r.rating, 0) / total : 0;
    return {
      reviews: mapped,
      averageRating: Number(avg.toFixed(1)),
      totalApprovedCount: total,
      ratingDistribution: normalizeDistribution(undefined, mapped),
      page,
      pageSize,
    };
  }

  const obj = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  const rawList = (obj.reviews ?? obj.items ?? obj.results ?? []) as unknown[];
  const mapped = (Array.isArray(rawList) ? rawList : []).map((item) =>
    mapReviewItem((item ?? {}) as Record<string, unknown>, productId),
  );
  const totalApprovedCount = Number(
    obj.totalApprovedCount ?? obj.totalCount ?? obj.total ?? mapped.length,
  );
  const rawAvg = Number(obj.averageRating ?? obj.avgRating ?? NaN);
  const averageRating = Number.isFinite(rawAvg)
    ? Number(rawAvg.toFixed(1))
    : mapped.length > 0
      ? Number((mapped.reduce((sum, r) => sum + r.rating, 0) / mapped.length).toFixed(1))
      : 0;

  return {
    reviews: mapped,
    averageRating,
    totalApprovedCount: Number.isFinite(totalApprovedCount) ? totalApprovedCount : mapped.length,
    ratingDistribution: normalizeDistribution(obj.ratingDistribution, mapped),
    page: Number(obj.page ?? page),
    pageSize: Number(obj.pageSize ?? pageSize),
  };
}

export async function submitProductReview(
  productId: number,
  input: SubmitProductReviewInput,
  signal?: AbortSignal,
): Promise<{ review?: ProductReviewItem; message?: string }> {
  const token = readStoredToken();
  const base = API_BASE_URL.replace(/\/+$/, '');
  const url = `${base}/products/${encodeURIComponent(String(productId))}/reviews`;

  const body: Record<string, unknown> = {
    rating: input.rating,
    comment: input.comment.trim(),
  };
  if (input.title?.trim()) {
    body.title = input.title.trim();
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    let message = `Review submission failed (${res.status})`;
    const text = await res.text().catch(() => '');
    if (text) {
      try {
        const parsed = JSON.parse(text) as { message?: string; error?: string };
        message = parsed.message || parsed.error || message;
      } catch {
        message = text;
      }
    }
    throw new ReviewApiError(res.status, message);
  }

  if (res.status === 204) return {};
  const json = await res.json().catch(() => ({}));
  const payload = unwrapPayload<Record<string, unknown>>(json);
  return {
    review:
      payload && typeof payload === 'object' && ('comment' in payload || 'id' in payload)
        ? mapReviewItem(payload, productId)
        : undefined,
    message: typeof payload?.message === 'string' ? payload.message : undefined,
  };
}
