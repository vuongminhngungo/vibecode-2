import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function NewsCardSkeleton() {
  return (
    <Card className="overflow-hidden flex flex-col h-full">
      {/* Image skeleton */}
      <Skeleton className="aspect-video w-full" />

      <CardHeader className="pb-2">
        {/* Badge skeleton */}
        <Skeleton className="h-5 w-20 mb-2" />
        {/* Title skeleton */}
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4 mt-1" />
      </CardHeader>

      <CardContent className="flex-1">
        {/* Description skeleton */}
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full mt-2" />
        <Skeleton className="h-4 w-2/3 mt-2" />
      </CardContent>

      <CardFooter className="pt-2 flex items-center justify-between border-t">
        {/* Date skeleton */}
        <Skeleton className="h-4 w-32" />
        {/* Button skeleton */}
        <Skeleton className="h-8 w-8" />
      </CardFooter>
    </Card>
  );
}

export function NewsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <NewsCardSkeleton key={i} />
      ))}
    </div>
  );
}
