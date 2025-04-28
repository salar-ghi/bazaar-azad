
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { useUserStore, UserAddress } from '@/store/userStore';
import { Plus, MapPin, Pencil, Trash } from 'lucide-react';

const addressSchema = z.object({
  fullName: z.string().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  address: z.string().min(5, 'آدرس باید حداقل ۵ کاراکتر باشد.'),
  city: z.string().min(2, 'شهر باید حداقل ۲ کاراکتر باشد.'),
  state: z.string().min(2, 'استان باید حداقل ۲ کاراکتر باشد.'),
  zipCode: z.string().min(5, 'کد پستی باید حداقل ۵ کاراکتر باشد.'),
  isDefault: z.boolean().default(false),
});

type AddressFormValues = z.infer<typeof addressSchema>;

interface UserAddressesProps {
  addresses: UserAddress[];
}

const UserAddresses: React.FC<UserAddressesProps> = ({ addresses }) => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<UserAddress | null>(null);
  const [selectedAddressForEdit, setSelectedAddressForEdit] = useState<UserAddress | null>(null);
  
  const addAddress = useUserStore(state => state.addAddress);
  const updateAddress = useUserStore(state => state.updateAddress);
  const removeAddress = useUserStore(state => state.removeAddress);
  
  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      isDefault: false,
    },
  });
  
  const handleAddNewClick = () => {
    form.reset({
      fullName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      isDefault: false,
    });
    setSelectedAddressForEdit(null);
    setIsDialogOpen(true);
  };
  
  const handleEditClick = (address: UserAddress) => {
    form.reset({
      fullName: address.fullName,
      address: address.address,
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      isDefault: address.isDefault,
    });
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
        // Update existing address
        updateAddress(selectedAddressForEdit.id, data);
        toast({
          title: "آدرس به‌روزرسانی شد",
          description: "آدرس مورد نظر با موفقیت به‌روزرسانی شد.",
        });
      } else {
        // Add new address - Fix for the first error: Ensure all fields are included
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">آدرس‌های من</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNewClick}>
              <Plus className="h-4 w-4 ml-2" />
              افزودن آدرس جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {selectedAddressForEdit ? 'ویرایش آدرس' : 'افزودن آدرس جدید'}
              </DialogTitle>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>نام و نام خانوادگی گیرنده</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="نام و نام خانوادگی گیرنده را وارد کنید" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>آدرس</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="آدرس کامل را وارد کنید" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>شهر</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="شهر" 
                            {...field} 
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>استان</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="استان" 
                            {...field} 
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <FormField
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>کد پستی</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="کد پستی را وارد کنید" 
                          {...field} 
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="isDefault"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-x-reverse space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>آدرس پیش‌فرض</FormLabel>
                        <p className="text-sm text-gray-500">
                          این آدرس به عنوان آدرس پیش‌فرض برای ارسال سفارش‌ها در نظر گرفته شود.
                        </p>
                      </div>
                    </FormItem>
                  )}
                />
                
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    disabled={isLoading}
                  >
                    انصراف
                  </Button>
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? 'در حال ثبت...' : selectedAddressForEdit ? 'به‌روزرسانی آدرس' : 'ثبت آدرس'}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      
      {addresses.length > 0 ? (
        <div className="space-y-4">
          <RadioGroup value={selectedAddress?.id.toString() || ''}>
            {addresses.map((address) => (
              <Card
                key={address.id}
                className={`border ${address.isDefault ? 'border-primary' : ''}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <RadioGroupItem
                        value={address.id.toString()}
                        id={`address-${address.id}`}
                        // Fix for the second error: Remove onValueChange prop
                        onChange={() => setSelectedAddress(address)}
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
                        onClick={() => handleEditClick(address)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={() => handleRemoveClick(address.id)}
                      >
                        <Trash className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </RadioGroup>
        </div>
      ) : (
        <div className="text-center py-12 bg-gray-50 rounded-lg">
          <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">هیچ آدرسی ثبت نشده است.</p>
          <p className="text-sm text-gray-400 mt-1">برای افزودن آدرس جدید، روی دکمه «افزودن آدرس جدید» کلیک کنید.</p>
        </div>
      )}
    </div>
  );
};

export default UserAddresses;
