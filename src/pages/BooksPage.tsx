
import React, { useState, useMemo } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { buildCategorySeo } from '@/lib/product-seo';
import BooksBanner from '@/components/books/BooksBanner';
import BooksCategories from '@/components/books/BooksCategories';
import BooksPromoStrip from '@/components/books/BooksPromoStrip';
import BooksProductGrid from '@/components/books/BooksProductGrid';
import { booksCategories } from '@/data/books-data';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { useCategoryProducts } from '@/hooks/useCategoryProducts';
import { filterProductsBySlug } from '@/lib/services/categoryService';

const BooksPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: apiData, isLoading } = useCategoryProducts('books');
  const sourceProducts = useMemo(() => apiData?.products ?? [], [apiData]);

  const filteredProducts = useMemo(() => {
    let products = sourceProducts;

    if (activeCategory !== 'all') {
      const scoped = filterProductsBySlug(products, activeCategory);
      const selectedName = booksCategories.find((c) => c.id === activeCategory)?.name;
      products = scoped.length > 0
        ? scoped
        : products.filter(
            (product) =>
              product.category.toLowerCase() === activeCategory.toLowerCase() ||
              (selectedName ? product.name.includes(selectedName) : false),
          );
    }

    if (searchTerm) {
      const needle = searchTerm.toLowerCase();
      products = products.filter((product) =>
        product.name.toLowerCase().includes(needle) ||
        (product.description ?? '').toLowerCase().includes(needle),
      );
    }

    return products;
  }, [activeCategory, searchTerm, sourceProducts]);

  const seoData = useMemo(
    () =>
      buildCategorySeo({
        slug: 'books',
        categoryName: 'کتاب و لوازم التحریر',
        products: sourceProducts,
        path: '/category/books',
      }),
    [sourceProducts],
  );

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title={seoData.title}
        description={seoData.description}
        path={seoData.path}
        keywords={seoData.keywords}
        jsonLd={seoData.jsonLd}
      />
      <Navbar />
      
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-6">
          {/* Hero Banner */}
          <BooksBanner />
          
          {/* Promo Strip */}
          <BooksPromoStrip />
          
          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto mb-8">
            <Input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="جستجوی کتاب، نویسنده یا ناشر..."
              className="pl-12 pr-5 py-6 rounded-2xl bg-card border-border shadow-lg text-base"
              dir="rtl"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          </div>
          
          {/* Categories */}
          <BooksCategories
            categories={booksCategories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
          />
          
          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-foreground">
              {activeCategory === 'all' ? 'همه کتاب‌ها' : booksCategories.find(c => c.id === activeCategory)?.name}
            </h2>
            <span className="text-muted-foreground text-sm">
              {filteredProducts.length} کتاب
            </span>
          </div>
          
          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-[360px] rounded-2xl bg-slate-200/70 animate-pulse" />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <BooksProductGrid products={filteredProducts} />
          ) : (
            <div className="rounded-2xl border border-dashed border-amber-200 bg-white/80 p-10 text-center text-sm font-semibold text-muted-foreground">
              در حال حاضر کتابی با این فیلترها موجود نیست یا در انتظار ثبت توسط ادمین است.
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default BooksPage;
