
import React from 'react';
import { Product } from '@/types/product';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Star, Check, Minus } from 'lucide-react';

interface CompareTableProps {
  products: Product[];
}

const STATIC_SPEC_ROWS = [
  { id: 'price', name: 'قیمت', type: 'price' as const },
  { id: 'rating', name: 'امتیاز کاربران', type: 'rating' as const },
  { id: 'brand', name: 'برند', type: 'text' as const },
];

const CompareTable: React.FC<CompareTableProps> = ({ products }) => {
  const dynamicSpecKeys = Array.from(
    new Set(
      products.flatMap((product) => [
        ...Object.keys(product.specifications ?? {}),
        ...Object.keys(product.specs ?? {}),
        ...Object.keys(product.attributes ?? {}),
      ]),
    ),
  );

  const allSpecs = [
    ...STATIC_SPEC_ROWS,
    ...dynamicSpecKeys.map((key) => ({ id: key, name: key, type: 'text' as const })),
  ];

  // Helper functions for rendering different spec types
  const renderSpecValue = (
    product: Product,
    spec: { id: string; name: string; type: 'price' | 'rating' | 'boolean' | 'text' },
  ) => {
    switch (spec.type) {
      case 'price': {
        const hasDiscount =
          typeof product.discountPrice === 'number' &&
          product.discountPrice > 0 &&
          product.discountPrice < product.price;
        const effectivePrice = hasDiscount ? product.discountPrice! : product.price;
        return (
          <div className="font-bold text-primary">
            {effectivePrice.toLocaleString('fa-IR')} تومان
            {hasDiscount && (
              <div className="text-xs text-gray-500 line-through">
                {product.price.toLocaleString('fa-IR')} تومان
              </div>
            )}
          </div>
        );
      }
      case 'rating':
        return (
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span>{product.rating.toFixed(1)}</span>
          </div>
        );
      case 'boolean':
        return (product as unknown as Record<string, unknown>)[spec.id] ? (
          <Check className="h-5 w-5 text-green-500 mx-auto" />
        ) : (
          <Minus className="h-5 w-5 text-gray-300 mx-auto" />
        );
      default: {
        if (spec.id === 'brand') {
          return product.brand || '-';
        }
        const value =
          product.specifications?.[spec.id] ??
          product.specs?.[spec.id] ??
          product.attributes?.[spec.id];
        return value !== undefined && value !== null && String(value).trim() !== ''
          ? String(value)
          : '-';
      }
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
