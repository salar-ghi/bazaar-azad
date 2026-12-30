import { useMemo } from "react";
import { useIsFetching, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import {
  fetchAllCategoriesCached,
  fetchCategoryTree,
  findCategoryBySlug,
  type ApiCategory,
  type BackendCategory,
  type HomeApiResponse,
} from "@/lib/api";

export interface CategoryTreeNode {
  id: number;
  name: string;
  slug?: string;
  link?: string;
  parentId: number | null;
  image?: string;
  productCount: number;
  totalProductCount: number;
  children: CategoryTreeNode[];
}

export interface CategoryLinkItem {
  label: string;
  href: string;
  totalProductCount: number;
}

export const FALLBACK_TOP_CATEGORIES: CategoryLinkItem[] = [
  { label: "موبایل و تبلت", href: "/category/mobile", totalProductCount: 0 },
  { label: "لپ‌تاپ و کامپیوتر", href: "/category/laptop", totalProductCount: 0 },
  { label: "عطر و ادکلن", href: "/category/perfume", totalProductCount: 0 },
  { label: "آرایشی و بهداشتی", href: "/category/beauty", totalProductCount: 0 },
];

function extractRawCategoryList(payload: unknown): BackendCategory[] {
  if (Array.isArray(payload)) return payload as BackendCategory[];
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    for (const key of ["data", "items", "categories", "nodes", "tree"]) {
      if (Array.isArray(record[key])) {
        return record[key] as BackendCategory[];
      }
    }
  }
  return [];
}

function toSafeCount(value: unknown): number {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
}

