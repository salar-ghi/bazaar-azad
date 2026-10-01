import React, { useEffect, useState } from 'react';
import { ChevronDown, Star, Truck, PackageCheck } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import type { FacetedFilters } from '@/hooks/useFacetedFilters';
import type { FacetOption } from '@/lib/filters/types';

const fa = (n: number) => n.toLocaleString('fa-IR');

const Section: React.FC<{ title: string; badge?: number; defaultOpen?: boolean; children: React.ReactNode }> = ({
  title,
  badge,
  defaultOpen = true,
  children,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="border-b border-border/60 py-3 last:border-0">
      <CollapsibleTrigger className="flex w-full items-center justify-between text-[12px] font-extrabold text-foreground/85">
        <span className="flex items-center gap-1.5">
          {title}
          {!!badge && <span className="rounded-full bg-primary/10 px-1.5 text-[10px] text-primary">{fa(badge)}</span>}
        </span>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3">{children}</CollapsibleContent>
    </Collapsible>
  );
};

const OptionList: React.FC<{
  options: FacetOption[];
  onToggle: (value: string) => void;
  limit?: number;
}> = ({ options, onToggle, limit = 7 }) => {
  const [all, setAll] = useState(false);
  if (!options.length) return <p className="text-[11px] text-muted-foreground">گزینه‌ای موجود نیست</p>;
  const shown = all ? options : options.slice(0, limit);
  return (
    <div className="space-y-1">
      {shown.map((o) => {
        const disabled = o.count === 0 && !o.selected;
        return (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer items-center justify-between rounded-lg px-1.5 py-1.5 text-[12px] transition-colors hover:bg-muted/60',
              disabled && 'pointer-events-none opacity-40',
            )}
          >
            <span className="flex items-center gap-2">
              <Checkbox checked={o.selected} disabled={disabled} onCheckedChange={() => onToggle(o.value)} />
              <span className={cn(o.selected && 'font-bold')}>{o.label}</span>
            </span>
            <span className="text-[10px] text-muted-foreground">{fa(o.count)}</span>
          </label>
        );
      })}
      {options.length > limit && (
        <button type="button" onClick={() => setAll(!all)} className="px-1.5 text-[11px] font-bold text-primary">
          {all ? 'نمایش کمتر' : `نمایش همه (${fa(options.length)})`}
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
  if (max <= min) return <p className="text-[11px] text-muted-foreground">بازه‌ای برای انتخاب نیست</p>;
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
      <div className="flex items-center justify-between gap-2 text-[11px]">
        <span className="rounded-lg bg-muted px-2 py-1">از {fa(local[0])} {unit}</span>
        <span className="rounded-lg bg-muted px-2 py-1">تا {fa(local[1])} {unit}</span>
      </div>
    </div>
  );
};

const ToggleRow: React.FC<{ icon: React.ReactNode; label: string; count: number; checked: boolean; onChange: (v: boolean) => void }> = ({
  icon,
  label,
  count,
  checked,
  onChange,
}) => {
  const disabled = count === 0 && !checked;
  return (
    <label className={cn('flex cursor-pointer items-center justify-between py-1 text-[12px]', disabled && 'opacity-40 pointer-events-none')}>
      <span className="flex items-center gap-2 font-semibold">
        {icon}
        {label}
        <span className="text-[10px] font-normal text-muted-foreground">({fa(count)})</span>
      </span>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </label>
  );
};

const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

/** Global (cross-category) + metadata-driven category facets. */
const FacetSidebar: React.FC<{ filters: FacetedFilters; className?: string }> = ({ filters, className }) => {
  const { state, update, facets } = filters;
  const { price } = facets;

  return (
    <div className={cn('rounded-2xl border border-border/60 bg-card/80 px-4 py-1 shadow-sm backdrop-blur-xl', className)}>
      {/* ---------- global facets ---------- */}
      <div className="border-b border-border/60 py-3 space-y-1">
        <ToggleRow
          icon={<PackageCheck className="h-4 w-4 text-primary" />}
          label="فقط کالاهای موجود"
          count={facets.inStockCount}
          checked={state.inStock}
          onChange={(v) => update({ inStock: v })}
        />
        <ToggleRow
          icon={<Truck className="h-4 w-4 text-primary" />}
          label="ارسال سریع"
          count={facets.expressCount}
          checked={state.express}
          onChange={(v) => update({ express: v })}
        />
      </div>

      <Section title="برند" badge={state.brands.length}>
        <OptionList options={facets.brands} onToggle={(v) => update({ brands: toggle(state.brands, v) })} />
      </Section>

      <Section title="محدوده قیمت (تومان)" badge={state.priceMin !== undefined || state.priceMax !== undefined ? 1 : 0}>
        <RangeControl
          min={price.min}
          max={price.max}
          value={[state.priceMin ?? price.min, state.priceMax ?? price.max]}
          onCommit={([lo, hi]) =>
            update({ priceMin: lo > price.min ? lo : undefined, priceMax: hi < price.max ? hi : undefined })
          }
        />
      </Section>

      <Section title="امتیاز فروشنده" badge={state.sellerRating ? 1 : 0} defaultOpen={false}>
        {facets.sellerRatings.length ? (
          <div className="space-y-1">
            {facets.sellerRatings.map((o) => (
              <button
                key={o.value}
                type="button"
                onClick={() => update({ sellerRating: o.selected ? undefined : Number(o.value) })}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[12px] transition-colors',
                  o.selected ? 'bg-primary/10 font-bold text-primary' : 'hover:bg-muted/60',
                )}
              >
                <span className="flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-current text-amber-500" />
                  {o.label}
                </span>
                <span className="text-[10px] text-muted-foreground">{fa(o.count)}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground">امتیاز فروشنده برای این کالاها ثبت نشده</p>
        )}
      </Section>

      {/* ---------- category-specific dynamic facets ---------- */}
      {facets.attributes.map(({ def, options, min, max, count }) => {
        const selected = state.attrs[def.key] ?? [];
        const setAttr = (v: string[]) => update({ attrs: { ...state.attrs, [def.key]: v } });
        const title = def.unit ? `${def.name} (${def.unit})` : def.name;

        if (def.type === 'boolean') {
          return (
            <div key={def.key} className="border-b border-border/60 py-3 last:border-0">
              <ToggleRow icon={null} label={def.name} count={count} checked={selected.length > 0} onChange={(v) => setAttr(v ? ['1'] : [])} />
            </div>
          );
        }
        if (def.type === 'range') {
          if (!count) return null;
          const [lo, hi] = (selected[0] ?? '').split('-').map(Number);
          return (
            <Section key={def.key} title={title} badge={selected.length ? 1 : 0} defaultOpen={!def.collapsed}>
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
        return (
          <Section key={def.key} title={title} badge={selected.length} defaultOpen={!def.collapsed}>
            <OptionList
              options={options}
              onToggle={(v) => setAttr(def.type === 'select' ? (selected.includes(v) ? [] : [v]) : toggle(selected, v))}
            />
          </Section>
        );
      })}
    </div>
  );
};

export default FacetSidebar;
