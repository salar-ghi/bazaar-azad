import React from 'react';
import { Cpu, Smartphone, Laptop, Watch, Headphones, Zap } from 'lucide-react';

const ElectronicsBanner = () => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 rounded-3xl">
      {/* Animated Grid Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(148, 163, 184, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(148, 163, 184, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>

      {/* Glowing Orbs */}
      <div className="absolute top-20 right-20 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-20 left-20 w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-purple-500/15 rounded-full blur-[60px] animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="relative container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Text Content */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 backdrop-blur-xl rounded-full border border-white/10">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-slate-300 font-medium">تکنولوژی پیشرفته</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-l from-white via-slate-200 to-slate-400 leading-tight">
              دنیای
              <span className="block text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 via-blue-400 to-purple-400">
                الکترونیک
              </span>
            </h1>

            <p className="text-lg text-slate-400 leading-relaxed max-w-md">
              جدیدترین گوشی‌ها، لپ‌تاپ‌ها و گجت‌های هوشمند با گارانتی اصل و بهترین قیمت
            </p>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-6 pt-4">
              <div className="text-center p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5">
                <div className="text-2xl font-bold text-white">۲۵۰۰+</div>
                <div className="text-sm text-slate-400">محصول</div>
              </div>
              <div className="text-center p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5">
                <div className="text-2xl font-bold text-white">۱۸</div>
                <div className="text-sm text-slate-400">برند معتبر</div>
              </div>
              <div className="text-center p-4 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/5">
                <div className="text-2xl font-bold text-white">۳ سال</div>
                <div className="text-sm text-slate-400">گارانتی</div>
              </div>
            </div>
          </div>

          {/* Visual Elements */}
          <div className="relative">
            {/* Device Showcase */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-6">
                <div className="group p-6 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-cyan-500/30 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-cyan-500/10">
                  <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Smartphone className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">موبایل</h3>
                  <p className="text-slate-400 text-sm">آیفون، سامسونگ، شیائومی</p>
                </div>

                <div className="group p-6 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-purple-500/30 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/10">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-pink-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Watch className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">ساعت هوشمند</h3>
                  <p className="text-slate-400 text-sm">اپل واچ، گلکسی واچ</p>
                </div>
              </div>

              <div className="space-y-6 pt-12">
                <div className="group p-6 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-blue-500/30 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/10">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Laptop className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">لپ‌تاپ</h3>
                  <p className="text-slate-400 text-sm">مک‌بوک، ایسوس، دل</p>
                </div>

                <div className="group p-6 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-3xl border border-white/10 hover:border-emerald-500/30 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/10">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Headphones className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">هدفون</h3>
                  <p className="text-slate-400 text-sm">ایرپاد، سونی، بوز</p>
                </div>
              </div>
            </div>

            {/* Floating Badge */}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 px-6 py-3 bg-gradient-to-l from-cyan-500 to-blue-500 rounded-full shadow-xl shadow-cyan-500/30">
              <span className="text-white font-bold text-sm">تا ۳۰٪ تخفیف ویژه</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElectronicsBanner;