function normalizeImage(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeSlug(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function sortNodesByAvailability(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
  return [...nodes]
    .map((node) => ({
      ...node,
      children: sortNodesByAvailability(node.children),
    }))
    .sort((a, b) => {
      const aActive = a.totalProductCount > 0 ? 1 : 0;
      const bActive = b.totalProductCount > 0 ? 1 : 0;
      return bActive - aActive;
    });
}

function computeTotals(
  node: CategoryTreeNode,
  rawTotals: Map<number, number>,
  visiting: Set<number>,
): number {
  if (visiting.has(node.id)) return node.productCount;
  visiting.add(node.id);
  let childrenSum = 0;
  for (const child of node.children) {
    childrenSum += computeTotals(child, rawTotals, visiting);
  }
  visiting.delete(node.id);

  const computed = node.productCount + childrenSum;
  const backendTotal = rawTotals.get(node.id) ?? 0;
  node.totalProductCount = Math.max(computed, backendTotal);
  return node.totalProductCount;
}

/**
 * Normalizes either a pre-nested `/api/Category/tree` response or a flat
 * `/api/Category/categories` array into a clean parent → children tree,
 * recursively aggregating `totalProductCount` bottom-up so parent categories
 * reflect products held in their leaf descendants.
 */
export function buildCategoryTree(rawPayload: unknown): CategoryTreeNode[] {
  const list = extractRawCategoryList(rawPayload);
  if (list.length === 0) return [];

  const nodeMap = new Map<number, CategoryTreeNode>();
  const rawTotals = new Map<number, number>();
  const parentLinks = new Map<number, number | null>();
  const hasExplicitChildren = list.some(
    (item) => Array.isArray(item.children) && item.children.length > 0,
  );

  const registerRecursive = (
    raw: BackendCategory,
    fallbackParentId: number | null,
    seen: Set<number>,
  ) => {
    if (!raw || typeof raw.id !== "number" || !Number.isFinite(raw.id)) return;
    if (seen.has(raw.id)) return;
    seen.add(raw.id);

    const existing = nodeMap.get(raw.id);
    const ownCount = toSafeCount(raw.productCount);
    const explicitTotal = toSafeCount(raw.totalProductCount);
    if (explicitTotal > (rawTotals.get(raw.id) ?? 0)) {
      rawTotals.set(raw.id, explicitTotal);
    }

    const parentId =
      typeof raw.parentId === "number" && Number.isFinite(raw.parentId) && raw.parentId > 0
        ? raw.parentId
        : fallbackParentId;

    const node: CategoryTreeNode = existing ?? {
      id: raw.id,
      name: String(raw.name ?? "").trim() || `دسته ${raw.id}`,
      slug: normalizeSlug(raw.slug),
      parentId,
      image: normalizeImage(raw.image),
      productCount: ownCount,
      totalProductCount: ownCount,
      children: [],
    };

    if (existing) {
      node.productCount = Math.max(node.productCount, ownCount);
      if (!node.slug) node.slug = normalizeSlug(raw.slug);
      if (!node.image) node.image = normalizeImage(raw.image);
      if (node.parentId === null && parentId !== null) node.parentId = parentId;
    }

    nodeMap.set(raw.id, node);
    parentLinks.set(raw.id, node.parentId);

    if (Array.isArray(raw.children)) {
      for (const child of raw.children) {
        registerRecursive(child, raw.id, seen);
      }
    }
  };

  const seen = new Set<number>();
  for (const item of list) {
    registerRecursive(item, null, seen);
  }

  // Attach children based on parentId (handles both flat and nested payloads uniformly).
  for (const node of nodeMap.values()) {
    node.children = [];
  }

  const roots: CategoryTreeNode[] = [];
  if (hasExplicitChildren) {
    const attached = new Set<number>();
    const attachFromRaw = (raw: BackendCategory) => {
      const parentNode = nodeMap.get(raw.id);
      if (!parentNode || !Array.isArray(raw.children)) return;
      for (const child of raw.children) {
        const childNode = nodeMap.get(child.id);
        if (!childNode || childNode.id === parentNode.id || attached.has(childNode.id)) continue;
        childNode.parentId = parentNode.id;
        parentNode.children.push(childNode);
        attached.add(childNode.id);
        attachFromRaw(child);
      }
    };
    for (const item of list) {
      attachFromRaw(item);
    }
    for (const node of nodeMap.values()) {
      if (!attached.has(node.id)) {
        const pId = parentLinks.get(node.id) ?? null;
        const parent = pId !== null ? nodeMap.get(pId) : undefined;
        if (parent && parent.id !== node.id) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      }
    }
  } else {
    for (const node of nodeMap.values()) {
      const parent = node.parentId !== null ? nodeMap.get(node.parentId) : undefined;
      if (parent && parent.id !== node.id) {
        parent.children.push(node);
      } else {
        roots.push(node);
      }
    }
  }

  for (const root of roots) {
    computeTotals(root, rawTotals, new Set<number>());
  }

  return sortNodesByAvailability(roots);
}

export function flattenCategoryTree(tree: CategoryTreeNode[]): CategoryTreeNode[] {
  const result: CategoryTreeNode[] = [];
  const walk = (nodes: CategoryTreeNode[]) => {
    for (const node of nodes) {
      result.push(node);
      if (node.children.length > 0) {
        walk(node.children);
      }
    }
  };
  walk(tree);
  return result;
}

export function getCategoryHref(node: Pick<CategoryTreeNode, "id" | "slug" | "link">): string {
  if (node.link && node.link.startsWith("/")) {
    return node.link;
  }
  const segment = node.slug?.trim() || String(node.id);
  return `/category/${segment}`;
}

export function findCategoryNode(
  tree: CategoryTreeNode[],
  slugOrId?: string | number | null,
): CategoryTreeNode | undefined {
  if (slugOrId === undefined || slugOrId === null || String(slugOrId).trim() === "") {
    return undefined;
  }
  const flat = flattenCategoryTree(tree);
  if (flat.length === 0) return undefined;

  const key = String(slugOrId).trim();
  const matched = findCategoryBySlug(key, flat);
  if (!matched) return undefined;
  return flat.find((node) => node.id === matched.id);
}

/** Returns ancestors from root down to direct parent (excluding the target node itself). */
export function findCategoryAncestors(
  tree: CategoryTreeNode[],
  slugOrId?: string | number | null,
): CategoryTreeNode[] {
  const target = findCategoryNode(tree, slugOrId);
  if (!target) return [];

  const byId = new Map(flattenCategoryTree(tree).map((n) => [n.id, n]));
  const ancestors: CategoryTreeNode[] = [];
  const guard = new Set<number>([target.id]);
  let currentParentId = target.parentId;

  while (currentParentId !== null && !guard.has(currentParentId)) {
    const parent = byId.get(currentParentId);
    if (!parent) break;
    guard.add(parent.id);
    ancestors.unshift(parent);
    currentParentId = parent.parentId;
  }
  return ancestors;
}

/**
 * Picks up to `limit` active categories for the Footer / quick links,
 * preferring top-level active categories and filling with active leaf
 * categories (or safe defaults if the tree is unavailable).
 */
export function getActiveTopCategories(
  tree: CategoryTreeNode[],
  limit = 4,
): CategoryLinkItem[] {
  if (!tree.length) return FALLBACK_TOP_CATEGORIES.slice(0, limit);

  const selected: CategoryLinkItem[] = [];
  const seen = new Set<number>();

  const pushNode = (node: CategoryTreeNode) => {
    if (selected.length >= limit || seen.has(node.id)) return;
    seen.add(node.id);
    selected.push({
      label: node.name,
      href: getCategoryHref(node),
      totalProductCount: node.totalProductCount,
    });
  };

  // 1. Active top-level categories
  for (const root of tree) {
    if (root.totalProductCount > 0) pushNode(root);
  }

  // 2. Active leaf categories if fewer than limit
  if (selected.length < limit) {
    for (const node of flattenCategoryTree(tree)) {
      if (node.totalProductCount > 0 && node.children.length === 0) {
        pushNode(node);
      }
    }
  }

  // 3. Any remaining active categories
  if (selected.length < limit) {
    for (const node of flattenCategoryTree(tree)) {
      if (node.totalProductCount > 0) {
        pushNode(node);
      }
    }
  }

  // 4. Fill with top-level categories only if still short (never broken routes)
  if (selected.length < limit) {
    for (const root of tree) {
      pushNode(root);
    }
  }

  return selected.length > 0 ? selected : FALLBACK_TOP_CATEGORIES.slice(0, limit);
}

const CATEGORY_TREE_QUERY_KEY = ["category-tree"] as const;
const CATEGORY_TREE_ORIGIN_KEY = ["category-tree-origin"] as const;

function extractSlugFromCategoryLink(link?: string): string | undefined {
  if (!link) return undefined;
  const clean = link.trim().split("#")[0].split("?")[0];
  const match = clean.match(/\/category\/([^/]+)\/?$/i);
  if (match && match[1] && match[1].toLowerCase() !== "all") {
    return decodeURIComponent(match[1]);
  }
  return undefined;
}

function normalizeSafeCategoryLink(link?: string): string | undefined {
  if (!link) return undefined;
  const trimmed = link.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return undefined;
}

export function buildCategoryTreeFromHomeCategories(
  categories: ApiCategory[],
): CategoryTreeNode[] {
  if (!Array.isArray(categories) || categories.length === 0) return [];
  const nodes: CategoryTreeNode[] = [];
  const seen = new Set<number>();

  categories.forEach((raw, idx) => {
    if (!raw || typeof raw.name !== "string" || !raw.name.trim()) return;
    const rawExt = raw as ApiCategory & {
      slug?: string;
      productCount?: number;
      totalProductCount?: number;
    };
    const numericId =
      typeof raw.id === "number" && Number.isFinite(raw.id)
        ? raw.id
        : typeof raw.id === "string" && /^\d+$/.test(raw.id.trim())
          ? Number(raw.id.trim())
          : -(idx + 1);
    if (seen.has(numericId)) return;
    seen.add(numericId);

    const safeLink = normalizeSafeCategoryLink(raw.link);
    const slug =
      normalizeSlug(rawExt.slug) ?? extractSlugFromCategoryLink(raw.link);
    const explicitCount = Math.max(
      toSafeCount(rawExt.productCount),
      toSafeCount(rawExt.totalProductCount),
    );
    const count = explicitCount > 0 ? explicitCount : 1;

    nodes.push({
      id: numericId,
      name: raw.name.trim(),
      slug,
      link: safeLink,
      parentId: null,
      image: normalizeImage(raw.imageUrl),
      productCount: count,
      totalProductCount: count,
      children: [],
    });
  });

  return nodes;
}

/**
 * Seeds React Query's `["category-tree"]` cache directly from `GET /api/Home/Index`
 * (`categoryTree` first, falling back to `categories`) so the homepage avoids extra
 * `/Category/tree` or `/Category/categories` requests during initial load.
 */
export function seedCategoryTreeFromHome(
  queryClient: QueryClient,
  homeData?: HomeApiResponse | null,
): boolean {
  if (!homeData) return false;

  if (Array.isArray(homeData.categoryTree) && homeData.categoryTree.length > 0) {
    const built = buildCategoryTree(homeData.categoryTree);
    if (built.length > 0) {
      queryClient.setQueryData(CATEGORY_TREE_QUERY_KEY, built, {
        updatedAt: Date.now(),
      });
      queryClient.setQueryData(CATEGORY_TREE_ORIGIN_KEY, "full");
      return true;
    }
  }

  if (Array.isArray(homeData.categories) && homeData.categories.length > 0) {
    if (queryClient.getQueryData(CATEGORY_TREE_ORIGIN_KEY) === "full") {
      return true;
    }
    const built = buildCategoryTreeFromHomeCategories(homeData.categories);
    if (built.length > 0) {
      queryClient.setQueryData(CATEGORY_TREE_QUERY_KEY, built, {
        updatedAt: 0,
      });
      queryClient.setQueryData(CATEGORY_TREE_ORIGIN_KEY, "home-categories");
      return true;
    }
  }

  return false;
}

async function loadCategoryTree(
  queryClient: QueryClient,
  signal?: AbortSignal,
): Promise<CategoryTreeNode[]> {
  try {
    const treePayload = await fetchCategoryTree(signal);
    const normalized = buildCategoryTree(treePayload);
    if (normalized.length > 0) {
      queryClient.setQueryData(CATEGORY_TREE_ORIGIN_KEY, "full");
      return normalized;
    }
  } catch {
    // `/api/Category/tree` may not be deployed yet — fall back to flat categories.
  }

  const flatCategories = await fetchAllCategoriesCached(signal);
  const normalized = buildCategoryTree(flatCategories);
  if (normalized.length > 0) {
    queryClient.setQueryData(CATEGORY_TREE_ORIGIN_KEY, "full");
  }
  return normalized;
}

export function useCategoryTree(options?: {
  enabled?: boolean;
  requireFullTree?: boolean;
}) {
  const queryClient = useQueryClient();
  const isHomeFetching = useIsFetching({ queryKey: ["home-data"] }) > 0;
  const homeDesktop = queryClient.getQueryData<HomeApiResponse>(["home-data", "desktop"]);
  const homeMobile = queryClient.getQueryData<HomeApiResponse>(["home-data", "mobile"]);
  const homeData = homeDesktop ?? homeMobile;

  const seeded = useMemo(() => {
    if (homeData?.categoryTree && homeData.categoryTree.length > 0) {
      const nodes = buildCategoryTree(homeData.categoryTree);
      if (nodes.length > 0) return { nodes, isFull: true };
    }
    if (homeData?.categories && homeData.categories.length > 0) {
      const nodes = buildCategoryTreeFromHomeCategories(homeData.categories);
      if (nodes.length > 0) return { nodes, isFull: false };
    }
    return undefined;
  }, [homeData]);

  const isHomeRoute =
    typeof window !== "undefined" && window.location.pathname === "/";
  const requireFullTree = options?.requireFullTree ?? false;
  const wantEnabled = options?.enabled ?? true;

  // On `/`, wait for `Home/Index` to settle before falling back to `/Category/*`,
  // and skip extra fetches completely for summary consumers (like Footer) when Home already seeded categories.
  const canFetchFromNetwork =
    wantEnabled &&
    !(isHomeRoute && isHomeFetching) &&
    !(seeded?.isFull) &&
    !(isHomeRoute && !requireFullTree && Boolean(seeded?.nodes?.length || homeData));

  return useQuery<CategoryTreeNode[]>({
    queryKey: CATEGORY_TREE_QUERY_KEY,
    queryFn: ({ signal }) => loadCategoryTree(queryClient, signal),
    enabled: canFetchFromNetwork,
    initialData: seeded && seeded.nodes.length > 0 ? seeded.nodes : undefined,
    initialDataUpdatedAt: seeded?.isFull ? Date.now() : 0,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 0,
  });
}
