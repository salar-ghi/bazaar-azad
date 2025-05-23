
import React from 'react';
import { Link } from 'react-router-dom';

const PromotionSection = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2 relative overflow-hidden rounded-xl h-60 md:h-80">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/90 to-indigo-600/90 z-10"></div>
        <img 
          src="https://images.unsplash.com/photo-1506617564039-2f3b650b7010?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
          alt="میوه و سبزیجات تازه" 
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-20 flex flex-col justify-center p-8 text-white text-right">
          <h3 className="text-2xl md:text-3xl font-bold mb-3">میوه و سبزیجات تازه</h3>
          <p className="mb-5 max-w-md">با ضمانت تازگی و کیفیت، میوه و سبزیجات مورد نیاز خود را سفارش دهید و در کمترین زمان تحویل بگیرید.</p>
          <Link 
            to="/category/fruits" 
            className="inline-block bg-white text-purple-600 px-6 py-2 rounded-lg font-medium hover:bg-purple-50 transition-colors w-fit"
          >
            مشاهده محصولات
          </Link>
        </div>
      </div>
      
      <div className="space-y-6">
        <div className="relative overflow-hidden rounded-xl h-36">
          <div className="absolute inset-0 bg-gradient-to-r from-red-600/90 to-orange-600/90 z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1610092170410-20078d13f02e?q=80&w=1587&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
            alt="محصولات پروتئینی" 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-20 flex flex-col justify-center p-6 text-white text-right">
            <h3 className="text-xl font-bold mb-1">محصولات پروتئینی</h3>
            <p className="text-sm mb-2">انواع گوشت، مرغ و ماهی تازه</p>
            <Link 
              to="/category/protein" 
              className="text-sm text-white underline hover:text-white/80"
            >
              مشاهده محصولات
            </Link>
          </div>
        </div>
        
        <div className="relative overflow-hidden rounded-xl h-36">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/90 to-green-600/90 z-10"></div>
          <img 
            src="https://images.unsplash.com/photo-1550583724-b2692b85b150?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" 
            alt="لبنیات" 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-20 flex flex-col justify-center p-6 text-white text-right">
            <h3 className="text-xl font-bold mb-1">محصولات لبنی</h3>
            <p className="text-sm mb-2">شیر، پنیر، ماست و دیگر محصولات لبنی</p>
            <Link 
              to="/category/dairy" 
              className="text-sm text-white underline hover:text-white/80"
            >
              مشاهده محصولات
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PromotionSection;
