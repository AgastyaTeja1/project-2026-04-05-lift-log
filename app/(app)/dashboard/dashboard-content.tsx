import type React from "react";
import Link from "next/link";
import {
  Dumbbell,
  Flame,
  TrendingUp,
  Trophy,
  ChevronRight,
  Calendar,
  Zap,
  Library,
  Ruler,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatWeight, formatDuration, getRelativeDate, calculateVolume } from "@/lib/utils";
import type { DashboardStats } from "@/types";

async function getDashboardData(): Promise<DashboardStats> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/dashboard`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch dashboard data");
  return res.json();
}

interface StatCard {
  key: keyof DashboardStats;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  suffix: string;
  format?: (v: number) => string;
}

const STAT_CARDS: StatCard[] = [
  {
    key: "totalWorkouts",
    label: "Total Workouts",
    icon: Dumbbell,
    gradient: "from-violet-500 to-indigo-500",
    suffix: "",
  },
  {
    key: "currentStreak",
    label: "Day Streak",
    icon: Flame,
    gradient: "from-orange-500 to-amber-500",
    suffix: " days",
  },
  {
    key: "totalVolume",
    label: "Total Volume",
    icon: TrendingUp,
    gradient: "from-emerald-500 to-teal-500",
    suffix: " kg",
    format: (v: number) => v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v),
  },
  {
    key: "totalPRs",
    label: "Personal Records",
    icon: Trophy,
    gradient: "from-amber-500 to-yellow-500",
    suffix: "",
  },
] as const;

export async function DashboardContent() {
  const stats = await getDashboardData();

  return (
    <div className="space-y-6 fade-in">
      {/* Hero greeting */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Ready to train? 💪
          </h2>
          <p className="text-white/40 text-sm mt-1">
            {stats.thisWeekWorkouts} workout{stats.thisWeekWorkouts !== 1 ? "s" : ""} this week
          </p>
        </div>
        <Link href="/workouts">
          <Button className="gap-2" aria-label="Start a new workout">
            <Zap className="w-4 h-4" />
            Start Workout
          </Button>
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((stat) => {
          const Icon = stat.icon;
          const value = stats[stat.key as keyof DashboardStats] as number;
          const displayValue = stat.format ? stat.format(value) : String(value);

          return (
            <Card key={stat.key} glass glow>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}
                  >
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                </div>
                <p className="text-2xl font-bold text-white stat-number">
                  {displayValue}
                  {stat.suffix && (
                    <span className="text-sm font-normal text-white/40 ml-1">
                      {stat.suffix}
                    </span>
                  )}
                </p>
                <p className="text-xs text-white/40 mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent workouts */}
        <Card glass>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Recent Workouts</CardTitle>
              <Link href="/workouts">
                <Button variant="ghost" size="sm" className="text-xs gap-1">
                  View all <ChevronRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {stats.recentWorkouts.length === 0 ? (
              <div className="text-center py-8">
                <Dumbbell className="w-8 h-8 text-white/20 mx-auto mb-2" />
                <p className="text-white/30 text-sm">No workouts yet</p>
                <Link href="/workouts" className="mt-2 inline-block">
                  <Button variant="outline" size="sm" className="mt-2">
                    Log your first workout
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {stats.recentWorkouts.map((workout) => {
                  const volume = calculateVolume(workout.sets ?? []);
                  return (
                    <Link
                      key={workout.id}
                      href={`/workouts/${workout.id}`}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-violet-500/10 flex items-center justify-center flex-shrink-0">
                        <Dumbbell className="w-4 h-4 text-violet-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {workout.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-white/40">
                            {getRelativeDate(new Date(workout.startedAt))}
                          </span>
                          {workout.duration && (
                            <>
                              <span className="text-white/20">·</span>
                              <span className="text-xs text-white/40">
                                {formatDuration(workout.duration)}
                              </span>
                            </>
                          )}
                          {volume > 0 && (
                            <>
                              <span className="text-white/20">·</span>
                              <span className="text-xs text-white/40">
                                {volume >= 1000
                                  ? `${(volume / 1000).toFixed(1)}k`
                                  : volume}
                                kg
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-white/50 transition-colors" />
                    </Link>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent PRs */}
        <Card glass>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Recent PRs 🏆</CardTitle>
              <Link href="/records">
                <Button variant="ghost" size="sm" className="text-xs gap-1">
                  View all <ChevronRight className="w-3 h-3" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {stats.recentPRs.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="w-8 h-8 text-white/20 mx-auto mb-2" />
                <p className="text-white/30 text-sm">No PRs yet — start lifting!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {stats.recentPRs.map((pr) => (
                  <div
                    key={pr.id}
                    className="flex items-center gap-3 p-3 rounded-lg bg-amber-500/5 border border-amber-500/10"
                  >
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center flex-shrink-0">
                      <Trophy className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {pr.exercise?.name ?? "Unknown Exercise"}
                      </p>
                      <p className="text-xs text-white/40">
                        {getRelativeDate(new Date(pr.achievedAt))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-amber-400">
                        {formatWeight(pr.weight)}
                      </p>
                      <p className="text-xs text-white/40">{pr.reps} reps</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick access */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: "/exercises", label: "Browse Exercises", icon: Library, desc: "34 exercises" },
          { href: "/templates", label: "Workout Templates", icon: Calendar, desc: "4 ready-made plans" },
          { href: "/progress", label: "Progress Charts", icon: TrendingUp, desc: "Track your gains" },
          { href: "/measurements", label: "Body Measurements", icon: Ruler, desc: "Track body changes" },
        ].map((item) => (
          <Link key={item.href} href={item.href}>
            <Card
              glass
              className="hover:border-violet-500/30 hover:bg-white/5 transition-all duration-200 cursor-pointer p-4"
            >
              <p className="text-sm font-medium text-white mb-0.5">{item.label}</p>
              <p className="text-xs text-white/40">{item.desc}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

