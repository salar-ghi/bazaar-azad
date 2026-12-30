import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Menu,
  Smartphone,
  Shirt,
  Sparkles,
  Home,
  Dumbbell,
  Wind,
  Coffee,
  Gamepad2,
  BookOpen,
  ShoppingBasket,
  LayoutGrid,
  ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import {
  FALLBACK_TOP_CATEGORIES,
  getCategoryHref,
  useCategoryTree,
  type CategoryTreeNode,
} from '@/hooks/useCategoryTree';

function resolveCategoryIcon(node: Pick<CategoryTreeNode, 'name' | 'slug'>): {
  Icon: React.ComponentType<{ className?: string }>;
  accent: string;
} {
  const key = `${node.slug ?? ''} ${node.name}`.toLowerCase();
  if (/(digital|electronic|mobile|laptop|tablet|دیجیتال|موبایل|لپ|کامپیوتر|الکترونیک)/.test(key)) {
    return { Icon: Smartphone, accent: 'text-sky-600' };
  }
  if (/(beauty|cosmetic|skin|آرایش|بهداشت|پوست|زیبایی)/.test(key)) {
    return { Icon: Sparkles, accent: 'text-pink-500' };
  }
  if (/(sport|fitness|outdoor|ورزش|سفر|فیتنس)/.test(key)) {
    return { Icon: Dumbbell, accent: 'text-emerald-600' };
  }
  if (/(perfume|fragrance|عطر|ادکلن)/.test(key)) {
    return { Icon: Wind, accent: 'text-violet-600' };
  }
  if (/(coffee|tea|drink|قهوه|نوشیدنی|کافی)/.test(key)) {
    return { Icon: Coffee, accent: 'text-amber-800' };
  }
  if (/(toy|game|اسباب|بازی|سرگرمی)/.test(key)) {
    return { Icon: Gamepad2, accent: 'text-orange-500' };
  }
  if (/(book|stationery|کتاب|تحریر|لوازم)/.test(key)) {
    return { Icon: BookOpen, accent: 'text-indigo-600' };
  }
  if (/(fashion|clothes|wear|مد|پوشاک|لباس|کفش)/.test(key)) {
    return { Icon: Shirt, accent: 'text-rose-600' };
  }
  if (/(home|kitchen|appliance|خانه|آشپزخانه|خانگی)/.test(key)) {
    return { Icon: Home, accent: 'text-amber-600' };
  }
  if (/(supermarket|grocery|food|سوپر|خواربار|غذایی|میوه)/.test(key)) {
    return { Icon: ShoppingBasket, accent: 'text-green-600' };
  }
  return { Icon: LayoutGrid, accent: 'text-primary' };
}

