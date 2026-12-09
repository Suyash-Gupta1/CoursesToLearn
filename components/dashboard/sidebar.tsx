
"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Home, BookOpen, Trophy, Award, Code } from "lucide-react";
import { UserButton } from "@clerk/nextjs";

const routes = [
  {
    label: "Dashboard",
    icon: Home,
    href: "/dashboard",
  },
  {
    label: "Courses",
    icon: BookOpen,
    href: "/courses",
  },
  {
    label: "Leaderboard",
    icon: Trophy,
    href: "/leaderboard",
  },
  {
    label: "Achievements",
    icon: Award,
    href: "/achievements",
  },
];

export function DashboardSidebarContent() {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col border-r-2 border-black bg-white text-black">
      <div className="border-b-2 border-black p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-black">
            <Code className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-black tracking-tight">
            BuildSpace<span className="text-neutral-500">.</span>
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-2 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-bold uppercase tracking-widest text-neutral-500">
          Workspace
        </p>

        {routes.map((route) => {
          const isActive =
            pathname === route.href ||
            pathname.startsWith(`${route.href}/`);

          return (
            <Link
              key={route.href}
              href={route.href}
              className={cn(
                "flex items-center gap-3 border-2 px-3 py-3 font-semibold transition-all",
                isActive
                  ? "border-black bg-black text-white shadow-[3px_3px_0px_0px_#999]"
                  : "border-transparent text-neutral-600 hover:border-black hover:bg-neutral-100 hover:text-black"
              )}
            >
              <route.icon className="h-5 w-5 shrink-0" />
              <span>{route.label}</span>
            </Link>
          );
        })}
      </div>

      <div className="border-t-2 border-black p-6">
        <div className="flex items-center gap-3">
          <UserButton />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">Profile</p>
            <p className="truncate text-xs text-neutral-500">Settings</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardSidebar() {
  return (
    <Suspense fallback={<div className="h-full bg-white" />}>
      <DashboardSidebarContent />
    </Suspense>
  );
}
