import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Sparkles, Heart, Star, ShoppingBag, Flame, Crown,
  Gift, Zap, Truck, Shield, Award, ArrowLeft, Tag,
  TrendingUp, Clock, ChevronLeft,
} from 'lucide-react';
import { toImageSrc } from '@/lib/base64';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { categorySeo } from '@/lib/seo-config';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useBasketStore } from '@/store/basketStore';
import { Product } from '@/types/product';
import { beautyCatalog, beautyBrands, beautySubCategories, isSkincareProduct } from '@/data/beauty-data';

// =================== Reusable Beauty Product Card ===================
const BeautyProductCard: React.FC<{ product: Product; size?: 'sm' | 'md' | 'lg' }> = ({
  product,
  size = 'md',
}) => {
  const addToBasket = useBasketStore((s) => s.addItem);
  const { toast } = useToast();
  const isDiscount = product.discountPrice && product.discountPrice < product.price;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToBasket(product, 1);
    toast({
      title: 'به سبد خرید اضافه شد',
      description: product.name,
    });
  };

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <Card className="relative overflow-hidden border-pink-100/60 bg-gradient-to-b from-white to-rose-50/30 hover:shadow-2xl hover:shadow-pink-200/40 hover:-translate-y-2 transition-all duration-500 rounded-3xl">
        {/* Image */}
        <div className={`relative overflow-hidden bg-gradient-to-br from-pink-50 via-rose-50 to-purple-50 ${size === 'lg' ? 'aspect-[4/5]' : 'aspect-square'}`}>
          <img
            src={toImageSrc(product.image)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-rose-900/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          {/* Badges */}
          <div className="absolute top-3 right-3 flex flex-col gap-2">
            {product.isNew && (
              <Badge className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white border-0 shadow-lg gap-1">
                <Sparkles className="h-3 w-3" /> جدید
              </Badge>
            )}
            {isDiscount && product.discountPercentage && (
              <Badge className="bg-gradient-to-r from-rose-500 to-pink-500 text-white border-0 shadow-lg font-bold">
                {product.discountPercentage}٪ تخفیف
              </Badge>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
            className="absolute top-3 left-3 h-9 w-9 rounded-full bg-white/90 backdrop-blur-md hover:bg-rose-50 flex items-center justify-center shadow-lg transition-all hover:scale-110"
            aria-label="افزودن به علاقه‌مندی"
          >
            <Heart className="h-4 w-4 text-rose-500" />
          </button>

          {/* Quick add */}
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transform translate-y-3 group-hover:translate-y-0 transition-all duration-300">
            <Button
              onClick={handleAdd}
              size="sm"
              className="w-full bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500 hover:from-rose-600 hover:to-fuchsia-600 text-white shadow-xl border-0"
            >
              <ShoppingBag className="ml-2 h-4 w-4" />
              افزودن به سبد
            </Button>
          </div>
        </div>

        {/* Info */}
        <div className="p-4 space-y-2 text-right">
          {product.brand && (
            <p className="text-xs font-bold text-rose-500 tracking-wide">{product.brand}</p>
          )}
          <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 leading-6 group-hover:text-rose-600 transition-colors min-h-[3rem]">
            {product.name}
          </h3>

          <div className="flex items-center gap-1 justify-end">
            <span className="text-xs text-gray-500">({product.reviewCount ?? Math.floor(product.rating * 50)})</span>
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-gray-700">{product.rating}</span>
          </div>

          <div className="flex items-end justify-between pt-2 border-t border-rose-100/70">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <div className="text-left">
              {isDiscount ? (
                <>
                  <p className="text-xs text-gray-400 line-through">{product.price.toLocaleString()}</p>
                  <p className="text-base font-extrabold text-rose-600">
                    {product.discountPrice!.toLocaleString()} <span className="text-xs">تومان</span>
                  </p>
                </>
              ) : (
                <p className="text-base font-extrabold text-gray-800">
                  {product.price.toLocaleString()} <span className="text-xs">تومان</span>
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};

// =================== Hero Banner ===================
const BeautyHeroBanner: React.FC = () => (
  <section className="relative overflow-hidden rounded-3xl mb-8 shadow-2xl shadow-rose-200/50">
    <div className="relative h-[420px] bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-600">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-300/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/4" />
      <img
        src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1600&auto=format&fit=crop"
        alt="مجموعه آرایشی و بهداشتی لوکس"
        className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40"
      />

      <div className="relative h-full flex items-center justify-between px-8 md:px-16">
        <div className="text-white max-w-xl text-right space-y-5 z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/30">
            <Crown className="h-4 w-4 text-amber-200" />
            <span className="text-sm font-bold">جشنواره زیبایی</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
            راز زیبایی شما<br />
            <span className="bg-gradient-to-r from-amber-200 to-yellow-100 bg-clip-text text-transparent">
              با تخفیف تا ۵۰٪
            </span>
          </h1>
          <p className="text-lg text-white/90 leading-relaxed">
            بهترین برندهای جهانی آرایشی و بهداشتی، اصل و گارانتی‌دار، با ارسال سریع
          </p>
          <div className="flex gap-3 flex-wrap">
            <Button size="lg" className="bg-white text-rose-600 hover:bg-rose-50 font-bold shadow-xl">
              <ShoppingBag className="ml-2 h-5 w-5" />
              مشاهده تخفیف‌ها
            </Button>
            <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-md border-white/40 text-white hover:bg-white/20">
              برندهای ویژه
            </Button>
          </div>
        </div>

        {/* Floating product image */}
        <div className="hidden lg:block relative z-10">
          <div className="absolute inset-0 bg-white/30 blur-3xl rounded-full" />
          <img
            src="https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=500&auto=format&fit=crop"
            alt=""
            loading="lazy"
            decoding="async"
            className="relative w-80 h-80 object-cover rounded-full border-8 border-white/40 shadow-2xl animate-float"
          />
        </div>
      </div>
    </div>
  </section>
);

// =================== Sub-Category Grid ===================
const BeautyCategoriesGrid: React.FC = () => (
  <section className="mb-10">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-rose-500" />
        دسته‌بندی محصولات
      </h2>
      <Link to="/" className="text-sm text-rose-500 hover:text-rose-600 flex items-center gap-1 font-semibold">
        مشاهده همه <ArrowLeft className="h-4 w-4" />
      </Link>
    </div>

    <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
      {beautySubCategories.map((cat) => (
        <button
          key={cat.slug}
          className={`group relative bg-gradient-to-br ${cat.color} rounded-2xl p-4 text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-white`}
        >
          <div className="text-4xl mb-2 transform group-hover:scale-125 transition-transform">{cat.icon}</div>
          <p className={`text-xs font-bold ${cat.textColor}`}>{cat.name}</p>
        </button>
      ))}
    </div>
  </section>
);

// =================== Wide Marketing Banner ===================
const BeautyWideBanner: React.FC<{
  title: string;
  subtitle: string;
  cta: string;
  image: string;
  gradient: string;
  icon: React.ReactNode;
}> = ({ title, subtitle, cta, image, gradient, icon }) => (
  <div className={`relative overflow-hidden rounded-3xl h-48 md:h-56 shadow-xl ${gradient}`}>
    <img src={image} alt={title} loading="lazy" className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-30" />
    <div className="absolute -right-10 -top-10 w-48 h-48 bg-white/20 rounded-full blur-3xl" />
    <div className="relative h-full flex items-center justify-between p-6 md:p-10 text-white">
      <div className="space-y-2 text-right">
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
          {icon}
          ویژه
        </div>
        <h3 className="text-2xl md:text-3xl font-extrabold leading-tight">{title}</h3>
        <p className="text-white/90 text-sm md:text-base">{subtitle}</p>
        <Button className="bg-white text-gray-800 hover:bg-gray-100 font-bold mt-2">
          {cta} <ChevronLeft className="mr-1 h-4 w-4" />
        </Button>
      </div>
    </div>
  </div>
);

// =================== Brand Showcase ===================
const BeautyBrandShowcase: React.FC = () => (
  <section className="mb-10">
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <Award className="h-6 w-6 text-rose-500" />
        برندهای محبوب
      </h2>
      <Link to="/" className="text-sm text-rose-500 hover:text-rose-600 flex items-center gap-1 font-semibold">
        همه برندها <ArrowLeft className="h-4 w-4" />
      </Link>
    </div>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {beautyBrands.map((brand) => (
        <Card
          key={brand.name}
          className={`group relative overflow-hidden border-0 cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 rounded-2xl bg-gradient-to-br ${brand.color}`}
        >
          <div className="p-5 text-white text-center">
            <div className="text-5xl mb-3 transform group-hover:scale-125 transition-transform duration-500">
              {brand.logo}
            </div>
            <h3 className="font-extrabold text-lg mb-1">{brand.name}</h3>
            <p className="text-sm text-white/90">{brand.count} محصول</p>
          </div>
          <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors" />
        </Card>
      ))}
    </div>
  </section>
);

// =================== Flash Deal Banner (Tall) ===================
const FlashDealBanner: React.FC = () => (
  <Card className="relative overflow-hidden border-0 rounded-3xl h-full bg-gradient-to-br from-purple-600 via-fuchsia-600 to-pink-600 text-white shadow-2xl">
    <div className="absolute -top-20 -right-20 w-64 h-64 bg-amber-400/30 rounded-full blur-3xl" />
    <img
      src="https://images.unsplash.com/photo-1522335789203-aaa6dca1f8b7?q=80&w=600&auto=format&fit=crop"
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay"
    />
    <div className="relative p-6 h-full flex flex-col justify-between min-h-[400px]">
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 bg-amber-400 text-amber-900 px-3 py-1 rounded-full text-xs font-extrabold">
          <Flame className="h-4 w-4" />
          فروش ویژه
        </div>
        <h3 className="text-3xl font-extrabold leading-tight">
          ۲۴ ساعت<br />فرصت طلایی
        </h3>
        <p className="text-white/90 text-sm">روی منتخبی از عطرها و کرم‌های لوکس تا ۴۰٪ تخفیف</p>
      </div>

      {/* Countdown */}
      <div className="grid grid-cols-3 gap-2 my-4">
        {[
          { v: '08', l: 'ساعت' },
          { v: '24', l: 'دقیقه' },
          { v: '42', l: 'ثانیه' },
        ].map((t) => (
          <div key={t.l} className="bg-white/20 backdrop-blur-md rounded-xl p-2 text-center">
            <div className="text-2xl font-extrabold">{t.v}</div>
            <div className="text-[10px] opacity-90">{t.l}</div>
          </div>
        ))}
      </div>

      <Button className="bg-white text-fuchsia-700 hover:bg-fuchsia-50 font-bold shadow-xl">
        <Zap className="ml-2 h-4 w-4" />
        خرید فوری
      </Button>
    </div>
  </Card>
);

// =================== Main Page ===================
const BeautyPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'discount' | 'new'>('all');
  const [searchParams] = useSearchParams();
  // ?sub=skincare (home page "مراقبت پوست" tile) narrows the listing to skincare items.
  const isSkincare = searchParams.get('sub') === 'skincare';
  const baseProducts = useMemo(
    () => (isSkincare ? beautyCatalog.filter(isSkincareProduct) : beautyCatalog),
    [isSkincare],
  );

  const filtered = useMemo(() => {
    if (activeFilter === 'discount') return baseProducts.filter((p) => p.discountPrice);
    if (activeFilter === 'new') return baseProducts.filter((p) => p.isNew);
    return baseProducts;
  }, [activeFilter, baseProducts]);

  const trending = useMemo(
    () => [...beautyCatalog].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [],
  );
  const luxury = useMemo(
    () => [...beautyCatalog].sort((a, b) => b.price - a.price).slice(0, 4),
    [],
  );

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-rose-50/40 via-white to-pink-50/40">
      <SEO title={categorySeo['beauty'].title} description={categorySeo['beauty'].description} path={categorySeo['beauty'].path} keywords={categorySeo['beauty'].keywords} />
      <Navbar />

      <main className="flex-grow container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm mb-4 text-gray-500">
          <Link to="/" className="hover:text-rose-500">خانه</Link>
          <ChevronLeft className="h-4 w-4 rotate-180" />
          <span className="text-gray-800 font-semibold">{isSkincare ? 'مراقبت پوست' : 'آرایشی و بهداشتی'}</span>
        </nav>

        {/* Hero */}
        <BeautyHeroBanner />

        {/* Trust strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            { icon: Truck, label: 'ارسال رایگان', sub: 'سفارش بالای ۵۰۰ هزار تومان', g: 'from-rose-500 to-pink-500' },
            { icon: Shield, label: 'تضمین اصالت', sub: '۱۰۰٪ کالای اصل', g: 'from-purple-500 to-fuchsia-500' },
            { icon: Gift, label: 'هدیه با هر خرید', sub: 'نمونه رایگان عطر', g: 'from-amber-500 to-orange-500' },
            { icon: Award, label: 'مشاوره زیبایی', sub: 'رایگان توسط متخصصین', g: 'from-emerald-500 to-teal-500' },
          ].map((it) => (
            <Card key={it.label} className="p-4 border-rose-100 bg-white/80 backdrop-blur rounded-2xl flex items-center gap-3 hover:shadow-lg transition-shadow">
              <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${it.g} flex items-center justify-center text-white shadow-lg`}>
                <it.icon className="h-6 w-6" />
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-800 text-sm">{it.label}</p>
                <p className="text-xs text-gray-500">{it.sub}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Categories */}
        <BeautyCategoriesGrid />

        {/* Two-column wide banners */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          <BeautyWideBanner
            title="عطرهای فرانسوی"
            subtitle="کالکشن انحصاری شانل و دیور"
            cta="مشاهده عطرها"
            image="https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=800&auto=format&fit=crop"
            gradient="bg-gradient-to-br from-purple-600 to-fuchsia-700"
            icon={<Tag className="h-3 w-3" />}
          />
          <BeautyWideBanner
            title="مراقبت پوست کره‌ای"
            subtitle="K-Beauty با تخفیف ویژه تا ۳۰٪"
            cta="خرید ست کامل"
            image="https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=800&auto=format&fit=crop"
            gradient="bg-gradient-to-br from-rose-500 to-pink-600"
            icon={<Sparkles className="h-3 w-3" />}
          />
        </section>

        {/* Brand showcase */}
        <BeautyBrandShowcase />

        {/* Trending + Flash Deal split */}
        <section className="grid grid-cols-1 lg:grid-cols-4 gap-5 mb-10">
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-rose-500" />
                پرفروش‌ترین‌ها
              </h2>
              <span className="text-xs text-gray-500 flex items-center gap-1">
                <Clock className="h-4 w-4" /> به‌روزرسانی روزانه
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {trending.map((p) => <BeautyProductCard key={p.id} product={p} />)}
            </div>
          </div>
          <div className="lg:col-span-1">
            <FlashDealBanner />
          </div>
        </section>

        {/* Filter chips + product grid */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-rose-500" />
              {isSkincare ? 'مراقبت پوست' : 'همه محصولات زیبایی'}
              <span className="text-sm font-normal text-gray-500">({filtered.length})</span>
            </h2>
            <div className="flex gap-2 bg-rose-50 p-1 rounded-full border border-rose-100">
              {[
                { id: 'all', label: 'همه' },
                { id: 'discount', label: 'تخفیف‌دار' },
                { id: 'new', label: 'جدید' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id as typeof activeFilter)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                    activeFilter === f.id
                      ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md'
                      : 'text-gray-600 hover:text-rose-500'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.slice(0, 4).map((p) => <BeautyProductCard key={p.id} product={p} />)}
          </div>

          {/* Mid-grid full-width banner */}
          {filtered.length > 4 && (
            <div className="my-6">
              <Card className="relative overflow-hidden border-0 rounded-3xl h-40 md:h-52 bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 text-white shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1571781926291-c477ebfd024b?q=80&w=1200&auto=format&fit=crop"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-40"
                />
                <div className="relative h-full flex items-center justify-between px-6 md:px-12">
                  <div className="text-right space-y-2">
                    <Badge className="bg-white/20 backdrop-blur-md text-white border-white/30">
                      <Gift className="h-3 w-3 ml-1" /> پیشنهاد ویژه
                    </Badge>
                    <h3 className="text-2xl md:text-4xl font-extrabold">باشگاه مشتریان زیبایی</h3>
                    <p className="text-white/90 text-sm md:text-base">با عضویت رایگان، در هر خرید امتیاز جمع کنید</p>
                  </div>
                  <Button size="lg" className="bg-white text-orange-600 hover:bg-orange-50 font-bold shadow-xl hidden md:inline-flex">
                    عضویت رایگان <ArrowLeft className="mr-2 h-5 w-5" />
                  </Button>
                </div>
              </Card>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.slice(4).map((p) => <BeautyProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* Luxury collection */}
        <section className="mb-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <Crown className="h-6 w-6 text-amber-500" />
              کالکشن لوکس
            </h2>
            <Link to="/" className="text-sm text-rose-500 hover:text-rose-600 flex items-center gap-1 font-semibold">
              مشاهده همه <ArrowLeft className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {luxury.map((p) => <BeautyProductCard key={p.id} product={p} size="lg" />)}
          </div>
        </section>

        {/* Newsletter */}
        <section className="mb-10">
          <Card className="relative overflow-hidden border-0 rounded-3xl bg-gradient-to-br from-rose-500 via-pink-500 to-fuchsia-600 text-white shadow-2xl">
            <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-amber-300/30 rounded-full blur-3xl" />
            <div className="relative grid grid-cols-1 md:grid-cols-2 gap-6 p-8 md:p-12 items-center">
              <div className="text-right space-y-3">
                <Badge className="bg-white/20 backdrop-blur-md border-white/30 text-white">
                  <Sparkles className="h-3 w-3 ml-1" /> اشتراک خبرنامه
                </Badge>
                <h3 className="text-3xl md:text-4xl font-extrabold">
                  اولین نفری باشید که تخفیف‌ها را می‌بیند
                </h3>
                <p className="text-white/90">با عضویت در خبرنامه، یک کد تخفیف ۲۰٪ هدیه بگیرید</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="ایمیل خود را وارد کنید"
                  className="flex-1 px-5 py-3 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 placeholder:text-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50 text-right"
                />
                <Button className="bg-white text-rose-600 hover:bg-rose-50 font-bold shadow-xl">
                  عضویت <ArrowLeft className="mr-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default BeautyPage;
