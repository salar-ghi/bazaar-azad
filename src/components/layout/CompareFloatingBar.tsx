
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GitCompare, X, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCompareStore } from '@/store/compareStore';
import { cn } from '@/lib/utils';import { toImageSrc } from '@/lib/base64';


const CompareFloatingBar = () => {
  const navigate = useNavigate();
  const items = useCompareStore((state) => state.items);
  const removeItem = useCompareStore((state) => state.removeItem);
  const clearItems = useCompareStore((state) => state.clearItems);
  
  if (items.length === 0) return null;
  
  const handleCompare = () => {
    const ids = items.map(item => item.id).join(',');
    navigate(`/compare?ids=${ids}`);
  };
  
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border border-gray-200">
        <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
          <div className="p-2 rounded-full bg-gradient-to-r from-primary/10 to-secondary/10">
            <GitCompare className="h-4 w-4 text-primary" />
          </div>
          <span className="text-sm font-bold text-gray-700">
            مقایسه ({items.length}/4)
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          {items.map((item) => (
            <div key={item.id} className="relative group">
              <img
                src={toImageSrc(item.thumbnailUrl || item.image)}
                alt={item.name}
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                className="w-12 h-12 object-cover rounded-lg border-2 border-white shadow-md"
              />
              <button
                onClick={() => removeItem(item.id)}
                className="absolute -top-1 -right-1 p-0.5 rounded-full bg-rose-500 text-white opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          
          {/* Empty slots */}
          {Array.from({ length: 4 - items.length }).map((_, i) => (
            <div 
              key={`empty-${i}`}
              className="w-12 h-12 rounded-lg border-2 border-dashed border-gray-200 bg-gray-50 flex items-center justify-center"
            >
              <span className="text-gray-400 text-xs">+</span>
            </div>
          ))}
        </div>
        
        <div className="flex items-center gap-2 pr-3 border-r border-gray-200">
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-500 hover:text-rose-500"
            onClick={clearItems}
          >
            پاک کردن
          </Button>
          <Button 
            size="sm"
            className="bg-gradient-to-r from-primary to-primary/90 rounded-full px-4 font-bold"
            onClick={handleCompare}
            disabled={items.length < 2}
          >
            مقایسه
            <ArrowLeft className="h-4 w-4 mr-1" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CompareFloatingBar;
