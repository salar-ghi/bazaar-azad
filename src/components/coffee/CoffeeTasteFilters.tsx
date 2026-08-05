import React from 'react';
import { cn } from '@/lib/utils';
import { Coffee, Flame, Droplets, Leaf, Sparkles, Milk, Globe2 } from 'lucide-react';

export const roastLevels = [
  { id: 'همه', label: 'همه برشته‌کاری‌ها', icon: Sparkles },
  { id: 'روشن', label: 'برشته روشن', icon: Leaf },
  { id: 'متوسط', label: 'برشته متوسط', icon: Coffee },
  { id: 'تیره', label: 'برشته تیره', icon: Flame },
];

export const origins = [
  { id: 'همه', label: 'همه منشاءها', icon: Globe2 },
  { id: 'کلمبیا', label: 'کلمبیا', icon: Globe2 },
  { id: 'برزیل', label: 'برزیل', icon: Globe2 },
  { id: 'اتیوپی', label: 'اتیوپی', icon: Globe2 },
  { id: 'ایتالیا', label: 'ایتالیا', icon: Globe2 },
];

export const brewMethods = [
  { id: 'همه', label: 'همه روش‌ها', icon: Sparkles },
  { id: 'اسپرسو', label: 'اسپرسو', icon: Coffee },
  { id: 'فرنچ پرس', label: 'فرنچ پرس', icon: Droplets },
  { id: 'موکاپات', label: 'موکاپات', icon: Flame },
  { id: 'دمی و پوراور', label: 'پوراور', icon: Milk },
];

interface ChipRowProps {
  title: string;
  items: { id: string; label: string; icon?: React.ElementType }[];
  value: string;
  onChange: (v: string) => void;
  wrap?: boolean;
}

const ChipRow: React.FC<ChipRowProps> = ({ title, items, value, onChange, wrap }) => (
  <div className="space-y-2">
    <p className="text-[11px] font-bold text-amber-900/70">{title}</p>
    <div className={cn('flex gap-2 pb-1 -mx-1 px-1', wrap ? 'flex-wrap' : 'overflow-x-auto scrollbar-none snap-x')}>
      {items.map((item) => {
        const Icon = item.icon;
        const active = value === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={cn(
              'snap-start shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] md:text-xs font-semibold transition-all duration-300',
              active
                ? 'border-transparent bg-gradient-to-l from-amber-700 to-orange-500 text-white shadow-lg shadow-amber-600/25 scale-[1.03]'
                : 'border-amber-100 bg-white/70 text-amber-900/80 hover:border-amber-300 hover:bg-white hover:-translate-y-0.5',
            )}
          >
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {item.label}
          </button>
        );
      })}
    </div>
  </div>
);

interface CoffeeTasteFiltersProps {
  roast: string;
  setRoast: (v: string) => void;
  origin: string;
  setOrigin: (v: string) => void;
  brew: string;
  setBrew: (v: string) => void;
  resultCount: number;
  onReset: () => void;
  sidebar?: boolean;
}

const CoffeeTasteFilters: React.FC<CoffeeTasteFiltersProps> = ({
  roast, setRoast, origin, setOrigin, brew, setBrew, resultCount, onReset, sidebar,
}) => (
  <div className={cn('relative overflow-hidden rounded-2xl border border-amber-100 bg-white/70 backdrop-blur-xl p-4 md:p-5 shadow-[0_18px_40px_-24px_rgba(120,53,15,0.5)] animate-fade-up', sidebar ? 'p-3.5' : 'mb-8')}>
    <div className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-amber-300/25 blur-3xl" />
    <div className="relative flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-700 to-orange-500 text-white">
          <Coffee className="h-4 w-4" />
          <span className="absolute inset-0 rounded-full border border-amber-400 animate-pulse-ring" />
        </span>
        <div>
          <h3 className="text-sm md:text-base font-extrabold text-amber-950">فیلتر حرفه‌ای طعم</h3>
          <p className="text-[11px] text-amber-900/60">{resultCount} محصول با ذائقه شما هماهنگ است</p>
        </div>
      </div>
      <button type="button" onClick={onReset} className="text-[11px] font-semibold text-amber-700 hover:text-orange-600 transition-colors">
        پاک کردن فیلترها
      </button>
    </div>
    <div className={cn('relative grid grid-cols-1 gap-4', !sidebar && 'lg:grid-cols-3')}>
      <ChipRow title="درجه برشته‌کاری" items={roastLevels} value={roast} onChange={setRoast} wrap={sidebar} />
      <ChipRow title="منشاء دانه" items={origins} value={origin} onChange={setOrigin} wrap={sidebar} />
      <ChipRow title="روش دم‌آوری" items={brewMethods} value={brew} onChange={setBrew} wrap={sidebar} />
    </div>
  </div>
);

export default CoffeeTasteFilters;
