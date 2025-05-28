
import React from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { coffeeTypes, coffeeBrands, coffeeEquipment } from '@/data/coffee-data';

interface CoffeeFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedType: string;
  setSelectedType: (type: string) => void;
  selectedBrand: string;
  setSelectedBrand: (brand: string) => void;
  selectedEquipment: string;
  setSelectedEquipment: (equipment: string) => void;
  sortOption: string;
  setSortOption: (option: string) => void;
}

const CoffeeFilters: React.FC<CoffeeFiltersProps> = ({
  searchTerm,
  setSearchTerm,
  selectedType,
  setSelectedType,
  selectedBrand,
  setSelectedBrand,
  selectedEquipment,
  setSelectedEquipment,
  sortOption,
  setSortOption
}) => {
  return (
    <div className="bg-white p-6 rounded-lg shadow-sm mb-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div className="relative lg:col-span-2">
          <Input
            type="text"
            placeholder="جستجوی قهوه و تجهیزات..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
        </div>
        
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger>
            <SelectValue placeholder="نوع قهوه" />
          </SelectTrigger>
          <SelectContent>
            {coffeeTypes.map(type => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedBrand} onValueChange={setSelectedBrand}>
          <SelectTrigger>
            <SelectValue placeholder="برند" />
          </SelectTrigger>
          <SelectContent>
            {coffeeBrands.map(brand => (
              <SelectItem key={brand} value={brand}>{brand}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedEquipment} onValueChange={setSelectedEquipment}>
          <SelectTrigger>
            <SelectValue placeholder="تجهیزات" />
          </SelectTrigger>
          <SelectContent>
            {coffeeEquipment.map(equipment => (
              <SelectItem key={equipment} value={equipment}>{equipment}</SelectItem>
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

export default CoffeeFilters;
