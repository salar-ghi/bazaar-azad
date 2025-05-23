
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, ArrowRight } from 'lucide-react';

interface VegetablesHeaderProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

const VegetablesHeader: React.FC<VegetablesHeaderProps> = ({ searchTerm, setSearchTerm }) => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-gradient-to-r from-green-600 to-emerald-500 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="flex items-center mb-6">
          <Button 
            variant="ghost" 
            className="text-white hover:bg-white/10 mr-2 px-2"
            onClick={() => navigate('/supermarket')}
          >
            <ArrowRight className="h-5 w-5 ml-1" />
            بازگشت به سوپرمارکت
          </Button>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-4">میوه و سبزیجات</h1>
            <p className="text-white/80 max-w-lg">
              میوه‌ها و سبزیجات تازه روزانه، با بهترین کیفیت و قیمت مناسب، ارسال سریع
            </p>
          </div>
          <div className="relative mt-6 md:mt-0">
            <Input
              className="w-full md:w-80 bg-white/90 backdrop-blur-sm border-0 placeholder-gray-500 pl-10"
              placeholder="جستجوی محصول..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VegetablesHeader;
