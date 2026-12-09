
"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, Medal, Star } from "lucide-react";
import { LeaderboardSkeleton } from "@/lib/skeleton";

interface LeaderboardEntry {
  id: string;
  name: string | null;
  username: string | null;
  avatarUrl: string | null;
  points: number;
  level: number;
  currentStreak: number;
  rank: number;
}

export default function LeaderboardPage() {
  const { user } = useUser();

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const res = await fetch("/api/leaderboard");
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return res.json();
    },
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-black" />;
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-500" />;
    if (rank === 3) return <Medal className="h-5 w-5 text-gray-400" />;
    return <span className="text-sm text-gray-600">{rank}</span>;
  };

  if (isLoading) {
    return <LeaderboardSkeleton />;
  }

  const topThree = leaderboard?.entries?.slice(0, 3) || [];
  const restEntries = leaderboard?.entries?.slice(3) || [];
  const currentUserRank = leaderboard?.userRank;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Leaderboard
        </h1>
        <p className="mt-1 text-gray-500">
          Top learners ranked by total XP
        </p>
      </div>

      {/* Your Rank Card */}
      {currentUserRank && (
        <Card className="rounded-xl border border-black bg-white text-black shadow-none">
          <CardContent className="p-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-xs text-gray-500">Your Rank</p>
                  <p className="text-2xl font-bold text-black">
                    #{currentUserRank}
                  </p>
                </div>

                <div>
                  <p className="font-semibold">
                    {user?.fullName || user?.username || "You"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {leaderboard?.userPoints?.toLocaleString() || 0} XP • Level{" "}
                    {leaderboard?.userLevel || 1}
                  </p>
                </div>
              </div>

              <Badge
                variant="outline"
                className="gap-1 rounded-lg border-gray-300 text-black"
              >
                <Star className="h-3 w-3 text-black" />
                {leaderboard?.userStreak || 0} day streak
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid gap-4 md:grid-cols-3">
          {topThree.map((entry: LeaderboardEntry, index: number) => (
            <Card
              key={entry.id}
              className="rounded-xl border border-gray-300 bg-white text-center text-black shadow-none transition-all hover:border-black"
            >
              <CardContent className="p-6">
                <div className="mb-3 flex justify-center">
                  {getRankIcon(index + 1)}
                </div>

                <Avatar className="mx-auto mb-3 h-16 w-16 border border-gray-300">
                  <AvatarImage src={entry.avatarUrl || undefined} />
                  <AvatarFallback className="bg-gray-100 text-lg font-semibold text-black">
                    {(entry.name || entry.username || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <p className="truncate text-lg font-semibold">
                  {entry.name || entry.username || "Anonymous"}
                </p>

                <p className="mt-2 text-2xl font-bold text-black">
                  {entry.points.toLocaleString()} XP
                </p>

                <p className="text-sm text-gray-500">
                  Level {entry.level}
                </p>

                <div className="mt-2 flex items-center justify-center gap-1 text-xs text-gray-500">
                  <Star className="h-3 w-3" />
                  {entry.currentStreak} day streak
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rest of Leaderboard */}
      {restEntries.length > 0 && (
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none">
          <CardHeader>
            <CardTitle className="text-black">All Rankings</CardTitle>
          </CardHeader>

          <CardContent>
            <div className="space-y-3">
              {restEntries.map((entry: LeaderboardEntry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-3 transition-colors hover:border-black hover:bg-gray-50"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="w-8 shrink-0 text-center font-semibold">
                      {getRankIcon(entry.rank)}
                    </div>

                    <Avatar className="h-10 w-10 shrink-0 border border-gray-200">
                      <AvatarImage src={entry.avatarUrl || undefined} />
                      <AvatarFallback className="bg-gray-100 text-black">
                        {(entry.name || entry.username || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="min-w-0">
                      <p className="truncate font-medium text-black">
                        {entry.name || entry.username || "Anonymous"}
                      </p>
                      <p className="text-xs text-gray-500">
                        Level {entry.level} • {entry.currentStreak} day streak
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-bold text-black">
                      {entry.points.toLocaleString()} XP
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {leaderboard?.entries?.length === 0 && (
        <Card className="rounded-xl border border-gray-300 bg-white text-black shadow-none">
          <CardContent className="py-12 text-center">
            <Trophy className="mx-auto mb-3 h-12 w-12 text-gray-400" />
            <p className="text-gray-600">No leaderboard data yet</p>
            <p className="text-sm text-gray-400">
              Complete lessons to earn XP and appear here!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
