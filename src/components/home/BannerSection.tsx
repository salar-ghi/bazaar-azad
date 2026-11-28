import React from 'react';
import { Link } from 'react-router-dom';
import { safeBannerLink } from '@/lib/home-banners';

interface BannerProps {
  title: string;
  description?: string;
  image: string;
  link: string;
  position?: 'left' | 'right';
  backgroundColor?: string;
}

const BannerLink: React.FC<{ href: string; ariaLabel: string; className?: string; children: React.ReactNode }> = ({
  href,
  ariaLabel,
  className,
  children,
}) => {
  const safeHref = safeBannerLink(href) ?? '/';
  if (/^https?:\/\//i.test(safeHref)) {
    return (
      <a href={safeHref} rel="noopener noreferrer" aria-label={ariaLabel} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link to={safeHref} aria-label={ariaLabel} className={className}>
      {children}
    </Link>
  );
};

const Banner: React.FC<BannerProps> = ({
  title,
  description,
  image,
  link,
  position = 'right',
  backgroundColor = 'bg-gradient-to-r from-blue-500/90 to-purple-500/90',
}) => {
  // Image-only clickable artwork when no caption description is provided (store-panel contract).
  if (!description) {
    return (
      <BannerLink
        href={link}
        ariaLabel={title}
        className="block relative overflow-hidden rounded-lg shadow-md bg-muted/30 hover:shadow-lg transition-shadow"
      >
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className="w-full h-auto max-h-[260px] object-contain md:object-cover"
        />
      </BannerLink>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-lg shadow-md ${backgroundColor} h-[200px] md:h-[250px]`}>
      <div className="absolute inset-0">
        <div className={`absolute inset-0 z-10 flex items-center ${position === 'right' ? 'justify-start' : 'justify-end'}`}>
          <div className={`p-6 md:p-10 max-w-md ${position === 'right' ? 'text-right' : 'text-left'}`}>
            <h3 className="text-xl md:text-2xl font-bold text-white mb-2">{title}</h3>
            <p className="text-sm md:text-base text-white/90 mb-4">{description}</p>
            <BannerLink
              href={link}
              ariaLabel={title}
              className="inline-block bg-white text-primary px-4 py-2 rounded-lg font-medium hover:bg-primary hover:text-white transition-colors"
            >
              مشاهده
            </BannerLink>
          </div>
        </div>
        <img
          src={image}
          alt={title}
          loading="lazy"
          decoding="async"
          className={`absolute top-0 ${position === 'left' ? 'right-0' : 'left-0'} h-full w-1/2 object-cover object-center`}
        />
      </div>
    </div>
  );
};

export interface ApiBannerItem {
  id: string | number;
  title: string;
  description?: string;
  imageUrl?: string;
  link: string;
  position?: 'left' | 'right';
  backgroundColor?: string;
}

interface BannerSectionProps {
  items?: ApiBannerItem[];
}

const defaultBanners: ApiBannerItem[] = [
  {
    id: 'electronics',
    title: 'تخفیف ویژه محصولات دیجیتال',
    description: 'تا ۵۰٪ تخفیف روی موبایل و لپ‌تاپ‌های برتر',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=800&auto=format&fit=crop',
    link: '/category/electronics',
    backgroundColor: 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90',
  },
  {
    id: 'perfume',
    title: 'کالکشن عطر و مراقبت پوست',
    description: 'برندهای اصل عطر و محصولات تخصصی مراقبت پوست',
    imageUrl: 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=800&auto=format&fit=crop',
    link: '/category/perfume',
    position: 'left',
    backgroundColor: 'bg-gradient-to-r from-rose-500/90 to-pink-500/90',
  },
];

const BannerSection: React.FC<BannerSectionProps> = ({ items }) => {
  const data = items && items.length > 0 ? items : defaultBanners;
  const [first, second, third] = [data[0], data[1], data[2]];

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {first && (
            <Banner
              title={first.title}
              description={first.description}
              image={first.imageUrl ?? ''}
              link={first.link}
              backgroundColor={first.backgroundColor ?? 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90'}
            />
          )}
          {second && (
            <Banner
              title={second.title}
              description={second.description}
              image={second.imageUrl ?? ''}
              link={second.link}
              position={second.position ?? 'left'}
              backgroundColor={second.backgroundColor ?? 'bg-gradient-to-r from-rose-500/90 to-pink-500/90'}
            />
          )}
        </div>

        {third && (
          <div className="mt-6">
            <Banner
              title={third.title}
              description={third.description}
              image={third.imageUrl ?? ''}
              link={third.link}
              backgroundColor={third.backgroundColor ?? 'bg-gradient-to-r from-green-600/90 to-emerald-600/90'}
            />
          </div>
        )}
      </div>
    </section>
  );
};

export default BannerSection;
