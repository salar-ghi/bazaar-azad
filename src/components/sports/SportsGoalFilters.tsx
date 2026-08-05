import React from 'react';
import { cn } from '@/lib/utils';
import { Activity, Dumbbell, HeartPulse, Bike, Flame, Sparkles, Moon, Salad } from 'lucide-react';

export const fitnessGoals = [
  { id: 'همه', label: 'همه اهداف', icon: Sparkles, keywords: [] as string[] },
  { id: 'عضله‌سازی', label: 'عضله‌سازی', icon: Dumbbell, keywords: ['دمبل', 'وزنه', 'هالتر', 'بدنسازی'] },
  { id: 'کاهش وزن', label: 'چربی‌سوزی', icon: Flame, keywords: ['تردمیل', 'دوچرخه', 'طناب', 'کاردیو'] },
  { id: 'استقامت', label: 'استقامت و دویدن', icon: Activity, keywords: ['دویدن', 'کفش', 'ساعت', 'دوچرخه'] },
  { id: 'سلامت قلب', label: 'سلامت قلب', icon: HeartPulse, keywords: ['ساعت', 'مچ‌بند', 'ضربان'] },
  { id: 'ریکاوری', label: 'ریکاوری و آرامش', icon: Moon, keywords: ['یوگا', 'مت', 'فوم', 'ماساژ'] },
  { id: 'تغذیه', label: 'تغذیه ورزشی', icon: Salad, keywords: ['پروتئین', 'مکمل', 'شیکر'] },
];

export const trainingPlaces = [
  { id: 'همه', label: 'همه محیط‌ها', icon: Sparkles },
  { id: 'خانه', label: 'تمرین در خانه', icon: Dumbbell },
  { id: 'باشگاه', label: 'باشگاه', icon: Activity },
  { id: 'فضای باز', label: 'فضای باز', icon: Bike },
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
    <p className="text-[11px] font-bold text-cyan-900/70">{title}</p>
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
                ? 'border-transparent bg-gradient-to-l from-cyan-600 to-blue-600 text-white shadow-lg shadow-cyan-500/25 scale-[1.03]'
                : 'border-cyan-100 bg-white/70 text-cyan-900/80 hover:border-cyan-300 hover:bg-white hover:-translate-y-0.5',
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

interface SportsGoalFiltersProps {
  goal: string;
  setGoal: (v: string) => void;
  place: string;
  setPlace: (v: string) => void;
  resultCount: number;
  onReset: () => void;
  sidebar?: boolean;
}

const SportsGoalFilters: React.FC<SportsGoalFiltersProps> = ({ goal, setGoal, place, setPlace, resultCount, onReset, sidebar }) => (
  <div className={cn('relative overflow-hidden rounded-2xl border border-cyan-100 bg-white/70 backdrop-blur-xl p-4 md:p-5 shadow-[0_18px_40px_-24px_rgba(8,145,178,0.5)] animate-fade-up', sidebar ? 'p-3.5' : 'mb-8')}>
    <div className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-cyan-300/25 blur-3xl" />
    <div className="relative flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-600 to-blue-600 text-white">
          <HeartPulse className="h-4 w-4" />
          <span className="absolute inset-0 rounded-full border border-cyan-400 animate-pulse-ring" />
        </span>
        <div>
          <h3 className="text-sm md:text-base font-extrabold text-cyan-950">فیلتر بر اساس هدف تناسب اندام</h3>
          <p className="text-[11px] text-cyan-900/60">{resultCount} محصول متناسب با برنامه شما</p>
        </div>
      </div>
      <button type="button" onClick={onReset} className="text-[11px] font-semibold text-cyan-700 hover:text-blue-600 transition-colors">
        پاک کردن فیلترها
      </button>
    </div>
    <div className={cn('relative grid grid-cols-1 gap-4', !sidebar && 'lg:grid-cols-2')}>
      <ChipRow title="هدف تمرین" items={fitnessGoals} value={goal} onChange={setGoal} wrap={sidebar} />
      <ChipRow title="محیط تمرین" items={trainingPlaces} value={place} onChange={setPlace} wrap={sidebar} />
    </div>
  </div>
);

export default SportsGoalFilters;
