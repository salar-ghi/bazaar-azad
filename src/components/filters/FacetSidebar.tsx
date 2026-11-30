import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronDown,
  Layers,
  PackageCheck,
  Palette,
  Percent,
  Search,
  Star,
  Truck,
} from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import type { FacetedFilters } from "@/hooks/useFacetedFilters";
import type { CategoryAttributeDefinition, FacetOption } from "@/lib/filters/types";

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

const Section: React.FC<{
  title: string;
  badge?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, badge, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="border-b border-slate-100 py-3.5 last:border-0"
    >
      <CollapsibleTrigger className="group flex w-full items-center justify-between text-[12.5px] font-bold text-slate-800 transition-colors hover:text-primary">
        <span className="flex items-center gap-2">
          <span>{title}</span>
          {!!badge && (
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary/10 px-1.5 text-[10px] font-extrabold text-primary tabular-nums">
              {fa(badge)}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-slate-400 transition-transform duration-200 group-hover:text-slate-600",
            open && "rotate-180",
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3">{children}</CollapsibleContent>
    </Collapsible>
  );
};

const ColorSwatchList: React.FC<{
  options: FacetOption[];
  onToggle: (value: string) => void;
}> = ({ options, onToggle }) => {
  const [showAll, setShowAll] = useState(false);
  const limit = 10;
  const shown = showAll ? options : options.slice(0, limit);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {shown.map((o) => {
          const disabled = o.count === 0 && !o.selected;
          const light = isLightHex(o.colorHex);
          return (
            <button
              key={o.value}
              type="button"
              disabled={disabled}
              onClick={() => onToggle(o.value)}
              title={`${o.label} (${fa(o.count)})`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all",
                o.selected
                  ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30 font-bold"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                disabled && "pointer-events-none opacity-35",
              )}
            >
              <span
                className={cn(
                  "relative flex h-4 w-4 shrink-0 items-center justify-center rounded-full border shadow-inner",
                  light ? "border-slate-300" : "border-black/15",
                )}
                style={{ backgroundColor: o.colorHex ?? "#cbd5e1" }}
              >
                {o.selected && (
                  <Check
                    className={cn(
                      "h-2.5 w-2.5 stroke-[3]",
                      light ? "text-slate-900" : "text-white",
                    )}
                  />
                )}
              </span>
              <span className="max-w-[84px] truncate">{o.label}</span>
              <span className="text-[10px] text-slate-400 tabular-nums">
                {fa(o.count)}
              </span>
            </button>
          );
        })}
      </div>
      {options.length > limit && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="px-1 text-[11px] font-bold text-primary hover:underline"
        >
          {showAll ? "نمایش کمتر" : `مشاهده همه رنگ‌ها (${fa(options.length)})`}
        </button>
      )}
    </div>
  );
};

const PillOptionGrid: React.FC<{
  options: FacetOption[];
  unit?: string;
  onToggle: (value: string) => void;
}> = ({ options, unit, onToggle }) => {
  const [showAll, setShowAll] = useState(false);
  const limit = 9;
  const shown = showAll ? options : options.slice(0, limit);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {shown.map((o) => {
          const disabled = o.count === 0 && !o.selected;
          const displayLabel =
            unit && !o.label.includes(unit) ? `${o.label} ${unit}` : o.label;
          return (
            <button
              key={o.value}
              type="button"
              disabled={disabled}
              onClick={() => onToggle(o.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-all",
                o.selected
                  ? "border-primary bg-primary text-white shadow-sm"
                  : "border-slate-200/90 bg-slate-50/70 text-slate-700 hover:border-primary/40 hover:bg-white",
                disabled && "pointer-events-none opacity-35",
              )}
            >
              <span>{displayLabel}</span>
              <span
                className={cn(
                  "text-[10px] tabular-nums",
                  o.selected ? "text-white/80" : "text-slate-400",
                )}
              >
                ({fa(o.count)})
              </span>
            </button>
          );
        })}
      </div>
      {options.length > limit && (
        <button
          type="button"
          onClick={() => setShowAll(!showAll)}
          className="px-1 text-[11px] font-bold text-primary hover:underline"
        >
          {showAll ? "نمایش کمتر" : `نمایش همه (${fa(options.length)})`}
        </button>
      )}
    </div>
  );
};

