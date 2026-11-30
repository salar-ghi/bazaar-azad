import React from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CategoryHeroHighlight {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onClick?: () => void;
  active?: boolean;
}

interface CategoryHeroBannerProps {
  breadcrumbLabel: string;
  parentBreadcrumb?: { label: string; to: string };
  eyebrow: string;
  eyebrowIcon?: React.ReactNode;
  title: string;
  accentTitle?: string;
  description: string;
  /** Static background gradient classes, e.g. "from-[#120b2e] via-[#261452] to-[#0f172a]" */
  gradientClass: string;
  /** Accent text gradient classes for accentTitle */
  accentTextClass?: string;
  /** Ambient glow blobs */
  glowPrimaryClass?: string;
  glowSecondaryClass?: string;
  /** Optional static artwork image (shown on desktop & subtle ambient backdrop on mobile) */
  imageUrl?: string;
  imageAlt?: string;
  /** Optional floating badge on desktop visual */
  visualBadge?: string;
  /** Compact highlights (horizontal scroll strip on mobile, crisp 2-4 col grid on desktop) */
  highlights?: CategoryHeroHighlight[];
  /** Optional trust / metric chips */
  pills?: Array<{ icon?: React.ReactNode; label: string }>;
  totalCount?: number;
}

/**
 * Reusable static enterprise category hero banner engineered for both
 * Desktop (editorial two-column visual balance) and Mobile (compact,
 * crisp readability, horizontal highlights with zero vertical bloat).
 */
const CategoryHeroBanner: React.FC<CategoryHeroBannerProps> = ({
  breadcrumbLabel,
  parentBreadcrumb,
  eyebrow,
  eyebrowIcon,
  title,
  accentTitle,
  description,
  gradientClass,
  accentTextClass = "from-cyan-300 via-sky-200 to-indigo-300",
  glowPrimaryClass = "bg-primary/25",
  glowSecondaryClass = "bg-cyan-400/20",
  imageUrl,
  imageAlt,
  visualBadge,
  highlights = [],
  pills = [],
  totalCount,
}) => {
  return (
    <section
      dir="rtl"
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-bl border border-white/10 shadow-[0_24px_60px_-28px_rgba(15,23,42,0.6)]",
        gradientClass,
      )}
    >
      {/* Subtle architectural dot/grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)",
          backgroundSize: "30px 30px",
        }}
      />

      {/* Ambient background image wash on mobile / full overlay blend */}
      {imageUrl && (
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          loading="eager"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-15 lg:opacity-10 mix-blend-luminosity"
        />
      )}

      {/* Controlled ambient glows */}
      <div
        className={cn(
          "pointer-events-none absolute -top-20 right-12 h-60 w-60 rounded-full blur-[90px]",
          glowPrimaryClass,
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full blur-[90px]",
          glowSecondaryClass,
        )}
      />

      <div className="relative px-4 py-5 sm:px-7 sm:py-7 lg:px-10 lg:py-9">
        {/* Breadcrumb */}
        <nav className="mb-3 flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-white/65">
          <Link to="/" className="transition-colors hover:text-white">
            خانه
          </Link>
          {parentBreadcrumb && (
            <>
              <ChevronLeft className="h-3.5 w-3.5 text-white/40" />
              <Link
                to={parentBreadcrumb.to}
                className="transition-colors hover:text-white"
              >
                {parentBreadcrumb.label}
              </Link>
            </>
          )}
          <ChevronLeft className="h-3.5 w-3.5 text-white/40" />
          <span className="font-semibold text-white">{breadcrumbLabel}</span>
        </nav>

        <div
          className={cn(
            "grid grid-cols-1 gap-5 lg:gap-8 items-center",
            imageUrl ? "lg:grid-cols-12" : "lg:grid-cols-1",
          )}
        >
          {/* Copy & Highlights */}
          <div className={cn(imageUrl ? "lg:col-span-7" : "max-w-3xl", "space-y-3 sm:space-y-4")}>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] sm:text-xs font-semibold text-white/95 backdrop-blur-md">
              {eyebrowIcon}
              <span>{eyebrow}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-white leading-[1.2]">
              {title}{" "}
              {accentTitle && (
                <span
                  className={cn(
                    "bg-gradient-to-l bg-clip-text text-transparent",
                    accentTextClass,
                  )}
                >
                  {accentTitle}
                </span>
              )}
            </h1>

            <p className="max-w-xl text-xs sm:text-sm lg:text-[15px] leading-6 sm:leading-7 text-white/80">
              {description}
            </p>

            {/* Trust / Metric Pills */}
            {(pills.length > 0 || (typeof totalCount === "number" && totalCount > 0)) && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {pills.map((pill, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.08] px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10.5px] sm:text-xs font-semibold text-white backdrop-blur-md"
                  >
                    {pill.icon}
                    <span>{pill.label}</span>
                  </span>
                ))}
                {typeof totalCount === "number" && totalCount > 0 && (
                  <span className="inline-flex items-center rounded-xl border border-white/20 bg-white/15 px-3 py-1 sm:py-1.5 text-[10.5px] sm:text-xs font-bold text-white tabular-nums backdrop-blur-md">
                    {totalCount.toLocaleString("fa-IR")} کالا
                  </span>
                )}
              </div>
            )}

            {/* Highlights Grid (Horizontal scroller on mobile, crisp grid on sm+) */}
            {highlights.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pt-1 pb-0.5 scrollbar-hide sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-2.5 sm:overflow-visible">
                {highlights.map((item, idx) => {
                  const Tag = item.onClick ? "button" : "div";
                  return (
                    <Tag
                      key={idx}
                      {...(item.onClick ? { type: "button" as const, onClick: item.onClick } : {})}
                      className={cn(
                        "flex shrink-0 min-w-[144px] sm:min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-right backdrop-blur-md transition-all",
                        item.active
                          ? "border-white/50 bg-white/20 shadow-md"
                          : "border-white/10 bg-white/[0.07]",
                        item.onClick && "cursor-pointer hover:border-white/30 hover:bg-white/15",
                      )}
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                        {item.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[11.5px] sm:text-xs font-bold text-white">
                          {item.title}
                        </div>
                        {item.subtitle && (
                          <div className="truncate text-[10px] text-white/65">
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </Tag>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop Editorial Visual Frame */}
          {imageUrl && (
            <div className="relative hidden lg:flex lg:col-span-5 justify-center">
              <div className="relative w-full max-w-[360px]">
                <div className="absolute -inset-3 rounded-3xl bg-white/10 blur-2xl" />
                <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/5 p-2 shadow-2xl backdrop-blur-sm">
                  <img
                    src={imageUrl}
                    alt={imageAlt || title}
                    loading="eager"
                    className="aspect-[4/3] w-full rounded-2xl object-cover transition-transform duration-500 hover:scale-[1.03]"
                  />
                </div>
                {visualBadge && (
                  <div className="absolute -bottom-3 right-4 rounded-xl border border-white/20 bg-slate-950/85 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-md">
                    {visualBadge}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CategoryHeroBanner;
