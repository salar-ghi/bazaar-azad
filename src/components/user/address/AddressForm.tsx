import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useUserStore, UserAddress } from '@/store/userStore';
import { OpenStreetMapPicker, PinnedAddressData } from '@/components/common/OpenStreetMapPicker';

const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  address: z.string().trim().min(5, 'آدرس باید حداقل ۵ کاراکتر باشد.'),
  city: z.string().trim().min(2, 'شهر باید حداقل ۲ کاراکتر باشد.'),
  state: z.string().trim().min(2, 'استان باید حداقل ۲ کاراکتر باشد.'),
  zipCode: z.string().trim().min(5, 'کد پستی باید حداقل ۵ کاراکتر باشد.'),
  isDefault: z.boolean().default(false),
});

export type AddressFormValues = z.infer<typeof addressSchema>;

interface AddressFormProps {
  onSubmit: (data: AddressFormValues) => Promise<void>;
  initialData?: UserAddress | null;
  isLoading: boolean;
  onCancel: () => void;
}

const AddressForm: React.FC<AddressFormProps> = ({
  onSubmit,
  initialData,
  isLoading,
  onCancel,
}) => {
  const user = useUserStore((state) => state.user);
  const defaultRecipientName = [user?.name, user?.lastName].filter(Boolean).join(' ').trim();

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: initialData?.fullName || defaultRecipientName || '',
      address: initialData?.address || '',
      city: initialData?.city || '',
      state: initialData?.state || '',
      zipCode: initialData?.zipCode || '',
      isDefault: initialData?.isDefault || false,
    },
  });

  useEffect(() => {
    form.reset({
      fullName: initialData?.fullName || defaultRecipientName || '',
      address: initialData?.address || '',
      city: initialData?.city || '',
      state: initialData?.state || '',
      zipCode: initialData?.zipCode || '',
      isDefault: initialData?.isDefault || false,
    });
  }, [defaultRecipientName, form, initialData]);

  return (
    <Form {...form}>
      <form
        dir="rtl"
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-4 text-right"
      >
        <div
          dir="rtl"
          className="bg-primary/5 p-3 rounded-xl border border-primary/20 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <span className="text-xs text-muted-foreground text-right">
            می‌توانید موقعیت خود را روی نقشه انتخاب کنید تا شهر، استان و آدرس دقیق به‌طور خودکار درج شوند:
          </span>
          <div className="w-full sm:w-auto shrink-0">
            <OpenStreetMapPicker
              triggerButtonText="انتخاب از نقشه"
              onAddressSelect={(data: PinnedAddressData) => {
                if (data.addressText) form.setValue('address', data.addressText, { shouldValidate: true });
                if (data.city) form.setValue('city', data.city, { shouldValidate: true });
                if (data.province) form.setValue('state', data.province, { shouldValidate: true });
                if (data.postalCode) form.setValue('zipCode', data.postalCode, { shouldValidate: true });
              }}
            />
          </div>
        </div>

        <FormField
          control={form.control}
          name="fullName"
          render={({ field }) => (
            <FormItem className="text-right">
              <FormLabel>نام و نام خانوادگی گیرنده</FormLabel>
              <FormControl>
                <Input
                  dir="rtl"
                  className="text-right"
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
            <FormItem className="text-right">
              <FormLabel>آدرس کامل</FormLabel>
              <FormControl>
                <Textarea
                  dir="rtl"
                  className="text-right min-h-[84px]"
                  placeholder="خیابان، کوچه، پلاک، واحد..."
                  {...field}
                  disabled={isLoading}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4" dir="rtl">
          <FormField
            control={form.control}
            name="state"
            render={({ field }) => (
              <FormItem className="text-right">
                <FormLabel>استان</FormLabel>
                <FormControl>
                  <Input
                    dir="rtl"
                    className="text-right"
                    placeholder="استان"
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
            name="city"
            render={({ field }) => (
              <FormItem className="text-right">
                <FormLabel>شهر</FormLabel>
                <FormControl>
                  <Input
                    dir="rtl"
                    className="text-right"
                    placeholder="شهر"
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
            <FormItem className="text-right">
              <FormLabel>کد پستی</FormLabel>
              <FormControl>
                <Input
                  dir="rtl"
                  inputMode="numeric"
                  className="text-right"
                  placeholder="کد پستی ۱۰ رقمی را وارد کنید"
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
            <FormItem
              dir="rtl"
              className="flex flex-row items-start gap-3 space-y-0 rounded-md border p-4 text-right"
            >
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled={isLoading}
                  className="mt-0.5"
                />
              </FormControl>
              <div className="space-y-1 leading-none text-right">
                <FormLabel>آدرس پیش‌فرض</FormLabel>
                <p className="text-sm text-gray-500">
                  این آدرس به عنوان آدرس پیش‌فرض برای ارسال سفارش‌ها در نظر گرفته شود.
                </p>
              </div>
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-2" dir="rtl">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isLoading}
          >
            انصراف
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'در حال ثبت...' : initialData ? 'به‌روزرسانی آدرس' : 'ثبت آدرس'}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default AddressForm;
