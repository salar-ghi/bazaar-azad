
import React from 'react';
import { Product } from '@/types/product';

interface ProductSpecificationsProps {
  product: Product;
}

const ProductSpecifications: React.FC<ProductSpecificationsProps> = ({ product }) => {
  // Sample specifications data (in a real app, this would come from the API)
  const specifications = [
    { name: 'برند', value: 'ایسوس' },
    { name: 'مدل', value: 'ROG Strix G18' },
    { name: 'پردازنده', value: 'Intel Core i9-14900HX' },
    { name: 'حافظه رم', value: '32 گیگابایت DDR5' },
    { name: 'کارت گرافیک', value: 'NVIDIA RTX 4070' },
    { name: 'حافظه داخلی', value: '1TB SSD' },
    { name: 'صفحه نمایش', value: '18 اینچ QHD - نرخ بروز رسانی 240 هرتز' },
    { name: 'رزولوشن', value: '2560 × 1440 پیکسل' },
    { name: 'سیستم عامل', value: 'Windows 11' },
    { name: 'وزن', value: '3.1 کیلوگرم' },
    { name: 'ابعاد', value: '39.9 × 29.4 × 2.26 سانتی‌متر' },
    { name: 'پورت‌ها', value: '2 × USB-C, 2 × USB-A, HDMI, Ethernet, Headphone jack' },
    { name: 'عمر باتری', value: 'تا 5 ساعت' },
    { name: 'فناوری‌های ویژه', value: 'صفحه‌کلید مکانیکی، نورپردازی RGB، سیستم خنک‌کننده پیشرفته' },
  ];

  return (
    <div className="space-y-5 text-right">
      <h3 className="text-base font-medium">مشخصات فنی</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {specifications.map((spec, index) => (
          <div key={index} className="bg-gray-50 p-3 rounded-lg">
            <span className="text-gray-600 text-sm">{spec.name}:</span>
            <span className="font-medium mr-2 text-sm">{spec.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductSpecifications;
