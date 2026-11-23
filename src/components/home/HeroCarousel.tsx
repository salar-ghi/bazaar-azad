
import React, { useEffect, useState } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CarouselItem {
  id: number;
  imageUrl: string;
  title: string;
  description?: string;
  link: string;
}

interface HeroCarouselProps {
  items?: CarouselItem[];
}

const defaultCarouselItems: CarouselItem[] = [
  {
    id: 1,
    imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "تخفیف ویژه محصولات بهاری",
    description: "تا ۷۰٪ تخفیف محصولات بهار ۱۴۰۴",
    link: "/spring-sale",
  },
  {
    id: 2,
    imageUrl: "https://images.unsplash.com/photo-1581591524133-5a8f254affef?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "محصولات الکترونیکی جدید",
    description: "آخرین فناوری‌ها با بهترین قیمت",
    link: "/electronics",
  },
<<<<<<< HEAD
=======
  {
    id: 3,
    imageUrl: "https://images.unsplash.com/photo-1550989460-0adf9ea622e2?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "مد و پوشاک",
    description: "کالکشن جدید لباس‌های تابستانی",
    link: "/fashion",
  },
  {
    id: 4,
    imageUrl: "https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?q=80&w=1498&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "لوازم آشپزخانه",
    description: "مدرن‌ترین لوازم آشپزخانه برای خانه‌ی شما",
    link: "/kitchen",
  },
  {
    id: 5,
    imageUrl: "https://images.unsplash.com/photo-1645166575396-132ffe6f8945?q=80&w=1430&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "لوازم آرایشی و بهداشتی",
    description: "بهترین برندهای آرایشی و بهداشتی",
    link: "/beauty",
  },
  {
    id: 6,
    imageUrl: "https://images.unsplash.com/photo-1545231027-637d2f6210f8?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "لوازم ورزشی",
    description: "تجهیزات ورزشی حرفه‌ای",
    link: "/sports",
  },
  {
    id: 7,
    imageUrl: "https://images.unsplash.com/photo-1623000850345-956c0e803a5d?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "اسباب‌بازی و سرگرمی",
    description: "برترین اسباب‌بازی‌ها برای تمامی سنین",
    link: "/toys",
  },
  {
    id: 8,
    imageUrl: "https://images.unsplash.com/photo-1601195063590-32ee96518499?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "کتاب و لوازم التحریر",
    description: "بهترین کتاب‌ها و لوازم التحریر",
    link: "/books",
  },
  {
    id: 9,
    imageUrl: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "مواد غذایی",
    description: "محصولات تازه و باکیفیت",
    link: "/grocery",
  },
  {
    id: 10,
    imageUrl: "https://images.unsplash.com/photo-1573855619003-97b4799dcd8b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    title: "لوازم خانگی",
    description: "بهترین لوازم خانگی",
    link: "/home-appliances",
  },
>>>>>>> parent of aff7693 (Changes)
];

const HeroCarousel: React.FC<HeroCarouselProps> = ({ items }) => {
  const carouselItems = items && items.length > 0 ? items : defaultCarouselItems;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % carouselItems.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? carouselItems.length - 1 : prevIndex - 1
    );
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (isAutoPlaying) {
      interval = setInterval(nextSlide, 5000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isAutoPlaying]);

  const handleMouseEnter = () => {
    setIsAutoPlaying(false);
  };

  const handleMouseLeave = () => {
    setIsAutoPlaying(true);
  };

  return (
    <div dir='ltr'
      className="relative w-full h-[240px] md:h-[320px] lg:h-[400px] overflow-hidden rounded-lg shadow-md"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Slides */}
      <div className="relative w-full h-full">
        {carouselItems.map((item, index) => (
          <div
            key={item.id}
            className={`absolute top-0 left-0 w-full h-full transition-opacity duration-500 ease-in-out ${
              index === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center z-0"
              style={{ backgroundImage: `url(${item.imageUrl})` }}
            >
              <div className="absolute inset-0 bg-gradient-to-l from-black/60 to-transparent"></div>
            </div>
            <div className="absolute inset-0 flex flex-col justify-center items-end p-8 md:p-16 z-20">
              <div className="max-w-lg text-right">
                <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">{item.title}</h2>
                {item.description && (
                  <p className="text-sm md:text-base text-white mb-5">{item.description}</p>
                )}
                <Button>
                  مشاهده محصولات
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <Button
        onClick={prevSlide}
        variant="outline"
        size="icon"
        className="absolute top-1/2 right-4 z-20 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full h-8 w-8 md:h-10 md:w-10"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
      <Button
        onClick={nextSlide}
        variant="outline"
        size="icon"
        className="absolute top-1/2 left-4 z-20 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full h-8 w-8 md:h-10 md:w-10"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>

      {/* Indicators */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-20 flex space-x-2">
        {carouselItems.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-colors ${
              index === currentIndex ? 'bg-white' : 'bg-white/50'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default HeroCarousel;
