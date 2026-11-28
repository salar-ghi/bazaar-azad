import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

const RouteFallback: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-background" dir="rtl" aria-busy="true">
    <div className="h-14 border-b border-border/70 bg-background/90 px-4 flex items-center gap-3">
      <Skeleton className="h-8 w-28 rounded-lg" />
      <Skeleton className="h-9 flex-1 max-w-2xl rounded-lg" />
      <Skeleton className="h-8 w-8 rounded-full" />
    </div>
    <main className="container mx-auto flex-grow px-4 py-6 space-y-6">
      <Skeleton className="h-[220px] md:h-[340px] w-full rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-border/60 p-3 bg-card">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    </main>
  </div>
);

export default RouteFallback;