const OptionList: React.FC<{
  options: FacetOption[];
  unit?: string;
  onToggle: (value: string) => void;
  limit?: number;
}> = ({ options, unit, onToggle, limit = 7 }) => {
  const [all, setAll] = useState(false);
  const [query, setQuery] = useState("");

  if (!options.length) {
    return <p className="text-[11px] text-slate-400">گزینه‌ای موجود نیست</p>;
  }

  const filtered = query.trim()
    ? options.filter((o) =>
        o.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : options;
  const shown = all || query.trim() ? filtered : filtered.slice(0, limit);

  return (
    <div className="space-y-1.5">
      {options.length > 6 && (
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو..."
            className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-8 pl-2.5 text-[11px] text-slate-700 placeholder:text-slate-400 focus:border-primary/40 focus:bg-white focus:outline-none"
          />
        </div>
      )}

      <div className="max-h-56 space-y-0.5 overflow-y-auto pl-0.5">
        {shown.map((o) => {
          const disabled = o.count === 0 && !o.selected;
          const displayLabel =
            unit && !o.label.includes(unit) ? `${o.label} ${unit}` : o.label;
          return (
            <label
              key={o.value}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-[12px] transition-colors hover:bg-slate-50",
                o.selected && "bg-primary/[0.06]",
                disabled && "pointer-events-none opacity-40",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <Checkbox
                  checked={o.selected}
                  disabled={disabled}
                  onCheckedChange={() => onToggle(o.value)}
                  className="h-4 w-4 rounded-[5px]"
                />
                <span
                  className={cn(
                    "truncate text-slate-700",
                    o.selected && "font-bold text-primary",
                  )}
                >
                  {displayLabel}
                </span>
              </span>
              <span className="shrink-0 rounded-md bg-slate-100/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 tabular-nums">
                {fa(o.count)}
              </span>
            </label>
          );
        })}
        {shown.length === 0 && (
          <p className="py-2 text-center text-[11px] text-slate-400">موردی یافت نشد</p>
        )}
      </div>

      {!query.trim() && filtered.length > limit && (
        <button
          type="button"
          onClick={() => setAll(!all)}
          className="px-2 pt-0.5 text-[11px] font-bold text-primary hover:underline"
        >
          {all ? "نمایش کمتر" : `نمایش همه (${fa(filtered.length)})`}
        </button>
      )}
    </div>
  );
};

const RangeControl: React.FC<{
  min: number;
  max: number;
  value: [number, number];
  unit?: string;
  onCommit: (v: [number, number]) => void;
}> = ({ min, max, value, unit, onCommit }) => {
  const [local, setLocal] = useState<[number, number]>(value);
  useEffect(() => setLocal(value), [value[0], value[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  if (max <= min) {
    return <p className="text-[11px] text-slate-400">بازه‌ای برای انتخاب نیست</p>;
  }
  const step = Math.max(1, Math.round((max - min) / 100));
  return (
    <div className="space-y-3 px-1">
      <Slider
        dir="rtl"
        min={min}
        max={max}
        step={step}
        value={local}
        onValueChange={(v) => setLocal([v[0], v[1]] as [number, number])}
        onValueCommit={(v) => onCommit([v[0], v[1]] as [number, number])}
      />
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-center">
          <span className="block text-[9.5px] text-slate-400">حداقل</span>
          <span className="font-bold text-slate-800 tabular-nums">
            {fa(local[0])} {unit}
          </span>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-center">
          <span className="block text-[9.5px] text-slate-400">حداکثر</span>
          <span className="font-bold text-slate-800 tabular-nums">
            {fa(local[1])} {unit}
          </span>
        </div>
      </div>
    </div>
  );
};

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  count: number;
  checked: boolean;
  onChange: (v: boolean) => void;
}> = ({ icon, label, count, checked, onChange }) => {
  const disabled = count === 0 && !checked;
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-between rounded-xl px-1.5 py-1.5 text-[12px] transition-colors hover:bg-slate-50",
        disabled && "pointer-events-none opacity-40",
      )}
    >
      <span className="flex items-center gap-2 font-semibold text-slate-700">
        {icon}
        <span>{label}</span>
        <span className="text-[10px] font-normal text-slate-400 tabular-nums">
          ({fa(count)})
        </span>
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </label>
  );
};

