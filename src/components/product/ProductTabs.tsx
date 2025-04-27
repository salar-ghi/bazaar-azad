
import React from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare, Star } from 'lucide-react';

const ProductTabs = () => {
  return (
    <Tabs defaultValue="details" className="my-10">
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="details">مشخصات محصول</TabsTrigger>
        <TabsTrigger value="description">توضیحات</TabsTrigger>
        <TabsTrigger value="comments">دیدگاه‌ها</TabsTrigger>
      </TabsList>
      
      <TabsContent value="details">
        <div className="space-y-6 text-right">
          <h3 className="text-lg font-medium">مشخصات فنی</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">برند:</span>
              <span className="font-medium mr-2">ایسوس</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">مدل:</span>
              <span className="font-medium mr-2">ROG Strix G18</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">پردازنده:</span>
              <span className="font-medium mr-2">Intel Core i9-14900HX</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">حافظه رم:</span>
              <span className="font-medium mr-2">32 گیگابایت DDR5</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">کارت گرافیک:</span>
              <span className="font-medium mr-2">NVIDIA RTX 4070</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">حافظه داخلی:</span>
              <span className="font-medium mr-2">1TB SSD</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">صفحه نمایش:</span>
              <span className="font-medium mr-2">18 اینچ QHD</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <span className="text-gray-600">سیستم عامل:</span>
              <span className="font-medium mr-2">Windows 11</span>
            </div>
          </div>
        </div>
      </TabsContent>
      
      <TabsContent value="description">
        <div className="prose prose-lg max-w-none text-right">
          <p>
            لپ تاپ ایسوس مدل ROG Strix G18 یکی از قدرتمندترین لپ تاپ‌های گیمینگ موجود در بازار است. این لپ تاپ مجهز به پردازنده Intel Core i9-14900HX و کارت گرافیک NVIDIA RTX 4070 می‌باشد که عملکرد فوق‌العاده‌ای را برای اجرای بازی‌های سنگین و نرم‌افزارهای حرفه‌ای فراهم می‌کند.
          </p>
          <p>
            صفحه نمایش 18 اینچی با رزولوشن QHD و نرخ رفرش 240 هرتز، تجربه بصری فوق‌العاده‌ای را برای کاربران به ارمغان می‌آورد. سیستم خنک‌کننده پیشرفته با فناوری Intelligent Cooling، امکان استفاده طولانی‌مدت از این لپ تاپ را بدون افت عملکرد فراهم می‌کند.
          </p>
          <p>
            طراحی منحصر به فرد و نورپردازی RGB قابل تنظیم، ظاهری چشم‌نواز به این لپ تاپ بخشیده است. کیبورد با کلیدهای مکانیکی و تاچ‌پد بزرگ، تجربه کاربری عالی را برای گیمرها و کاربران حرفه‌ای فراهم می‌کند.
          </p>
        </div>
      </TabsContent>
      
      <TabsContent value="comments">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <Button className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              ثبت دیدگاه جدید
            </Button>
            <div className="text-sm text-gray-600">۱۲۳ دیدگاه</div>
          </div>
          
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="border rounded-lg overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-sm">۴.۵</span>
                    </div>
                    <div className="text-sm text-gray-600">۲ روز پیش</div>
                  </div>
                  <div className="flex justify-between items-start mb-3">
                    <div className="text-sm text-gray-500">کاربر {i + 1}</div>
                    <div className="font-medium">خریدار محصول</div>
                  </div>
                  <p className="text-sm text-gray-800">
                    عالی بود! من از خریدم کاملا راضی هستم. سرعت پردازش فوق‌العاده است و برای بازی‌های سنگین بدون هیچ مشکلی کار می‌کند. صفحه نمایش کیفیت بالایی دارد و رنگ‌ها بسیار طبیعی هستند. تنها نکته منفی آن صدای فن در هنگام اجرای بازی‌های سنگین است.
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
};

export default ProductTabs;
