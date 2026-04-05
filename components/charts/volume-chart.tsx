"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";

interface VolumeDataPoint {
  date: string;
  volume: number;
  workoutName: string;
}

interface VolumeChartProps {
  data: VolumeDataPoint[];
}

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ value: number; payload: VolumeDataPoint }>;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0f0f1a] border border-white/10 rounded-lg p-3 shadow-xl">
        <p className="text-white/60 text-xs mb-1">
          {payload[0].payload.workoutName}
        </p>
        <p className="text-indigo-400 font-semibold">
          {payload[0].value.toLocaleString()} kg volume
        </p>
      </div>
    );
  }
  return null;
};

export function VolumeChart({ data }: VolumeChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-white/30 text-sm">
        No workout data yet
      </div>
    );
  }

  const formattedData = data.map((d) => ({
    ...d,
    displayDate: format(new Date(d.date), "MMM d"),
  }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart
        data={formattedData}
        margin={{ top: 5, right: 5, bottom: 5, left: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
        <XAxis
          dataKey="displayDate"
          tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "rgba(255,255,255,0.4)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v: number) =>
            v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v)
          }
          width={40}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar
          dataKey="volume"
          fill="url(#volumeGradient)"
          radius={[4, 4, 0, 0]}
        />
        <defs>
          <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" />
            <stop offset="95%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
      </BarChart>
    </ResponsiveContainer>
  );
}
