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
import { UserPlus, AlertCircle } from 'lucide-react';
import { useUserStore } from '@/store/userStore';
import { useToast } from '@/hooks/use-toast';

const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'نام کاربری باید حداقل ۳ کاراکتر باشد.')
      .max(30, 'نام کاربری حداکثر ۳۰ کاراکتر است.'),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^09\d{9}$/, 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود.'),
    password: z.string().min(6, 'رمز عبور باید حداقل ۶ کاراکتر باشد.'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'رمز عبور و تکرار آن باید یکسان باشند.',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/user/profile';

  const [isLoading, setIsLoading] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const signup = useUserStore((state) => state.signup);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', phoneNumber: '', password: '', confirmPassword: '' },
    mode: 'onChange',
  });

  const onInvalid = (errors: Record<string, { message?: string }>) => {
    const firstMsg =
      errors.confirmPassword?.message ||
      errors.password?.message ||
      errors.phoneNumber?.message ||
      errors.username?.message ||
      'لطفاً خطاهای فرم را برطرف کنید.';
    setRegisterError(firstMsg);
  };

  const onSubmit = async (data: RegisterFormValues) => {
    setIsLoading(true);
    setRegisterError(null);
    try {
      await signup(data.username, data.phoneNumber, data.password);
      toast({
        title: 'ثبت‌نام با موفقیت انجام شد',
        description: 'برای تکمیل اطلاعات، به صفحه پروفایل هدایت می‌شوید.',
      });
      navigate(redirectTo);
    } catch (error) {
      setRegisterError('خطایی در ثبت‌نام رخ داده است. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <SEO {...pageSeo.register} noindex />
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center">
            <img src={bazarAzadLogo} alt="bazarAzad" className="h-16 w-16 mx-auto mb-2 object-contain drop-shadow-md" />
            <span className="text-2xl font-extrabold bg-gradient-to-l from-primary to-secondary bg-clip-text text-transparent">bazarAzad</span>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl text-center">ایجاد حساب کاربری</CardTitle>
            <CardDescription className="text-center">
              با نام کاربری و شماره موبایل ثبت‌نام کنید
            </CardDescription>
          </CardHeader>
          <CardContent>
            {registerError && (
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{registerError}</AlertDescription>
              </Alert>
            )}

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit, onInvalid)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>نام کاربری</FormLabel>
                      <FormControl>
                        <Input placeholder="mohammad" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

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

                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>تکرار رمز عبور</FormLabel>
                      <FormControl>
                        <Input placeholder="رمز عبور را مجدداً وارد کنید" type="password" {...field} disabled={isLoading} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center">در حال ثبت‌نام...</span>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 ml-2" />
                      ایجاد حساب کاربری
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </CardContent>
          <CardFooter className="flex flex-col">
            <div className="text-sm text-center text-gray-500 mt-2">
              قبلاً ثبت‌نام کرده‌اید؟{' '}
              <Link to={`/auth/login${redirectTo !== '/' ? `?redirect=${redirectTo}` : ''}`} className="text-primary font-medium hover:underline">
                وارد شوید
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

export default RegisterPage;
