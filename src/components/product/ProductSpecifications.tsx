import React from 'react';
import { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { ListChecks } from 'lucide-react';

interface ProductSpecificationsProps {
  product: Product;
}

const ProductSpecifications: React.FC<ProductSpecificationsProps> = ({ product }) => {
  // Prefer API-provided specifications; fall back to `specs` used by the
  // comparison table.
  const source: Record<string, string> =
    product.specifications && Object.keys(product.specifications).length > 0
      ? product.specifications
      : product.specs
      ? Object.fromEntries(
          Object.entries(product.specs).map(([k, v]) => [k, String(v)]),
        )
      : {};

  const entries = Object.entries(source).filter(
    ([, value]) => value !== undefined && String(value).trim() !== '',
  );

  if (entries.length === 0) {
    return (
      <div dir="rtl" className="text-right text-xs sm:text-sm text-muted-foreground py-6">
        مشخصات فنی برای این محصول ثبت نشده است.
      </div>
    );
  }

  return (
    <div dir="rtl" className="space-y-4 text-right">
      <div className="flex items-center gap-2">
        <span className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
          <ListChecks className="h-4 w-4" />
        </span>
        <h3 className="text-sm sm:text-base font-bold text-foreground">مشخصات فنی</h3>
        <span className="text-[10px] sm:text-xs text-muted-foreground">({entries.length} مورد)</span>
      </div>

      <div className="rounded-2xl border border-border overflow-hidden bg-card">
        <dl className="divide-y divide-border">
          {entries.map(([name, value], index) => (
            <div
              key={name}
              className={cn(
                'grid grid-cols-1 sm:grid-cols-[minmax(120px,180px)_1fr] gap-1 sm:gap-4 px-4 py-3 transition-colors hover:bg-muted/60',
                index % 2 === 1 && 'bg-muted/30',
              )}
            >
              <dt className="text-[11px] sm:text-xs font-medium sm:font-semibold text-muted-foreground sm:border-l sm:border-dashed sm:border-border sm:pl-4">
                {name}
              </dt>
              <dd className="text-xs sm:text-sm font-normal sm:font-medium text-foreground break-words leading-relaxed">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
};

export default ProductSpecifications;
