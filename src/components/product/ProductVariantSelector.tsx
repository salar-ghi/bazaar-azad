import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductVariant, ProductVariantOption } from "@/types/product";
import { resolveColorHex } from "@/lib/category-mappers";

interface ProductVariantSelectorProps {
  variants: ProductVariant[];
  selected: Record<string, ProductVariantOption>;
  onSelect: (variantName: string, option: ProductVariantOption) => void;
  compact?: boolean;
}

const fa = (n: number) => n.toLocaleString("fa-IR");

function isLightHex(hex?: string): boolean {
  if (!hex || !hex.startsWith("#")) return false;
  const clean = hex.slice(1);
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return false;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return r * 0.299 + g * 0.587 + b * 0.114 > 195;
}

const ProductVariantSelector: React.FC<ProductVariantSelectorProps> = ({
  variants,
  selected,
  onSelect,
  compact = false,
}) => {
  if (!variants.length) return null;

  return (
    <div dir="rtl" className={cn("space-y-3", compact && "space-y-2.5")}>
      {variants.map((variant) => {
        const current = selected[variant.name];
        const isColor = variant.type === "color";

        return (
          <div key={variant.name} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-600">
                {variant.name}
                {variant.required && <span className="mr-0.5 text-rose-500">*</span>}:{" "}
                <span className="font-bold text-slate-900">
                  {current?.name ?? "انتخاب نشده"}
                </span>
              </span>
            </div>

            {isColor ? (
              <div className="flex flex-wrap gap-2">
                {variant.options.map((opt) => {
                  const disabled =
                    opt.isAvailable === false || opt.stockQuantity === 0;
                  const active = current?.name === opt.name;
                  const hex = resolveColorHex(opt.value, opt.name) ?? "#cbd5e1";
                  const light = isLightHex(hex);

                  return (
                    <button
                      key={opt.name}
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelect(variant.name, opt)}
                      title={opt.name}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all",
                        active
                          ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300",
                        disabled && "cursor-not-allowed opacity-40 line-through",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded-full border shadow-inner",
                          light ? "border-slate-300" : "border-black/15",
                        )}
                        style={{ backgroundColor: hex }}
                      >
                        {active && (
                          <Check
                            className={cn(
                              "h-2.5 w-2.5 stroke-[3]",
                              light ? "text-slate-900" : "text-white",
                            )}
                          />
                        )}
                      </span>
                      <span>{opt.name}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {variant.options.map((opt) => {
                  const disabled =
                    opt.isAvailable === false || opt.stockQuantity === 0;
                  const active = current?.name === opt.name;
                  const adj = opt.priceAdjustment ?? 0;

                  return (
                    <button
                      key={opt.name}
                      type="button"
                      disabled={disabled}
                      onClick={() => onSelect(variant.name, opt)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all",
                        active
                          ? "border-primary bg-primary text-white shadow-xs"
                          : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-primary/40 hover:bg-white",
                        disabled && "cursor-not-allowed opacity-40 line-through",
                      )}
                    >
                      <span>{opt.name}</span>
                      {adj !== 0 && !compact && (
                        <span
                          className={cn(
                            "text-[10px] font-medium tabular-nums",
                            active ? "text-white/80" : "text-slate-400",
                          )}
                        >
                          ({adj > 0 ? `+${fa(adj)}` : fa(adj)})
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export function getDefaultVariantSelection(
  variants?: ProductVariant[],
): Record<string, ProductVariantOption> {
  const initial: Record<string, ProductVariantOption> = {};
  if (!variants?.length) return initial;
  for (const v of variants) {
    const first =
      v.options.find((o) => o.isAvailable !== false && o.stockQuantity !== 0) ??
      v.options[0];
    if (first) initial[v.name] = first;
  }
  return initial;
}

export default ProductVariantSelector;
