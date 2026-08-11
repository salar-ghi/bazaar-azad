import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ListChecks, ChevronDown } from 'lucide-react';
import { Product } from '@/types/product';
import { cn } from '@/lib/utils';

interface ProductFeaturesDialogProps {
  product: Product;
  /** Total number of attribute rows available */
  count: number;
}

/**
 * "Show all features & attributes" — opens a scrollable dialog listing every
 * attribute (name/value) and feature returned by the backend for a product.
 */
const ProductFeaturesDialog: React.FC<ProductFeaturesDialogProps> = ({ product, count }) => {
  const entries = Object.entries(product.specifications ?? {}).filter(
    ([, v]) => String(v ?? '').trim() !== '',
  );
  const features = (product.features ?? []).filter((f) => String(f).trim() !== '');

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="w-full justify-between rounded-xl border-border bg-card shadow-sm hover:shadow-md hover:bg-muted/50"
        >
          <span className="flex items-center gap-2 text-xs sm:text-sm font-medium sm:font-semibold">
            <ListChecks className="h-4 w-4 text-primary" />
            مشاهده همه ویژگی‌ها و مشخصات
          </span>
          <span className="flex items-center gap-1 text-[10px] sm:text-xs text-muted-foreground">
            {count} مورد
            <ChevronDown className="h-4 w-4" />
          </span>
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="max-w-2xl w-[95vw] max-h-[85vh] overflow-y-auto text-right">
        <DialogHeader className="text-right">
          <DialogTitle className="text-right text-sm sm:text-base">ویژگی‌ها و مشخصات {product.name}</DialogTitle>
        </DialogHeader>

        {features.length > 0 && (
          <ul className="space-y-2 mb-4">
            {features.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-foreground">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        )}

        {entries.length > 0 ? (
          <div className="rounded-2xl border border-border overflow-hidden bg-card shadow-sm">
            <dl className="divide-y divide-border">
              {entries.map(([name, value], index) => (
                <div
                  key={name}
                  className={cn(
                    'grid grid-cols-1 sm:grid-cols-[minmax(120px,180px)_1fr] gap-1 sm:gap-4 px-4 py-3',
                    index % 2 === 1 && 'bg-muted/30',
                  )}
                >
                  <dt className="text-[11px] sm:text-xs font-medium sm:font-semibold text-muted-foreground sm:border-l sm:border-dashed sm:border-border sm:pl-4">
                    {name}
                  </dt>
                  <dd className="text-xs sm:text-sm font-normal sm:font-medium text-foreground break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        ) : (
          <p className="text-xs sm:text-sm text-muted-foreground py-4">مشخصاتی برای این محصول ثبت نشده است.</p>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProductFeaturesDialog;
