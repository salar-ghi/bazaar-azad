import React, { useState } from 'react';
import SEO from '@/components/seo/SEO';
import { pageSeo } from '@/lib/seo-config';
import bazarAzadLogo from '@/assets/bazarazad-logo.png';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LogIn, AlertCircle } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useBasketStore } from '@/store/basketStore';
import { peekGuestBasketId } from '@/lib/services/basketService';
import { useToast } from '@/hooks/use-toast';

const loginSchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .regex(/^09\d{9}$/, 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.'),
  password: z.string().min(6, 'رمز عبور باید حداقل ۶ کاراکتر باشد.'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginPage: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  const [isLoading, setIsLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const login = useUserStore((state) => state.login);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phoneNumber: '', password: '' },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setLoginError(null);
    const basketState = useBasketStore.getState();
    const guestId = peekGuestBasketId();
    const shouldMergeGuest = Boolean(
      guestId &&
        basketState.items.length > 0 &&
        (!basketState.ownerId || basketState.ownerId === guestId),
    );
    if (shouldMergeGuest) {
      basketState.beginGuestMerge();
    }
    try {
      await login(data.phoneNumber, data.password);
      const loggedInUser = useUserStore.getState().user;
      if (
        shouldMergeGuest &&
        guestId &&
        loggedInUser?.id !== undefined &&
        loggedInUser?.id !== null &&
        String(loggedInUser.id).trim() !== '' &&
        String(loggedInUser.id) !== '0'
      ) {
        await useBasketStore.getState().mergeGuestAndHydrate(guestId, loggedInUser.id);
      } else if (shouldMergeGuest) {
        useBasketStore.getState().cancelGuestMerge();
      }
      toast({ title: 'با موفقیت وارد شدید', description: 'به فروشگاه ما خوش آمدید.' });
      navigate(redirectTo);
    } catch (error) {
      if (shouldMergeGuest) {
        useBasketStore.getState().cancelGuestMerge();
      }
      setLoginError('شماره موبایل یا رمز عبور اشتباه است.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <SEO {...pageSeo.login} noindex />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center">
            <img src={bazarAzadLogo} alt="bazarAzad" className="h-16 w-16 mx-auto mb-2 object-contain drop-shadow-md" />
            <span className="text-2xl font-extrabold bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent">bazarAzad</span>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">ورود به حساب کاربری</CardTitle>
            <CardDescription className="text-center">
              با شماره موبایل خود وارد شوید
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loginError && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{loginError}</AlertDescription>
              </Alert>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>شماره موبایل</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="09120888565"
                          type="tel"
                          inputMode="numeric"
                          dir="ltr"
                          maxLength={11}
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
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>رمز عبور</FormLabel>
                      <FormControl>
                        <Input placeholder="رمز عبور خود را وارد کنید" type="password" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center">در حال ورود...</span>
                  ) : (
                    <>
                      <LogIn className="h-4 w-4 ml-2" />
                      ورود به حساب کاربری
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex flex-col">
            <div className="text-sm text-center text-gray-500 mt-2">
              حساب کاربری ندارید؟{' '}
              <Link to={`/auth/register${redirectTo !== '/' ? `?redirect=${redirectTo}` : ''}`} className="text-primary font-medium hover:underline">
                ثبت‌نام کنید
              </Link>
            </div>
          </CardFooter>
        </Card>

        <div className="text-center mt-6">
          <Link to="/" className="text-sm text-gray-500 hover:text-primary">
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
