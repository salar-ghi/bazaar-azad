
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SEO from '@/components/seo/SEO';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUserStore } from '@/store/userStore';
import { useAuthGuard } from '@/hooks/useAuthGuard';

import UserProfileInfo from '@/components/user/UserProfileInfo';
import UserAddresses from '@/components/user/UserAddresses';
import UserOrders from '@/components/user/UserOrders';

const ProfilePage: React.FC = () => {
  const user = useUserStore(state => state.user);
  const isAuthenticated = useUserStore(state => state.isAuthenticated);
  const logout = useUserStore(state => state.logout);
  const hydrateProfile = useUserStore(state => state.hydrateProfile);
  const [activeTab, setActiveTab] = useState('profile');

  useAuthGuard();

  useEffect(() => {
    if (isAuthenticated) {
      void hydrateProfile();
    }
  }, [hydrateProfile, isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to="/auth/login?redirect=/user/profile" />;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <SEO
          title="پروفایل کاربری"
          description="مدیریت حساب کاربری، سفارش‌ها و آدرس‌ها در بازار آزاد."
          path="/user/profile"
          noindex
        />
        <p>در حال بارگذاری...</p>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
  };

  const displayName = [user.name, user.lastName].filter(Boolean).join(' ') || user.username || 'کاربر';
  const getInitials = (name: string) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase();


  return (
    <div className="min-h-screen flex flex-col">
      <SEO
        title="پروفایل کاربری"
        description="مدیریت حساب کاربری، سفارش‌ها و آدرس‌ها در بازار آزاد."
        path="/user/profile"
        noindex
      />
      <Navbar />
      
      <main className="flex-grow py-8 bg-gray-50" dir='rtl'>
        <div className="container mx-auto px-4" dir='rtl'>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1" >
              <Card className="p-6">
                <div className="flex flex-col items-center text-center mb-6">
                  <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={user.avatar} alt={displayName} />
                    <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold">{displayName}</h2>
                  <p className="text-sm text-gray-500" dir="ltr">{user.phoneNumber}</p>
                </div>
                
                <Separator className="my-4" />
                
                <nav className="space-y-2" dir='rtl'>
                  <Button
                    variant={activeTab === 'profile' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveTab('profile')}
                  >
                    پروفایل
                  </Button>
                  <Button
                    variant={activeTab === 'orders' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveTab('orders')}
                  >
                    سفارش‌ها
                  </Button>
                  <Button
                    variant={activeTab === 'addresses' ? 'default' : 'ghost'}
                    className="w-full justify-start"
                    onClick={() => setActiveTab('addresses')}
                  >
                    آدرس‌ها
                  </Button>
                  <Separator className="my-4" />
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={handleLogout}
                  >
                    خروج از حساب کاربری
                  </Button>
                </nav>
              </Card>
            </div>
            
            {/* Main Content */}
            <div className="lg:col-span-3 justify-start" dir='rtl'>
              <Card className="p-6" dir='rtl' >
                <Tabs dir="rtl" value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="mb-6 justify-start" dir='rtl'>
                    <TabsTrigger value="profile">اطلاعات شخصی</TabsTrigger>
                    <TabsTrigger value="orders">سفارش‌ها</TabsTrigger>
                    <TabsTrigger value="addresses">آدرس‌ها</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="profile">
                    <UserProfileInfo user={user} />
                  </TabsContent>
                  
                  <TabsContent value="orders">
                    <UserOrders orders={user.orders} />
                  </TabsContent>
                  
                  <TabsContent value="addresses">
                    <UserAddresses addresses={user.addresses} />
                  </TabsContent>
                </Tabs>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default ProfilePage;
