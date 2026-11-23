import { Link } from 'react-router-dom';
import type { DisplayBanner } from '@/lib/home-banners';

interface Props {
  banner: DisplayBanner;
  eager?: boolean;
}

export default function BannerLink({ banner, eager = false }: Props) {
  const image = (
    <img
      src={banner.imageUrl}
      alt={banner.title}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      className="block h-auto w-full"
    />
  );
  const className = 'block w-full overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
  return banner.link.startsWith('/') ? (
    <Link to={banner.link} className={className}>{image}</Link>
  ) : (
    <a href={banner.link} className={className}>{image}</a>
  );
}