
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useUserStore, UserAddress } from '@/store/userStore';
import { Plus } from 'lucide-react';
import AddressForm, { AddressFormValues } from './address/AddressForm';
import AddressList from './address/AddressList';

interface UserAddressesProps {
  addresses: UserAddress[];
}

const UserAddresses: React.FC<UserAddressesProps> = ({ addresses }) => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(
    () => addresses.find((a) => a.isDefault) ?? addresses[0] ?? null,
  );
  const [selectedAddressForEdit, setSelectedAddressForEdit] = useState<UserAddress | null>(null);

  useEffect(() => {
    if (addresses.length === 0) {
      setSelectedAddress(null);
      return;
    }
    const stillExists = selectedAddress && addresses.find((a) => a.id === selectedAddress.id);
    if (!stillExists) {
      setSelectedAddress(addresses.find((a) => a.isDefault) ?? addresses[0]);
    }
  }, [addresses, selectedAddress]);
  
  const addAddress = useUserStore(state => state.addAddress);
  const updateAddress = useUserStore(state => state.updateAddress);
  const removeAddress = useUserStore(state => state.removeAddress);
  
  const handleAddNewClick = () => {
    setSelectedAddressForEdit(null);
    setIsDialogOpen(true);
  };
  
  const handleEditClick = (address: UserAddress) => {
    setSelectedAddressForEdit(address);
    setIsDialogOpen(true);
  };
  
  const handleRemoveClick = (addressId: number) => {
    removeAddress(addressId);
    toast({
      title: "آدرس حذف شد",
      description: "آدرس مورد نظر با موفقیت حذف شد.",
    });
  };
  
  const onSubmit = async (data: AddressFormValues) => {
    setIsLoading(true);
    
    try {
      if (selectedAddressForEdit) {
        updateAddress(selectedAddressForEdit.id, data);
        toast({
          title: "آدرس به‌روزرسانی شد",
          description: "آدرس مورد نظر با موفقیت به‌روزرسانی شد.",
        });
      } else {
        addAddress({
          fullName: data.fullName,
          address: data.address,
          city: data.city,
          state: data.state,
          zipCode: data.zipCode,
          isDefault: data.isDefault
        });
        toast({
          title: "آدرس اضافه شد",
          description: "آدرس جدید با موفقیت اضافه شد.",
        });
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطایی در ثبت آدرس رخ داد. لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6" dir='rtl'>
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">آدرس‌های من</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNewClick}>
              <Plus className="h-4 w-4 ml-2" />
              افزودن آدرس جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md text-right" dir="rtl">
            <DialogHeader className="text-right">
              <DialogTitle className="text-right">
                {selectedAddressForEdit ? 'ویرایش آدرس' : 'افزودن آدرس جدید'}
              </DialogTitle>
            </DialogHeader>
            
            <AddressForm
              onSubmit={onSubmit}
              initialData={selectedAddressForEdit}
              isLoading={isLoading}
              onCancel={() => setIsDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
      
      <AddressList
        addresses={addresses}
        selectedAddress={selectedAddress}
        onSelectAddress={setSelectedAddress}
        onEditAddress={handleEditClick}
        onDeleteAddress={handleRemoveClick}
      />
    </div>
  );
};

export default UserAddresses;
