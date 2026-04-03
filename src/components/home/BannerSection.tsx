
import React from 'react';
import { Link } from 'react-router-dom';

interface BannerProps {
  title: string;
  description: string;
  image: string;
  link: string;
  position?: 'left' | 'right';
  backgroundColor?: string;
}

const Banner: React.FC<BannerProps> = ({ 
  title, 
  description, 
  image, 
  link, 
  position = 'right',
  backgroundColor = 'bg-gradient-to-r from-blue-500/90 to-purple-500/90'
}) => {
  return (
    <div className={`relative overflow-hidden rounded-lg shadow-md ${backgroundColor} h-[200px] md:h-[250px]`}>
      <div className="absolute inset-0">
        <div className={`absolute inset-0 z-10 flex items-center ${position === 'right' ? 'justify-start' : 'justify-end'}`}>
          <div className={`p-6 md:p-10 max-w-md ${position === 'right' ? 'text-right' : 'text-left'}`}>
            <h3 className="text-xl md:text-2xl font-bold text-white mb-2">{title}</h3>
            <p className="text-sm md:text-base text-white/90 mb-4">{description}</p>
            <Link to={link} className="inline-block bg-white text-primary px-4 py-2 rounded-lg font-medium hover:bg-primary hover:text-white transition-colors">
              مشاهده
            </Link>
          </div>
        </div>
        <img 
          src={image} 
          alt={title} 
          className={`absolute top-0 ${position === 'left' ? 'right-0' : 'left-0'} h-full w-1/2 object-cover object-center`} 
        />
      </div>
    </div>
  );
};

const BannerSection: React.FC = () => {
  return (
    <section className="py-8">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Banner 
            title="تخفیف ویژه محصولات الکترونیکی" 
            description="تا ۵۰٪ تخفیف روی محصولات برتر" 
            image="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
            link="/promotions/electronics"
            backgroundColor="bg-gradient-to-r from-blue-600/90 to-indigo-600/90"
          />
          <Banner 
            title="کالکشن جدید پوشاک" 
            description="جدیدترین مدل‌های لباس و اکسسوری" 
            image="https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
            link="/promotions/fashion"
            position="left"
            backgroundColor="bg-gradient-to-r from-rose-500/90 to-pink-500/90"
          />
        </div>
        
        <div className="mt-6">
          <Banner 
            title="سوپرمارکت آنلاین" 
            description="تحویل سریع، کالاهای تازه و با کیفیت" 
            image="https://images.unsplash.com/photo-1579113800032-c38bd7635818?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
            link="/promotions/grocery"
            backgroundColor="bg-gradient-to-r from-green-600/90 to-emerald-600/90"
          />
        </div>
      </div>
    </section>
  );
};

export default BannerSection;
