import { useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchAllCategoriesCached,
  fetchCategoryTree,
  findCategoryBySlug,
  type BackendCategory,
  type HomeApiResponse,
} from "@/lib/api";

export interface CategoryTreeNode {
  id: number;
  name: string;
  slug?: string;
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

export function getCategoryHref(node: Pick<CategoryTreeNode, "id" | "slug">): string {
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

async function loadCategoryTree(signal?: AbortSignal): Promise<CategoryTreeNode[]> {
  try {
    const treePayload = await fetchCategoryTree(signal);
    const normalized = buildCategoryTree(treePayload);
    if (normalized.length > 0) return normalized;
  } catch {
    // `/api/Category/tree` may not be deployed yet — fall back to flat categories.
  }

  const flatCategories = await fetchAllCategoriesCached(signal);
  return buildCategoryTree(flatCategories);
}

export function useCategoryTree(options?: { enabled?: boolean }) {
  const queryClient = useQueryClient();
  const homeDesktop = queryClient.getQueryData<HomeApiResponse>(["home-data", "desktop"]);
  const homeMobile = queryClient.getQueryData<HomeApiResponse>(["home-data", "mobile"]);
  const homeTreePayload = homeDesktop?.categoryTree ?? homeMobile?.categoryTree;
  const seededTree = useMemo(
    () => (homeTreePayload ? buildCategoryTree(homeTreePayload) : undefined),
    [homeTreePayload],
  );

  return useQuery<CategoryTreeNode[]>({
    queryKey: ["category-tree"],
    queryFn: ({ signal }) => loadCategoryTree(signal),
    enabled: options?.enabled ?? true,
    initialData: seededTree && seededTree.length > 0 ? seededTree : undefined,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 0,
  });
}
