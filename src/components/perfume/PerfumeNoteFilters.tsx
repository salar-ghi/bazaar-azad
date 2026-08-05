import React from 'react';
import { cn } from '@/lib/utils';
import { Flower2, Trees, Citrus, Flame, Waves, Sparkles, Sun, Snowflake, Moon, Briefcase, HeartHandshake, PartyPopper } from 'lucide-react';

export const scentFamilies = [
  { id: 'همه', label: 'همه رایحه‌ها', icon: Sparkles, keywords: [] as string[] },
  { id: 'گلی', label: 'گلی', icon: Flower2, keywords: ['گل', 'رز', 'یاس', 'floral'] },
  { id: 'چوبی', label: 'چوبی', icon: Trees, keywords: ['چوب', 'صندل', 'عود', 'wood'] },
  { id: 'مرکباتی', label: 'مرکباتی', icon: Citrus, keywords: ['مرکبات', 'لیمو', 'پرتقال', 'citrus'] },
  { id: 'شرقی', label: 'شرقی و ادویه‌ای', icon: Flame, keywords: ['شرقی', 'ادویه', 'وانیل', 'امبر'] },
  { id: 'اقیانوسی', label: 'اقیانوسی', icon: Waves, keywords: ['دریایی', 'آبی', 'اقیانوس', 'fresh'] },
];

export const occasions = [
  { id: 'همه', label: 'همه موقعیت‌ها', icon: Sparkles },
  { id: 'روزمره', label: 'روزمره', icon: Sun },
  { id: 'اداری', label: 'اداری', icon: Briefcase },
  { id: 'مهمانی', label: 'مهمانی شب', icon: PartyPopper },
  { id: 'رمانتیک', label: 'قرار عاشقانه', icon: HeartHandshake },
];

export const seasons = [
  { id: 'همه', label: 'همه فصل‌ها', icon: Sparkles },
  { id: 'بهار', label: 'بهار', icon: Flower2 },
  { id: 'تابستان', label: 'تابستان', icon: Sun },
  { id: 'پاییز', label: 'پاییز', icon: Moon },
  { id: 'زمستان', label: 'زمستان', icon: Snowflake },
];

export const sizes = ['همه حجم‌ها', '30ml', '50ml', '75ml', '100ml'];

interface ChipRowProps {
  title: string;
  items: { id: string; label: string; icon?: React.ElementType }[];
  value: string;
  onChange: (v: string) => void;
  wrap?: boolean;
}

const ChipRow: React.FC<ChipRowProps> = ({ title, items, value, onChange, wrap }) => (
  <div className="space-y-2">
    <p className="text-[11px] font-bold text-purple-900/70">{title}</p>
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
                ? 'border-transparent bg-gradient-to-l from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/25 scale-[1.03]'
                : 'border-purple-100 bg-white/70 text-purple-900/80 hover:border-purple-300 hover:bg-white hover:-translate-y-0.5',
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

interface PerfumeNoteFiltersProps {
  scentFamily: string;
  setScentFamily: (v: string) => void;
  occasion: string;
  setOccasion: (v: string) => void;
  season: string;
  setSeason: (v: string) => void;
  size: string;
  setSize: (v: string) => void;
  resultCount: number;
  onReset: () => void;
  sidebar?: boolean;
}

const PerfumeNoteFilters: React.FC<PerfumeNoteFiltersProps> = ({
  scentFamily, setScentFamily, occasion, setOccasion, season, setSeason, size, setSize, resultCount, onReset, sidebar,
}) => {
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-purple-100 bg-white/70 backdrop-blur-xl p-4 md:p-5 shadow-[0_18px_40px_-24px_rgba(88,28,135,0.5)] animate-fade-up', sidebar ? 'p-3.5' : 'mb-8')}>
      <div className="pointer-events-none absolute -top-16 -left-10 h-40 w-40 rounded-full bg-pink-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -right-6 h-40 w-40 rounded-full bg-purple-400/20 blur-3xl" />

      <div className="relative flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-pink-500 text-white">
            <Sparkles className="h-4 w-4" />
            <span className="absolute inset-0 rounded-full border border-purple-400 animate-pulse-ring" />
          </span>
          <div>
            <h3 className="text-sm md:text-base font-extrabold text-purple-950">فیلتر حرفه‌ای رایحه</h3>
            <p className="text-[11px] text-purple-900/60">{resultCount} عطر با انتخاب شما هماهنگ است</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-semibold text-purple-600 hover:text-pink-600 transition-colors"
        >
          پاک کردن فیلترها
        </button>
      </div>

      <div className={cn('relative grid grid-cols-1 gap-4', !sidebar && 'lg:grid-cols-2')}>
        <ChipRow title="خانواده رایحه" items={scentFamilies} value={scentFamily} onChange={setScentFamily} wrap={sidebar} />
        <ChipRow title="مناسبت" items={occasions} value={occasion} onChange={setOccasion} wrap={sidebar} />
        <ChipRow title="فصل پیشنهادی" items={seasons} value={season} onChange={setSeason} wrap={sidebar} />
        <ChipRow title="حجم" items={sizes.map((s) => ({ id: s, label: s }))} value={size} onChange={setSize} wrap={sidebar} />
      </div>
    </div>
  );
};

export default PerfumeNoteFilters;