const toggle = (arr: string[], v: string) =>
  arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];

function shouldRenderPills(def: CategoryAttributeDefinition, options: FacetOption[]) {
  if (def.variantType === "size" || def.variantType === "capacity") return true;
  if (
    (def.isVariant || def.source === "variant") &&
    options.length <= 12 &&
    options.every((o) => o.label.length <= 14)
  ) {
    return true;
  }
  return false;
}

/** Global (cross-category) + product variants + dynamic store-panel EAV category facets. */
const FacetSidebar: React.FC<{
  filters: FacetedFilters;
  className?: string;
}> = ({ filters, className }) => {
  const { state, update, facets, isLoadingDefs } = filters;
  const { price } = facets;

  const renderDynamicFacet = ({
    def,
    options,
    min,
    max,
    count,
  }: FacetedFilters["facets"]["attributes"][number]) => {
    const selected = state.attrs[def.key] ?? [];
    const setAttr = (v: string[]) => update({ attrs: { ...state.attrs, [def.key]: v } });
    const title = def.unit ? `${def.name} (${def.unit})` : def.name;

    if (def.type === "boolean") {
      if (count === 0 && selected.length === 0) return null;
      return (
        <div key={def.key} className="border-b border-slate-100 py-3 last:border-0">
          <ToggleRow
            icon={null}
            label={def.name}
            count={count}
            checked={selected.length > 0}
            onChange={(v) => setAttr(v ? ["1"] : [])}
          />
        </div>
      );
    }

    if (def.type === "range") {
      if (!count) return null;
      const [lo, hi] = (selected[0] ?? "").split("-").map(Number);
      return (
        <Section
          key={def.key}
          title={title}
          badge={selected.length ? 1 : 0}
          defaultOpen={!def.collapsed}
        >
          <RangeControl
            min={min}
            max={max}
            unit={def.unit}
            value={[Number.isFinite(lo) ? lo : min, Number.isFinite(hi) ? hi : max]}
            onCommit={([a, b]) => setAttr(a <= min && b >= max ? [] : [`${a}-${b}`])}
          />
        </Section>
      );
    }

    if (!options.length) return null;

    const handleToggle = (v: string) =>
      setAttr(
        def.type === "select"
          ? selected.includes(v)
            ? []
            : [v]
          : toggle(selected, v),
      );

    const isColorFacet =
      def.variantType === "color" || options.some((o) => Boolean(o.colorHex));

    return (
      <Section
        key={def.key}
        title={title}
        badge={selected.length}
        defaultOpen={!def.collapsed}
      >
        {isColorFacet ? (
          <ColorSwatchList options={options} onToggle={handleToggle} />
        ) : shouldRenderPills(def, options) ? (
          <PillOptionGrid options={options} unit={def.unit} onToggle={handleToggle} />
        ) : (
          <OptionList options={options} unit={def.unit} onToggle={handleToggle} />
        )}
      </Section>
    );
  };

  const activeVariantFacets = facets.variantFacets.filter(
    (f) => f.options.length > 0 || f.count > 0,
  );
  const activeAttrFacets = facets.categoryAttributeFacets.filter(
    (f) => f.options.length > 0 || f.count > 0,
  );

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-1 shadow-[0_2px_16px_-8px_rgba(15,23,42,0.08)] backdrop-blur-xl",
        className,
      )}
    >
      {/* ---------- Quick Conversion Toggles ---------- */}
      <div className="space-y-0.5 border-b border-slate-100 py-3">
        <ToggleRow
          icon={<PackageCheck className="h-4 w-4 text-emerald-600" />}
          label="فقط کالاهای موجود"
          count={facets.inStockCount}
          checked={state.inStock}
          onChange={(v) => update({ inStock: v })}
        />
        <ToggleRow
          icon={<Percent className="h-4 w-4 text-rose-500" />}
          label="تخفیف‌دارها"
          count={facets.discountedCount}
          checked={state.discounted}
          onChange={(v) => update({ discounted: v })}
        />
        <ToggleRow
          icon={<Truck className="h-4 w-4 text-primary" />}
          label="ارسال سریع"
          count={facets.expressCount}
          checked={state.express}
          onChange={(v) => update({ express: v })}
        />
      </div>

      {/* ---------- Brands ---------- */}
      {facets.brands.length > 0 && (
        <Section title="برند" badge={state.brands.length}>
          <OptionList
            options={facets.brands}
            onToggle={(v) => update({ brands: toggle(state.brands, v) })}
          />
        </Section>
      )}

      {/* ---------- Price Range ---------- */}
      {price.max > price.min && (
        <Section
          title="محدوده قیمت (تومان)"
          badge={
            state.priceMin !== undefined || state.priceMax !== undefined ? 1 : 0
          }
        >
          <RangeControl
            min={price.min}
            max={price.max}
            value={[state.priceMin ?? price.min, state.priceMax ?? price.max]}
            onCommit={([lo, hi]) =>
              update({
                priceMin: lo > price.min ? lo : undefined,
                priceMax: hi < price.max ? hi : undefined,
              })
            }
          />
        </Section>
      )}

      {/* ---------- Product Variants (Color, Capacity, Size, Material...) ---------- */}
      {activeVariantFacets.length > 0 && (
        <>
          <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-600">
            <Palette className="h-3.5 w-3.5 text-primary" />
            <span>متغیرهای محصول</span>
          </div>
          {activeVariantFacets.map(renderDynamicFacet)}
        </>
      )}

      {/* ---------- Category-Specific Dynamic EAV Attributes ---------- */}
      {isLoadingDefs && activeAttrFacets.length === 0 && (
        <div className="space-y-2.5 border-b border-slate-100 py-4">
          <div className="h-3.5 w-28 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-full animate-pulse rounded-lg bg-slate-100" />
          <div className="h-7 w-4/5 animate-pulse rounded-lg bg-slate-100" />
        </div>
      )}

      {activeAttrFacets.length > 0 && (
        <>
          <div className="mt-2 flex items-center gap-1.5 rounded-xl bg-primary/[0.05] px-2.5 py-1.5 text-[11px] font-bold text-primary">
            <Layers className="h-3.5 w-3.5" />
            <span>ویژگی‌های اختصاصی دسته</span>
          </div>
          {activeAttrFacets.map(renderDynamicFacet)}
        </>
      )}

      {/* ---------- Seller / Product Rating ---------- */}
      {facets.sellerRatings.length > 0 && (
        <Section
          title="حداقل امتیاز"
          badge={state.sellerRating ? 1 : 0}
          defaultOpen={false}
        >
          <div className="space-y-1">
            {facets.sellerRatings.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() =>
                  update({ sellerRating: o.selected ? undefined : Number(o.value) })
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-[12px] transition-colors",
                  o.selected
                    ? "bg-amber-50 font-bold text-amber-800 ring-1 ring-amber-200"
                    : "text-slate-700 hover:bg-slate-50",
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>{o.label}</span>
                </span>
                <span className="text-[10px] text-slate-400 tabular-nums">
                  {fa(o.count)}
                </span>
              </button>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
};

export default FacetSidebar;
