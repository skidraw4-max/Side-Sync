import { Skeleton } from "@/components/Skeleton";

export default function ExploreProjectCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-xl border border-[#2E425C] bg-[#1A2B42] px-3.5 py-3">
      <Skeleton className="h-5 w-16" rounded="lg" />
      <Skeleton className="mt-2 h-5 w-4/5" rounded="md" />
      <Skeleton className="mt-2 h-3.5 w-full" rounded="md" />
      <Skeleton className="mt-1.5 h-3.5 w-2/3" rounded="md" />
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Skeleton className="h-5 w-16" rounded="lg" />
        <Skeleton className="h-5 w-14" rounded="lg" />
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <Skeleton className="h-5 w-12" rounded="lg" />
        <Skeleton className="h-5 w-16" rounded="lg" />
        <Skeleton className="h-5 w-14" rounded="lg" />
      </div>
      <Skeleton className="mt-3 h-3.5 w-24" rounded="md" />
      <Skeleton className="mt-3 h-3.5 w-16" rounded="md" />
    </div>
  );
}
