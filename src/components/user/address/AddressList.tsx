
import React from 'react';
import { RadioGroup } from '@/components/ui/radio-group';
import { MapPin } from 'lucide-react';
import { UserAddress } from '@/store/userStore';
import AddressCard from './AddressCard';

interface AddressListProps {
  addresses: UserAddress[];
  selectedAddress: UserAddress | null;
  onSelectAddress: (address: UserAddress) => void;
  onEditAddress: (address: UserAddress) => void;
  onDeleteAddress: (addressId: number) => void;
}

const AddressList: React.FC<AddressListProps> = ({
  addresses,
  selectedAddress,
  onSelectAddress,
  onEditAddress,
  onDeleteAddress,
}) => {
  if (addresses.length === 0) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg">
        <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">هیچ آدرسی ثبت نشده است.</p>
        <p className="text-sm text-gray-400 mt-1">
          برای افزودن آدرس جدید، روی دکمه «افزودن آدرس جدید» کلیک کنید.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-right" dir="rtl">
      <RadioGroup
        dir="rtl"
        value={selectedAddress?.id.toString() || ''}
        onValueChange={(val) => {
          const found = addresses.find((a) => a.id.toString() === val);
          if (found) onSelectAddress(found);
        }}
      >
        {addresses.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            isSelected={selectedAddress?.id === address.id}
            onSelect={onSelectAddress}
            onEdit={onEditAddress}
            onDelete={onDeleteAddress}
          />
        ))}
      </RadioGroup>
    </div>
  );
};

export default AddressList;
