
import React from 'react';
import { Sparkles, Gift, Star, Truck } from 'lucide-react';

const ToysBanner: React.FC = () => {
  const features = [
    { icon: Gift, text: 'بسته‌بندی هدیه رایگان', color: 'from-pink-500 to-rose-500' },
    { icon: Truck, text: 'ارسال سریع', color: 'from-blue-500 to-cyan-500' },
    { icon: Star, text: 'ضمانت اصالت', color: 'from-amber-500 to-yellow-500' },
    { icon: Sparkles, text: 'تنوع بی‌نظیر', color: 'from-purple-500 to-violet-500' },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 p-8 md:p-12 mb-8">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-gradient-to-br from-pink-400/30 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-gradient-to-tr from-yellow-400/20 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-br from-cyan-400/20 to-transparent rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }} />
        
        {/* Floating toys icons */}
        <div className="absolute top-10 right-10 text-6xl opacity-20 animate-bounce" style={{ animationDelay: '0.2s' }}>🎮</div>
        <div className="absolute bottom-10 left-10 text-5xl opacity-20 animate-bounce" style={{ animationDelay: '0.4s' }}>🧸</div>
        <div className="absolute top-1/3 right-1/4 text-4xl opacity-20 animate-bounce" style={{ animationDelay: '0.6s' }}>🎨</div>
        <div className="absolute bottom-1/4 right-10 text-5xl opacity-20 animate-bounce" style={{ animationDelay: '0.8s' }}>🚗</div>
        <div className="absolute top-10 left-1/4 text-4xl opacity-20 animate-bounce" style={{ animationDelay: '1s' }}>🧩</div>
      </div>
      
      <div className="relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-4">
            <Sparkles className="w-5 h-5 text-yellow-300" />
            <span className="text-white/90 text-sm font-medium">دنیای شگفت‌انگیز اسباب‌بازی</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 drop-shadow-lg">
            <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 bg-clip-text text-transparent">
              اسباب‌بازی
            </span>
          </h1>
          <p className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto">
            بهترین اسباب‌بازی‌های آموزشی و سرگرمی برای همه سنین
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="group bg-white/10 backdrop-blur-sm rounded-2xl p-4 text-center hover:bg-white/20 transition-all duration-300 hover:scale-105 hover:shadow-xl"
            >
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${feature.color} shadow-lg mb-3 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-white/90 text-sm font-medium">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ToysBanner;
