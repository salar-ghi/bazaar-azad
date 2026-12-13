
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroupItem } from '@/components/ui/radio-group';
import { MapPin, Pencil, Trash } from 'lucide-react';
import { UserAddress } from '@/store/userStore';

interface AddressCardProps {
  address: UserAddress;
  isSelected: boolean;
  onSelect: (address: UserAddress) => void;
  onEdit: (address: UserAddress) => void;
  onDelete: (addressId: number) => void;
}

const AddressCard: React.FC<AddressCardProps> = ({
  address,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
}) => {
  return (
    <Card
      dir="rtl"
      onClick={() => onSelect(address)}
      className={`border text-right cursor-pointer transition-colors ${
        address.isDefault || isSelected ? 'border-primary bg-primary/[0.02]' : 'hover:border-gray-300'
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3" dir="rtl">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <RadioGroupItem
              value={address.id.toString()}
              id={`address-${address.id}`}
              className="mt-1 shrink-0"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(address);
              }}
            />
            <div className="text-right min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500 shrink-0" />
                <span className="font-medium">{address.fullName}</span>
                {address.isDefault && (
                  <span className="bg-primary/10 text-primary text-xs rounded px-2 py-0.5">
                    پیش‌فرض
                  </span>
                )}
              </div>
              <p dir="rtl" className="text-sm text-gray-600 mt-1 text-right leading-relaxed break-words">
                {address.state}، {address.city}، {address.address}
              </p>
              <p dir="rtl" className="text-sm text-gray-500 mt-1 text-right">
                کد پستی:{' '}
                <span dir="ltr" className="inline-block font-mono">
                  {address.zipCode}
                </span>
              </p>
            </div>
          </div>
          <div
            className="flex gap-1 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              aria-label="ویرایش آدرس"
              onClick={() => onEdit(address)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
              aria-label="حذف آدرس"
              onClick={() => onDelete(address.id)}
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AddressCard;
