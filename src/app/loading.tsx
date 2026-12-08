import { AnimalCardSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <Skeleton className="h-8 w-48 rounded-full" />
        <Skeleton className="h-12 w-full max-w-xl rounded-2xl" />
        <Skeleton className="h-6 w-full max-w-lg rounded-xl" />
      </div>
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimalCardSkeleton />
        <AnimalCardSkeleton />
        <AnimalCardSkeleton />
      </div>
    </div>
  );
}
