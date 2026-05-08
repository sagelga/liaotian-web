interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-zinc-200 dark:bg-zinc-700 rounded ${className}`}
    />
  );
}

export function LessonCardSkeleton() {
  return (
    <div className="flex items-center gap-4 p-4 rounded-2xl border-2 w-full max-w-[280px] bg-white dark:bg-zinc-900">
      <Skeleton className="w-12 h-12 rounded-2xl" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100">
      <Skeleton className="w-10 h-10 rounded-xl mb-3" />
      <Skeleton className="h-7 w-12 mb-1" />
      <Skeleton className="h-3 w-20" />
    </div>
  );
}

export function AudioPlayerSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-3xl shadow-card p-6 border border-zinc-100">
      <div className="flex items-center justify-center gap-4 mb-6">
        <Skeleton className="w-14 h-14 rounded-full" />
      </div>
      <Skeleton className="h-1.5 w-full mb-2 rounded-full" />
      <div className="flex justify-between">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}

export function QuestionSkeleton() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-card p-5 border border-zinc-100">
      <Skeleton className="h-4 w-24 mb-3" />
      <Skeleton className="h-5 w-full mb-4" />
      <div className="space-y-2">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    </div>
  );
}