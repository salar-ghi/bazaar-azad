import React, { useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { featuredProducts } from '@/data/mock-data';
import ProductCard from '@/components/product/ProductCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { buildItemListJsonLd, buildListingKeywords } from '@/lib/product-seo';
import { categorySeo } from '@/lib/seo-config';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';

type SortMode = 'newest' | 'popular' | 'price-asc' | 'price-desc';

const CategoryPage = () => {
  const { category = '' } = useParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [inStockOnly, setInStockOnly] = useState(false);

  const { data: apiData, isLoading } = useCategoryProducts(category);

  const products = useMemo(() => {
    const base =
      apiData?.products && apiData.products.length > 0
        ? apiData.products
        : featuredProducts.filter(
            (p) => p.category.toLowerCase() === category.toLowerCase(),
          );

    const query = searchTerm.trim().toLowerCase();
    let list = base.filter((p) => {
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        (p.brand ?? '').toLowerCase().includes(query);
      const matchesStock =
        !inStockOnly ||
        (p.stockQuantity == null ? true : p.stockQuantity > 0);
      return matchesSearch && matchesStock;
    });

    list = [...list].sort((a, b) => {
      switch (sortMode) {
        case 'price-asc':
          return (a.discountPrice || a.price) - (b.discountPrice || b.price);
        case 'price-desc':
          return (b.discountPrice || b.price) - (a.discountPrice || a.price);
        case 'popular':
          return (b.rating || 0) - (a.rating || 0);
        case 'newest':
        default:
          return b.id - a.id;
      }
    });

    return list;
  }, [apiData, category, searchTerm, sortMode, inStockOnly]);

  const categoryNameMap: Record<string, string> = {
    electronics: 'کالای دیجیتال',
    beauty: 'آرایشی و بهداشتی',
    perfume: 'عطر و ادکلن',
    skincare: 'مراقبت پوست',
    mobile: 'موبایل',
    laptop: 'لپ‌تاپ',
    sports: 'ورزشی',
    coffee: 'قهوه و نوشیدنی',
    toys: 'اسباب‌بازی',
    books: 'کتاب و لوازم التحریر',
  };

  const categoryName = categoryNameMap[category.toLowerCase()] || category;

  const getBannerBackground = () => {
    switch (category.toLowerCase()) {
      case 'electronics':
        return 'bg-gradient-to-r from-blue-500/90 to-purple-500/90';
      case 'beauty':
      case 'skincare':
        return 'bg-gradient-to-r from-purple-500/90 to-pink-500/90';
      case 'perfume':
        return 'bg-gradient-to-r from-violet-600/90 to-fuchsia-600/90';
      case 'sports':
        return 'bg-gradient-to-r from-blue-500/90 to-cyan-500/90';
      case 'toys':
        return 'bg-gradient-to-r from-yellow-500/90 to-orange-500/90';
      case 'books':
        return 'bg-gradient-to-r from-gray-700/90 to-gray-900/90';
      default:
        return 'bg-gradient-to-r from-primary/90 to-secondary/90';
    }
  };

  const preset = category ? categorySeo[category.toLowerCase()] : undefined;
  const seoTitle =
    preset?.title ?? `${categoryName} | خرید آنلاین با ضمانت اصالت`;
  const seoDescription =
    preset?.description ??
    `خرید آنلاین ${products.length}+ محصول ${categoryName} با بهترین قیمت، ضمانت اصالت و ارسال سریع از فروشگاه bazarAzad.`;
  const seoKeywords = buildListingKeywords(products, [
    String(categoryName),
    'خرید آنلاین',
    'فروشگاه اینترنتی',
    `خرید ${categoryName}`,
    ...(preset?.keywords ?? []),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title={seoTitle}
        description={seoDescription}
        path={`/category/${category}`}
        keywords={seoKeywords}
        jsonLd={buildItemListJsonLd(String(categoryName), products)}
      />
      <Navbar />

      <main className="flex-grow">
        {/* Category Header Banner — pure CSS gradient (removed dead source.unsplash.com requests) */}
        <div className={`${getBannerBackground()} py-12 md:py-16 px-4 mb-6 text-white`}>
          <div className="container mx-auto">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-3xl md:text-5xl font-bold mb-4">
                {categoryName}
              </h1>
              <p className="text-base md:text-xl opacity-90 mb-6">
                بهترین محصولات {categoryName} با ضمانت اصالت و قیمت مناسب
              </p>
              <div className="relative flex max-w-md mx-auto">
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`جستجو در ${categoryName}...`}
                  className="pl-10 pr-4 py-6 bg-white/95 text-foreground backdrop-blur-sm border-0 rounded-lg shadow-lg"
                />
                <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters Card */}
        <div className="container mx-auto px-4 mb-6">
          <Card className="p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5 text-gray-500" />
                <span className="font-medium">مرتب‌سازی و فیلتر</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={sortMode === 'newest' ? 'default' : 'outline'}
                  size="sm"
                  className="gap-1.5"
                  onClick={() => setSortMode('newest')}
                >
                  <Filter className="h-4 w-4" />
                  جدیدترین
                </Button>
                <Button
                  variant={sortMode === 'popular' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortMode('popular')}
                >
                  محبوب‌ترین
                </Button>
                <Button
                  variant={sortMode === 'price-asc' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortMode('price-asc')}
                >
                  ارزان‌ترین
                </Button>
                <Button
                  variant={sortMode === 'price-desc' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSortMode('price-desc')}
                >
                  گران‌ترین
                </Button>
                <Button
                  variant={inStockOnly ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setInStockOnly((v) => !v)}
                >
                  فقط کالاهای موجود
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Products Grid */}
        <section className="py-6">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl md:text-2xl font-bold">همه محصولات {categoryName}</h2>
              <span className="text-xs md:text-sm text-muted-foreground">{products.length} کالا</span>
            </div>

            {isLoading && products.length === 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="space-y-3 rounded-xl border p-3 bg-white">
                    <Skeleton className="aspect-square w-full rounded-lg" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {products.length > 0 ? (
                  products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))
                ) : (
                  <div className="col-span-full text-center py-16">
                    <h3 className="text-xl font-medium text-gray-600 mb-2">محصولی یافت نشد</h3>
                    <p className="text-gray-500">لطفاً معیارهای جستجو یا فیلتر را تغییر دهید</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CategoryPage;
