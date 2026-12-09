
"use client";

import { useUser, UserButton } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { Flame, Award } from "lucide-react";

export function DashboardHeader() {
  const { user } = useUser();

  const { data: stats } = useQuery({
    queryKey: ["stats", user?.id],
    queryFn: async () => {
      const res = await fetch("/api/user/stats");

      if (!res.ok) {
        throw new Error("Failed to fetch stats");
      }

      return res.json();
    },
    enabled: !!user?.id,
    staleTime: 30000,
  });

  const displayName =
    user?.username ||
    user?.firstName ||
    user?.emailAddresses[0]?.emailAddress?.split("@")[0] ||
    "Learner";

  const currentStreak = stats?.currentStreak ?? 0;
  const totalXP = stats?.totalXP ?? 0;
  const level = stats?.level ?? 1;

  const indicatorClass =
    "flex h-12 min-w-[112px] items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-3";

  return (
    <header className="border-b border-neutral-300 bg-white px-6 py-3 text-black">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">
            Hello, {displayName}! 👋
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Keep learning, keep growing
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className={indicatorClass}>
            <Flame className="h-5 w-5 shrink-0 text-black" />
            <div className="text-left">
              <p className="text-xs font-bold leading-tight">
                {currentStreak}
              </p>
              <p className="text-[10px] text-neutral-500">Streak</p>
            </div>
          </div>

          <div className={indicatorClass}>
            <Award className="h-5 w-5 shrink-0 text-black" />
            <div className="text-left">
              <p className="text-xs font-bold leading-tight">
                {totalXP.toLocaleString()}
              </p>
              <p className="text-[10px] text-neutral-500">Total XP</p>
            </div>
          </div>

          <div className={indicatorClass}>
            <span className="text-sm font-bold">{level}</span>
            <span className="text-xs text-neutral-500">Level</span>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-neutral-300 bg-white">
            <UserButton
              appearance={{
                elements: {
                  userButtonAvatarBox: "h-8 w-8",
                  userButtonTrigger:
                    "rounded-lg hover:ring-2 hover:ring-neutral-300 transition-all",
                },
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
