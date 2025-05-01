
import React from 'react';
import { Product } from '@/types/product';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Star, Check, Minus } from 'lucide-react';

interface CompareTableProps {
  products: Product[];
}

const CompareTable: React.FC<CompareTableProps> = ({ products }) => {
  // All unique specifications
  const allSpecs = [
    { id: 'price', name: 'قیمت', type: 'price' },
    { id: 'rating', name: 'امتیاز کاربران', type: 'rating' },
    { id: 'brand', name: 'برند', type: 'text' },
    { id: 'model', name: 'مدل', type: 'text' },
    { id: 'color', name: 'رنگ', type: 'text' },
    { id: 'warranty', name: 'گارانتی', type: 'text' },
    { id: 'memory', name: 'حافظه داخلی', type: 'text' },
    { id: 'ram', name: 'رم', type: 'text' },
    { id: 'camera', name: 'دوربین', type: 'text' },
    { id: 'battery', name: 'باتری', type: 'text' },
    { id: 'display', name: 'صفحه نمایش', type: 'text' },
  ];

  // Helper functions for rendering different spec types
  const renderSpecValue = (product: Product, spec: any) => {
    switch (spec.type) {
      case 'price':
        return (
          <div className="font-bold text-primary">
            {product.price.toLocaleString()} تومان
            {product.discountPrice && (
              <div className="text-xs text-gray-500 line-through">
                {product.discountPrice.toLocaleString()} تومان
              </div>
            )}
          </div>
        );
      case 'rating':
        return (
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        );
      case 'boolean':
        return product[spec.id] ? (
          <Check className="h-5 w-5 text-green-500 mx-auto" />
        ) : (
          <Minus className="h-5 w-5 text-gray-300 mx-auto" />
        );
      default:
        // Mock data for specs that don't exist in our data model
        const mockData = {
          brand: ['اپل', 'سامسونگ', 'شیائومی', 'هواوی'],
          model: ['iPhone 13', 'Galaxy S21', 'Mi 11', 'P40 Pro'],
          color: ['مشکی', 'سفید', 'آبی', 'قرمز'],
          warranty: ['۱۸ ماه', '۲۴ ماه', '۱۲ ماه', '۶ ماه'],
          memory: ['128GB', '256GB', '64GB', '512GB'],
          ram: ['8GB', '6GB', '4GB', '12GB'],
          camera: ['48MP', '64MP', '12MP', '108MP'],
          battery: ['5000mAh', '4500mAh', '4000mAh', '3500mAh'],
          display: ['6.1 اینچ OLED', '6.4 اینچ AMOLED', '6.7 اینچ LCD', '6.2 اینچ OLED'],
        };
        return mockData[spec.id as keyof typeof mockData]?.[product.id % 4] || '-';
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-gray-50">
          <TableHead className="w-48">مشخصات</TableHead>
          {products.map((product) => (
            <TableHead key={product.id}></TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {allSpecs.map((spec) => (
          <TableRow key={spec.id}>
            <TableCell className="font-medium bg-gray-50">{spec.name}</TableCell>
            {products.map((product) => (
              <TableCell key={product.id}>
                {renderSpecValue(product, spec)}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default CompareTable;
