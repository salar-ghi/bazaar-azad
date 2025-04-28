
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { useUserStore } from '@/store/userStore';
import { User } from '@/store/userStore';

const profileSchema = z.object({
  name: z.string().min(2, 'نام باید حداقل ۲ کاراکتر باشد.'),
  email: z.string().email('لطفاً ایمیل معتبری وارد کنید.'),
  phone: z.string().optional(),
});

interface UserProfileInfoProps {
  user: User;
}

const UserProfileInfo: React.FC<UserProfileInfoProps> = ({ user }) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const updateUser = useUserStore(state => state.updateUser);
  
  const form = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: user.phone || '',
    },
  });
  
  const onSubmit = async (data: z.infer<typeof profileSchema>) => {
    setIsLoading(true);
    
    try {
      // In a real app, you would call an API to update the user data
      updateUser({
        name: data.name,
        email: data.email,
        phone: data.phone,
      });
      
      toast({
        title: "اطلاعات با موفقیت به‌روزرسانی شد",
        description: "اطلاعات شخصی شما با موفقیت به‌روزرسانی شد.",
      });
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطایی در به‌روزرسانی اطلاعات رخ داد. لطفاً دوباره تلاش کنید.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="text-xl font-bold">{user.name}</h2>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>نام و نام خانوادگی</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="نام و نام خانوادگی خود را وارد کنید" 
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
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>شماره تلفن همراه</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="09123456789" 
                    {...field} 
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'در حال به‌روزرسانی...' : 'ذخیره تغییرات'}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default UserProfileInfo;
