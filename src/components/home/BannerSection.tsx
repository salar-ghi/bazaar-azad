import type { DisplayBanner } from '@/lib/home-banners';
import BannerLink from './BannerLink';

interface BannerSectionProps {
  items?: DisplayBanner[];
}

export default function BannerSection({ items = [] }: BannerSectionProps) {
  if (!items.length) return null;
  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((banner, index) => (
            <div key={banner.id} className={index === items.length - 1 && items.length % 2 ? 'md:col-span-2' : ''}>
              <BannerLink banner={banner} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
