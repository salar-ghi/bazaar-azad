import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useUserStore, User } from '@/store/userStore';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  lastName: z.string().trim().min(2, 'نام خانوادگی باید حداقل ۲ کاراکتر باشد.'),
  email: z.string().trim().email('لطفاً ایمیل معتبری وارد کنید.'),
});

interface UserProfileInfoProps {
  user: User;
}

const UserProfileInfo: React.FC<UserProfileInfoProps> = ({ user }) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const updateUser = useUserStore((state) => state.updateUser);

  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name || '',
      lastName: user.lastName || '',
      email: user.email || '',
    },
  });

  useEffect(() => {
    form.reset({
      name: user.name || '',
      lastName: user.lastName || '',
      email: user.email || '',
    });
  }, [form, user.id, user.name, user.lastName, user.email]);

  const onSubmit = async (data: z.infer<typeof profileSchema>) => {
    setIsLoading(true);
    try {
      updateUser({ name: data.name, lastName: data.lastName, email: data.email });
      toast({
        title: 'اطلاعات با موفقیت به‌روزرسانی شد',
        description: 'اطلاعات شخصی شما با موفقیت ذخیره شد.',
      });
    } catch (error) {
      toast({
        title: 'خطا',
        description: 'خطایی در به‌روزرسانی اطلاعات رخ داد.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const displayName = [user.name, user.lastName].filter(Boolean).join(' ') || user.username || 'کاربر';
  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase();

  return (
    <div className="space-y-6" dir='rtl'>
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user.avatar} alt={displayName} />
          <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-xl font-bold">{displayName}</h2>
          <p className="text-sm text-gray-500" dir="ltr">{user.phoneNumber}</p>
          {user.email && <p className="text-sm text-gray-500">{user.email}</p>}
        </div>
      </div>

      <div className="rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
        نام کاربری: <span className="font-medium text-foreground">{user.username || '—'}</span>
        <br />
        شماره موبایل: <span className="font-medium text-foreground" dir="ltr">{user.phoneNumber}</span>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>نام</FormLabel>
                <FormControl>
                  <Input
                    dir="rtl"
                    className="text-right"
                    placeholder="نام خود را وارد کنید"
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
            name="lastName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>نام خانوادگی</FormLabel>
                <FormControl>
                  <Input
                    dir="rtl"
                    className="text-right"
                    placeholder="نام خانوادگی خود را وارد کنید"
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>ایمیل</FormLabel>
                <FormControl>
                  <Input
                    placeholder="user@example.com"
                    type="email"
                    dir="ltr"
                    className="text-left"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormDescription>برای دریافت فاکتور و اطلاع‌رسانی سفارش‌ها استفاده می‌شود.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default UserProfileInfo;
