"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { format } from "date-fns";
import type { ProgressPoint } from "@/types";

interface ProgressChartProps {
  data: ProgressPoint[];
  metric?: "weight" | "oneRepMax";
}

interface TooltipPayload {
  value: number;
  payload: ProgressPoint;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipPayload[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f0f1a] border border-white/10 rounded-lg p-3 shadow-xl">
        <p className="text-white/60 text-xs mb-1">
          {label ? format(new Date(label), "MMM d, yyyy") : ""}
        </p>
        <p className="text-violet-400 font-semibold">
          {payload[0].value} kg
        </p>
        {payload[0].payload.reps && (
          <p className="text-white/50 text-xs">{payload[0].payload.reps} reps</p>
        )}
      </div>
    );
  }
  return null;
};

export function ProgressChart({ data, metric = "oneRepMax" }: ProgressChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-white/30 text-sm">
        No data yet — log some sets to see progress
      </div>
    );
  }

  const formattedData = data.map((d) => ({
    ...d,
    displayDate: format(new Date(d.date), "MMM d"),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={formattedData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
        <defs>
          <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="displayDate"
          tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${v}kg`}
          width={45}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey={metric}
          stroke="#7c3aed"
          strokeWidth={2}
          fill="url(#progressGradient)"
          dot={{ fill: "#7c3aed", strokeWidth: 0, r: 3 }}
          activeDot={{ fill: "#a78bfa", strokeWidth: 2, stroke: "#fff", r: 5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