const MegaMenu: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [hasHovered, setHasHovered] = useState(false);
  const { data: tree = [], isLoading } = useCategoryTree({
    enabled: open || hasHovered,
    requireFullTree: true,
  });
  const [activeId, setActiveId] = useState<number | null>(null);

  useEffect(() => {
    if (tree.length === 0) return;
    if (activeId === null || !tree.some((cat) => cat.id === activeId)) {
      setActiveId(tree[0].id);
    }
  }, [tree, activeId]);

  const active = tree.find((c) => c.id === activeId) ?? tree[0];
  const closeMenu = () => setOpen(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        setHasHovered(true);
        setOpen(true);
      }}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onFocus={() => setHasHovered(true)}
        onClick={() => {
          setHasHovered(true);
          setOpen((prev) => !prev);
        }}
        className={cn(
          'flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors',
          'text-foreground/85 hover:bg-muted hover:text-primary',
          open && 'bg-muted text-primary',
        )}
      >
        <Menu className="h-4 w-4" />
        <span>دسته‌بندی کالاها</span>
      </button>

      {/* Mega panel */}
      <div
        className={cn(
          'absolute right-0 top-full pt-1.5 z-50 transition-all duration-200',
          open
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none',
        )}
        style={{ width: 'min(960px, 90vw)' }}
      >
        <div className="rounded-2xl overflow-hidden border border-slate-200/80 shadow-2xl bg-white/95 backdrop-blur-xl">
          {isLoading && tree.length === 0 ? (
            <div className="grid grid-cols-[240px_1fr] min-h-[260px]">
              <div className="bg-slate-50/80 p-3 space-y-2">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-9 w-full rounded-lg" />
                ))}
              </div>
              <div className="p-6 space-y-4">
                <Skeleton className="h-6 w-44 rounded-lg" />
                <div className="grid grid-cols-3 gap-4">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          ) : tree.length === 0 ? (
            <div className="p-6">
              <p className="text-sm font-bold text-slate-900 mb-3">دسته‌بندی‌های فروشگاه</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {FALLBACK_TOP_CATEGORIES.map((item) => (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={closeMenu}
                    className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-3 text-sm font-medium text-slate-700 hover:border-primary/40 hover:bg-white hover:text-primary transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronLeft className="h-4 w-4 opacity-60" />
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[260px_1fr]">
              {/* Top-level categories list */}
              <ul className="bg-gradient-to-b from-slate-50/90 to-white py-2 max-h-[460px] overflow-y-auto border-l border-slate-100">
                {tree.map((cat) => {
                  const { Icon, accent } = resolveCategoryIcon(cat);
                  const isActive = active?.id === cat.id;
                  const isComingSoon = cat.totalProductCount === 0;
                  return (
                    <li key={cat.id}>
                      <Link
                        to={getCategoryHref(cat)}
                        onClick={closeMenu}
                        onMouseEnter={() => setActiveId(cat.id)}
                        className={cn(
                          'flex items-center justify-between gap-2 px-4 py-2.5 text-sm transition-all',
                          'border-r-2 border-transparent',
                          isActive
                            ? 'bg-white border-primary text-primary font-semibold shadow-[0_2px_10px_-6px_hsl(var(--primary)/0.35)]'
                            : isComingSoon
                              ? 'text-slate-400 hover:bg-white/70 hover:text-slate-600'
                              : 'text-slate-700 hover:bg-white/80 hover:text-slate-900',
                        )}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0',
                              isComingSoon ? 'text-slate-300' : accent,
                            )}
                          />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="flex items-center gap-1.5 shrink-0">
                          {isComingSoon ? (
                            <span className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-medium">
                              به‌زودی
                            </span>
                          ) : (
                            <ChevronLeft className="h-4 w-4 opacity-60" />
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Active category content */}
              {active && (
                <div key={active.id} className="p-6 animate-fade-in max-h-[460px] overflow-y-auto">
                  {(() => {
                    const { Icon: ActiveIcon, accent: activeAccent } = resolveCategoryIcon(active);
                    const activeComingSoon = active.totalProductCount === 0;
                    return (
                      <>
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                          <Link
                            to={getCategoryHref(active)}
                            onClick={closeMenu}
                            className="flex items-center gap-2 font-bold text-slate-900 hover:text-primary transition-colors"
                          >
                            <ActiveIcon
                              className={cn(
                                'h-5 w-5',
                                activeComingSoon ? 'text-slate-400' : activeAccent,
                              )}
                            />
                            <span>{active.name}</span>
                            {activeComingSoon ? (
                              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium">
                                به‌زودی
                              </span>
                            ) : (
                              <span className="text-[11px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold">
                                {active.totalProductCount.toLocaleString('fa-IR')} کالا
                              </span>
                            )}
                          </Link>
                          <Link
                            to={getCategoryHref(active)}
                            onClick={closeMenu}
                            className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
                          >
                            مشاهده همه
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </Link>
                        </div>

                        {active.children.length > 0 ? (
                          <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
                            {active.children.map((group) => {
                              const groupComingSoon = group.totalProductCount === 0;
                              return (
                                <div key={group.id} className="space-y-2.5">
                                  <Link
                                    to={getCategoryHref(group)}
                                    onClick={closeMenu}
                                    className={cn(
                                      'flex items-center gap-2 text-sm font-bold transition-colors',
                                      groupComingSoon
                                        ? 'text-slate-400 hover:text-slate-600'
                                        : 'text-slate-900 hover:text-primary',
                                    )}
                                  >
                                    <span className="border-r-2 border-primary/70 pr-2 truncate">
                                      {group.name}
                                    </span>
                                    {groupComingSoon && (
                                      <span className="text-[10px] bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded font-normal shrink-0">
                                        به‌زودی
                                      </span>
                                    )}
                                  </Link>

                                  {group.children.length > 0 && (
                                    <ul className="space-y-1.5 pr-2.5">
                                      {group.children.map((item) => {
                                        const itemComingSoon = item.totalProductCount === 0;
                                        return (
                                          <li key={item.id}>
                                            <Link
                                              to={getCategoryHref(item)}
                                              onClick={closeMenu}
                                              className={cn(
                                                'flex items-center justify-between gap-2 text-xs py-1 rounded transition-colors',
                                                itemComingSoon
                                                  ? 'text-slate-400 hover:text-slate-600'
                                                  : 'text-slate-600 hover:text-primary',
                                              )}
                                            >
                                              <span className="truncate">{item.name}</span>
                                              {itemComingSoon ? (
                                                <span className="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">
                                                  به‌زودی
                                                </span>
                                              ) : (
                                                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-medium shrink-0">
                                                  {item.totalProductCount.toLocaleString('fa-IR')}
                                                </span>
                                              )}
                                            </Link>
                                          </li>
                                        );
                                      })}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
                            <p className="text-sm font-medium text-slate-700">
                              {activeComingSoon
                                ? `هنوز کالایی در دسته «${active.name}» ثبت نشده است`
                                : `مشاهده ${active.totalProductCount.toLocaleString('fa-IR')} محصول موجود در دسته «${active.name}»`}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {activeComingSoon
                                ? 'به‌زودی کالاهای جدید به این بخش اضافه خواهد شد.'
                                : 'با ضمانت اصالت کالا و ارسال سراسری به سراسر ایران.'}
                            </p>
                            <Link
                              to={getCategoryHref(active)}
                              onClick={closeMenu}
                              className="mt-4 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                            >
                              {activeComingSoon ? 'مشاهده صفحه دسته‌بندی' : 'مشاهده محصولات'}
                              <ChevronLeft className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MegaMenu;
