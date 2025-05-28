
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { perfumeBrands, perfumeTypes, perfumeGenders } from '@/data/perfume-data';

interface PerfumeFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  selectedType: string;
  setSelectedType: (type: string) => void;
  selectedGender: string;
  setSelectedGender: (gender: string) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
}

const PerfumeFilters: React.FC<PerfumeFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  selectedBrand,
  setSelectedBrand,
  selectedType,
  setSelectedType,
  selectedGender,
  setSelectedGender,
  sortOption,
  setSortOption
}) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="relative lg:col-span-2">
          <Input
            type="text"
            placeholder="جستجوی عطر..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
        </div>
        
        <Select value={selectedGender} onValueChange={setSelectedGender}>
          <SelectTrigger>
            <SelectValue placeholder="جنسیت" />
          </SelectTrigger>
          <SelectContent>
            {perfumeGenders.map(gender => (
              <SelectItem key={gender} value={gender}>{gender}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedBrand} onValueChange={setSelectedBrand}>
          <SelectTrigger>
            <SelectValue placeholder="برند" />
          </SelectTrigger>
          <SelectContent>
            {perfumeBrands.map(brand => (
              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger>
            <SelectValue placeholder="نوع عطر" />
          </SelectTrigger>
          <SelectContent>
            {perfumeTypes.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortOption} onValueChange={setSortOption}>
          <SelectTrigger>
            <SelectValue placeholder="مرتب‌سازی" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popularity">محبوب‌ترین</SelectItem>
            <SelectItem value="price-asc">قیمت: کم به زیاد</SelectItem>
            <SelectItem value="price-desc">قیمت: زیاد به کم</SelectItem>
            <SelectItem value="rating">بیشترین امتیاز</SelectItem>
            <SelectItem value="newest">جدیدترین</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default PerfumeFilters;
