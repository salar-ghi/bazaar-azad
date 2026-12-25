import React from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, Home } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

interface InfoPageLayoutProps {
  title: string;
  subtitle?: string;
  breadcrumbLabel: string;
  badge?: string;
  icon?: React.ReactNode;
  updatedAt?: string;
  children: React.ReactNode;
}

const InfoPageLayout: React.FC<InfoPageLayoutProps> = ({
  title,
  subtitle,
  breadcrumbLabel,
  badge,
  icon,
  updatedAt,
  children,
}) => {
  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 via-white to-slate-50/70"
    >
      <Navbar />

      <main className="flex-grow container mx-auto px-3 sm:px-4 py-5 sm:py-8 max-w-5xl">
        {/* Breadcrumb */}
        <nav
          aria-label="مسیر راهنما"
          className="mb-4 flex items-center gap-1.5 text-xs text-slate-500"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1 hover:text-primary transition-colors"
          >
            <Home className="h-3.5 w-3.5" />
            <span>خانه</span>
          </Link>
          <ChevronLeft className="h-3.5 w-3.5 text-slate-300" />
          <span className="font-medium text-slate-800">{breadcrumbLabel}</span>
        </nav>

        {/* Header */}
        <header className="mb-6 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex items-start gap-4">
            {icon && (
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                {icon}
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-2">
              {badge && (
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                  {badge}
                </span>
              )}
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 leading-6 max-w-3xl">
                  {subtitle}
                </p>
              )}
              {updatedAt && (
                <p className="text-[11px] text-slate-400 pt-1">
                  آخرین به‌روزرسانی: {updatedAt}
                </p>
              )}
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-8 shadow-sm">
          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default InfoPageLayout;
