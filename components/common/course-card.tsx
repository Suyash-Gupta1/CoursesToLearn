
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Clock, Star, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface CourseCardProps {
  id: string;
  title: string;
  description: string;
  thumbnail?: string | null;
  duration: number;
  progress?: number;
  points: number;
}

export function CourseCard({
  id,
  title,
  description,
  thumbnail,
  duration,
  progress = 0,
  points,
}: CourseCardProps) {
  const imageUrl =
    thumbnail && !thumbnail.includes("example.com")
      ? thumbnail
      : "https://images.unsplash.com/photo-1517694712202-14dd953aa97?w=500&h=300&fit=crop";

  return (
    <Link href={`/courses/${id}`} className="block h-full">
      <Card
        className={cn(
          "h-full cursor-pointer rounded-none border-2 border-black p-0 transition-all duration-200",
          "hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_#000]"
        )}
      >
        <div className="relative aspect-video w-full overflow-hidden border-b-2 border-black bg-neutral-100">
          <Image
            src={imageUrl}
            alt={title}
            fill
            className="object-cover transition-transform duration-300 group-hover/card:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>

        <CardContent className="flex-1 p-5">
          <div className="mb-3 flex items-start justify-between gap-2">
            <h3 className="line-clamp-1 text-lg font-black tracking-tight">
              {title}
            </h3>
            <ArrowUpRight className="h-5 w-5 shrink-0" />
          </div>

          <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-neutral-600">
            {description}
          </p>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-neutral-600">
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-black" />
              <span>{duration} min</span>
            </div>

            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 text-black" />
              <span>{points} XP</span>
            </div>
          </div>
        </CardContent>

        {progress > 0 && (
          <CardFooter className="border-t-2 border-black bg-neutral-50 p-5">
            <div className="w-full">
              <div className="mb-2 flex justify-between text-xs font-bold">
                <span className="uppercase tracking-wider text-neutral-500">
                  Progress
                </span>
                <span>{progress}%</span>
              </div>

              <Progress
                value={progress}
                className="h-2 rounded-none border border-black bg-white"
              />
            </div>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
