"use client";

import { usePathname } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

const PAGE_TITLES: Record<string, { title: string; description: string }> = {
  "/dashboard": { title: "Dashboard", description: "Your training overview" },
  "/workouts": { title: "Workouts", description: "Track your training sessions" },
  "/exercises": { title: "Exercises", description: "Exercise library" },
  "/templates": { title: "Templates", description: "Workout templates" },
  "/progress": { title: "Progress", description: "Strength progression charts" },
  "/measurements": { title: "Measurements", description: "Body measurements tracker" },
  "/records": { title: "Personal Records", description: "Your all-time best lifts" },
};

export function Header() {
  const pathname = usePathname();
  const basePath = "/" + (pathname.split("/")[1] ?? "");
  const page = PAGE_TITLES[basePath] ?? { title: "LiftLog", description: "" };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center border-b border-white/5 bg-[#0a0a14]/80 backdrop-blur-xl px-6">
      <div className="flex flex-1 items-center gap-4">
        <div>
          <h1 className="text-lg font-semibold text-white">{page.title}</h1>
          <p className="text-xs text-white/40 hidden sm:block">{page.description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon-sm" aria-label="Notifications">
          <Bell className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
