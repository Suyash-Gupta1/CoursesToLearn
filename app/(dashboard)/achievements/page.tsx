
"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Award, Lock, CheckCircle } from "lucide-react";
import { AchievementBadge } from "@/components/common/achievement-badge";
import { AchievementsSkeleton } from "@/lib/skeleton";

export default function AchievementsPage() {
  const { data: achievements, isLoading } = useQuery({
    queryKey: ["achievements"],
    queryFn: async () => {
      const res = await fetch("/api/achievements");
      if (!res.ok) throw new Error("Failed to fetch achievements");
      return res.json();
    },
  });

  const earnedCount =
    achievements?.filter((a: any) => a.earned).length || 0;

  const totalCount = achievements?.length || 0;

  const progress =
    totalCount > 0 ? (earnedCount / totalCount) * 100 : 0;

  const earnedAchievements =
    achievements?.filter((a: any) => a.earned) || [];

  const lockedAchievements =
    achievements?.filter((a: any) => !a.earned) || [];

  if (isLoading) {
    return <AchievementsSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Achievements
        </h1>
        <p className="mt-1 text-gray-500">
          Track your milestones and accomplishments
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="text-center">
              <Award className="mx-auto mb-2 h-8 w-8 text-black" />
              <p className="text-2xl font-bold">{earnedCount}</p>
              <p className="text-sm text-gray-500">Earned</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="text-center">
              <Lock className="mx-auto mb-2 h-8 w-8 text-black" />
              <p className="text-2xl font-bold">
                {lockedAchievements.length}
              </p>
              <p className="text-sm text-gray-500">Locked</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="text-center">
              <CheckCircle className="mx-auto mb-2 h-8 w-8 text-black" />
              <p className="text-2xl font-bold">{progress.toFixed(0)}%</p>
              <p className="text-sm text-gray-500">Completion</p>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="text-center">
              <Award className="mx-auto mb-2 h-8 w-8 text-black" />
              <span className="mb-2 block text-2xl font-bold text-black">
                {achievements?.reduce(
                  (acc: number, a: any) => acc + (a.earned ? a.points : 0),
                  0
                )}
              </span>
              <p className="text-sm text-gray-500">
                Total XP from achievements
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overall Progress */}
      <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none">
        <CardHeader>
          <CardTitle className="text-black">Overall Progress</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-black">
              {earnedCount}/{totalCount} Achievements
            </span>
            <span className="text-sm text-gray-500">
              {progress.toFixed(0)}%
            </span>
          </div>

          <Progress value={progress} className="h-2" />
        </CardContent>
      </Card>

      {/* Achievement Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="h-auto flex-wrap rounded-xl border border-gray-300 bg-white p-1">
          <TabsTrigger
            value="all"
            className="rounded-lg text-gray-600 data-[state=active]:bg-black data-[state=active]:text-white"
          >
            All Achievements
          </TabsTrigger>

          <TabsTrigger
            value="earned"
            className="rounded-lg text-gray-600 data-[state=active]:bg-black data-[state=active]:text-white"
          >
            Earned ({earnedCount})
          </TabsTrigger>

          <TabsTrigger
            value="locked"
            className="rounded-lg text-gray-600 data-[state=active]:bg-black data-[state=active]:text-white"
          >
            Locked ({lockedAchievements.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all">
          <div className="grid gap-4 md:grid-cols-2">
            {achievements?.map((achievement: any) => (
              <AchievementBadge
                key={achievement.id}
                {...achievement}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="earned">
          <div className="grid gap-4 md:grid-cols-2">
            {earnedAchievements.map((achievement: any) => (
              <AchievementBadge
                key={achievement.id}
                {...achievement}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="locked">
          <div className="grid gap-4 md:grid-cols-2">
            {lockedAchievements.map((achievement: any) => (
              <AchievementBadge
                key={achievement.id}
                {...achievement}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
