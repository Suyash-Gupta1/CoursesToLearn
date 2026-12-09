
"use client";

import { useUser } from "@clerk/nextjs";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Trophy, Flame, Calendar, Award } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useEffect } from "react";

export default function DashboardPage() {
  const { user, isLoaded: isUserLoaded } = useUser();

  const syncUserMutation = useMutation({
    mutationFn: async () => {
      console.log("🔄 Syncing user...");
      const res = await fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to sync user");
      const data = await res.json();
      console.log("✅ User synced:", data);
      return data;
    },
  });

  const {
    data: stats,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["stats", user?.id],
    queryFn: async () => {
      console.log("📊 Fetching user stats...");
      const res = await fetch("/api/user/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    enabled: isUserLoaded && !!user,
  });

  useEffect(() => {
    if (isUserLoaded && user) {
      syncUserMutation.mutate(undefined, {
        onSuccess: () => {
          refetch();
        },
      });
    }
  }, [isUserLoaded, user?.id]);

  if (!isUserLoaded || isLoading) {
    return (
      <div className="space-y-6">
        <div className="rounded-xl border border-black bg-white p-6 text-black">
          <div className="h-8 w-48 rounded bg-gray-200 animate-pulse" />
          <div className="mt-2 h-4 w-32 rounded bg-gray-200 animate-pulse" />
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="rounded-xl border border-gray-300 bg-white">
              <CardContent className="p-6">
                <div className="h-16 rounded bg-gray-200 animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="rounded-xl border border-gray-300 bg-white">
          <CardHeader>
            <div className="h-6 w-32 rounded bg-gray-200 animate-pulse" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-16 rounded bg-gray-200 animate-pulse"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayName =
    stats?.username || user?.username || user?.firstName || "Learner";

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-black bg-white p-6 text-black">
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome back, {displayName}! 👋
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Level {stats?.level || 1} · {stats?.totalXP?.toLocaleString() || 0} XP
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Total XP */}
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total XP</p>
                <p className="text-3xl font-bold">
                  {stats?.totalXP?.toLocaleString() || 0}
                </p>
              </div>
              <div className="rounded-xl bg-gray-100 p-3">
                <Trophy className="h-6 w-6 text-black" />
              </div>
            </div>
            <Badge
              variant="outline"
              className="mt-2 rounded-lg border-gray-300 text-black"
            >
              Level {stats?.level || 1}
            </Badge>
          </CardContent>
        </Card>

        {/* Courses */}
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Courses</p>
                <p className="text-3xl font-bold">
                  {stats?.coursesInProgress || 0}
                </p>
                <p className="text-xs text-gray-500">In Progress</p>
              </div>
              <div className="rounded-xl bg-gray-100 p-3">
                <BookOpen className="h-6 w-6 text-black" />
              </div>
            </div>
            {stats?.completedCourses > 0 && (
              <p className="mt-2 text-xs text-gray-600">
                {stats.completedCourses} completed
              </p>
            )}
          </CardContent>
        </Card>

        {/* Current Streak */}
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Current Streak</p>
                <p className="text-3xl font-bold">
                  {stats?.currentStreak || 0}
                </p>
                <p className="text-xs text-gray-500">days</p>
              </div>
              <div className="rounded-xl bg-gray-100 p-3">
                <Flame className="h-6 w-6 text-black" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Goal */}
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none transition-all hover:border-black">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Today's Goal</p>
                <p className="text-3xl font-bold">
                  {stats?.todayCompleted || 0}/3
                </p>
                <p className="text-xs text-gray-500">lessons</p>
              </div>
              <div className="rounded-xl bg-gray-100 p-3">
                <Calendar className="h-6 w-6 text-black" />
              </div>
            </div>
            <Progress value={stats?.todayProgress || 0} className="mt-2 h-1" />
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-black">
            <Award className="h-5 w-5 text-black" />
            Recent Activity
          </CardTitle>
        </CardHeader>

        <CardContent>
          {stats?.recentActivity?.length > 0 ? (
            <div className="space-y-3">
              {stats.recentActivity.map((activity: any) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3 transition-colors hover:border-gray-400"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-black">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-500">
                      {activity.courseTitle}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">
                    {new Date(activity.completedAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-gray-500">
              <BookOpen className="mx-auto mb-3 h-12 w-12 text-gray-400" />
              <p>No activity yet</p>
              <p className="text-sm">
                Complete a lesson to get started!
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
