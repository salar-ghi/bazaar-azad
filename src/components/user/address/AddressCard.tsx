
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
    <Card className={`border ${address.isDefault ? 'border-primary' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <RadioGroupItem
              value={address.id.toString()}
              id={`address-${address.id}`}
              onChange={() => onSelect(address)}
            />
            <div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gray-500" />
                <span className="font-medium">{address.fullName}</span>
                {address.isDefault && (
                  <span className="bg-primary/10 text-primary text-xs rounded px-2 py-0.5">
                    پیش‌فرض
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {address.state}، {address.city}، {address.address}
              </p>
              <p className="text-sm text-gray-500 mt-1">
                کد پستی: {address.zipCode}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={() => onEdit(address)}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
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
