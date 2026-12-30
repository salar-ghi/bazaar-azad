import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  FALLBACK_TOP_CATEGORIES,
  getCategoryHref,
  useCategoryTree,
} from '@/hooks/useCategoryTree';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

interface BottomCategorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BottomCategorySheet: React.FC<BottomCategorySheetProps> = ({
  open,
  onOpenChange,
}) => {
  const { data: tree = [], isLoading } = useCategoryTree({
    enabled: open,
    requireFullTree: true,
  });

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="rounded-t-2xl max-h-[80vh] overflow-y-auto px-4 pb-6"
        dir="rtl"
      >
        <SheetHeader className="text-right pb-2 border-b border-border/60">
          <SheetTitle className="text-base font-bold">دسته‌بندی کالاها</SheetTitle>
        </SheetHeader>

        {isLoading && tree.length === 0 ? (
          <div className="space-y-2.5 mt-4">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-11 w-full rounded-xl" />
            ))}
          </div>
        ) : tree.length === 0 ? (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {FALLBACK_TOP_CATEGORIES.map((c) => (
              <SheetClose asChild key={c.href}>
                <Link
                  to={c.href}
                  className="rounded-xl border border-border/60 bg-muted/40 px-3 py-3 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                >
                  {c.label}
                </Link>
              </SheetClose>
            ))}
          </div>
        ) : (
          <Accordion type="single" collapsible className="mt-2 divide-y divide-border/50">
            {tree.map((cat) => {
              const isComingSoon = cat.totalProductCount === 0;
              if (cat.children.length === 0) {
                return (
                  <div key={cat.id} className="py-1">
                    <SheetClose asChild>
                      <Link
                        to={getCategoryHref(cat)}
                        className={cn(
                          'flex items-center justify-between gap-2 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-muted/60',
                          isComingSoon ? 'text-muted-foreground' : 'font-semibold text-foreground',
                        )}
                      >
                        <span className="truncate">{cat.name}</span>
                        {isComingSoon ? (
                          <span className="text-[10px] rounded bg-muted px-1.5 py-0.5 text-muted-foreground shrink-0">
                            به‌زودی
                          </span>
                        ) : (
                          <ChevronLeft className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                      </Link>
                    </SheetClose>
                  </div>
                );
              }

              return (
                <AccordionItem
                  key={cat.id}
                  value={`cat-${cat.id}`}
                  className="border-b-0"
                >
                  <AccordionTrigger
                    className={cn(
                      'px-2 py-3 text-sm hover:no-underline rounded-lg hover:bg-muted/40',
                      isComingSoon ? 'text-muted-foreground font-medium' : 'text-foreground font-semibold',
                    )}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span className="truncate">{cat.name}</span>
                      {isComingSoon ? (
                        <span className="text-[10px] rounded bg-muted px-1.5 py-0.5 text-muted-foreground font-normal shrink-0">
                          به‌زودی
                        </span>
                      ) : (
                        <span className="text-[10px] rounded-full bg-primary/10 px-1.5 py-0.5 text-primary font-semibold shrink-0">
                          {cat.totalProductCount.toLocaleString('fa-IR')}
                        </span>
                      )}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-3 pt-1 px-2 space-y-2.5">
                    <SheetClose asChild>
                      <Link
                        to={getCategoryHref(cat)}
                        className="flex items-center justify-between rounded-xl bg-primary/5 border border-primary/15 px-3 py-2 text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                      >
                        <span>مشاهده همه کالاهای این دسته</span>
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </Link>
                    </SheetClose>

                    <div className="space-y-2 pr-1">
                      {cat.children.map((sub) => {
                        const subComingSoon = sub.totalProductCount === 0;
                        return (
                          <div key={sub.id} className="space-y-1.5">
                            <SheetClose asChild>
                              <Link
                                to={getCategoryHref(sub)}
                                className={cn(
                                  'flex items-center justify-between gap-2 rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs transition-colors hover:bg-muted/70',
                                  subComingSoon
                                    ? 'text-muted-foreground'
                                    : 'font-semibold text-foreground',
                                )}
                              >
                                <span className="truncate">{sub.name}</span>
                                {subComingSoon ? (
                                  <span className="text-[10px] text-muted-foreground shrink-0">
                                    به‌زودی
                                  </span>
                                ) : (
                                  <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                )}
                              </Link>
                            </SheetClose>

                            {sub.children.length > 0 && (
                              <div className="grid grid-cols-2 gap-1.5 pr-3">
                                {sub.children.map((leaf) => {
                                  const leafComingSoon = leaf.totalProductCount === 0;
                                  return (
                                    <SheetClose asChild key={leaf.id}>
                                      <Link
                                        to={getCategoryHref(leaf)}
                                        className={cn(
                                          'flex items-center justify-between gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-2 text-[11px] transition-colors hover:bg-muted/60',
                                          leafComingSoon
                                            ? 'text-muted-foreground'
                                            : 'text-foreground font-medium',
                                        )}
                                      >
                                        <span className="truncate">{leaf.name}</span>
                                        {leafComingSoon && (
                                          <span className="text-[9px] text-muted-foreground shrink-0">
                                            به‌زودی
                                          </span>
                                        )}
                                      </Link>
                                    </SheetClose>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default BottomCategorySheet;
