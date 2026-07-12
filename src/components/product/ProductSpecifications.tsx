
import React from 'react';
import { Product } from '@/types/product';

interface ProductSpecificationsProps {
  product: Product;
}

const DEFAULT_SPECS: Record<string, string> = {
  'برند': 'ایسوس',
  'مدل': 'ROG Strix G18',
  'پردازنده': 'Intel Core i9-14900HX',
  'حافظه رم': '32 گیگابایت DDR5',
  'کارت گرافیک': 'NVIDIA RTX 4070',
  'حافظه داخلی': '1TB SSD',
  'صفحه نمایش': '18 اینچ QHD - نرخ بروز رسانی 240 هرتز',
  'سیستم عامل': 'Windows 11',
};

const ProductSpecifications: React.FC<ProductSpecificationsProps> = ({ product }) => {
  // Prefer API-provided specifications; fall back to `specs` used by the
  // comparison table; only as a last resort use hardcoded demo data.
  const source: Record<string, string> =
    product.specifications && Object.keys(product.specifications).length > 0
      ? product.specifications
      : product.specs
      ? Object.fromEntries(
          Object.entries(product.specs).map(([k, v]) => [k, String(v)]),
        )
      : DEFAULT_SPECS;

  const entries = Object.entries(source);

  return (
    <div dir="rtl" className="space-y-5 text-right">
      <h3 className="text-base font-semibold">مشخصات فنی</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {entries.map(([name, value], index) => (
          <div key={index} className="bg-gray-50 p-3 rounded-lg flex items-start gap-2">
            <span className="text-gray-600 text-sm shrink-0">{name}:</span>
            <span className="font-medium text-sm text-gray-900 break-words">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProductSpecifications;
