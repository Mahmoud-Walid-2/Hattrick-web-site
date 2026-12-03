import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen bg-surface p-6 max-w-7xl mx-auto space-y-10">
      <Skeleton className="h-14 w-full" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <Skeleton className="h-7 w-36 rounded-full" />
          <Skeleton className="h-14 w-4/5" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-12 w-48" />
        </div>
        <div className="lg:col-span-5">
          <Skeleton className="aspect-[4/4.2] w-full rounded-2xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-80 w-full rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
