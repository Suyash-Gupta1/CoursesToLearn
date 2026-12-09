
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Award, Flame, TrendingUp } from "lucide-react";

interface StatsCardsProps {
  stats: {
    totalCourses?: number;
    completedCourses?: number;
    currentStreak?: number;
    points?: number;
    level?: number;
  };
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      title: "Courses in Progress",
      value: stats?.totalCourses || 0,
      icon: BookOpen,
    },
    {
      title: "Completed",
      value: stats?.completedCourses || 0,
      icon: Award,
    },
    {
      title: "Current Streak",
      value: `${stats?.currentStreak || 0} days`,
      icon: Flame,
    },
    {
      title: "Total XP",
      value: stats?.points?.toLocaleString() || "0",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card
          key={card.title}
          className="transition-all duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-[5px_5px_0px_0px_#000]"
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {card.title}
                </p>
                <p className="mt-3 text-3xl font-black tracking-tight">
                  {card.value}
                </p>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center border-2 border-black bg-neutral-100">
                <card.icon className="h-6 w-6 text-black" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
