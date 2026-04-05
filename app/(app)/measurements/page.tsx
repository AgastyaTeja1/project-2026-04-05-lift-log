"use client";

import { useState, useEffect } from "react";
import { Plus, Ruler, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import type { BodyMeasurement } from "@/types";

interface MeasurementField {
  key: keyof BodyMeasurement;
  label: string;
  unit: string;
}

const FIELDS: MeasurementField[] = [
  { key: "weight", label: "Body Weight", unit: "kg" },
  { key: "bodyFat", label: "Body Fat", unit: "%" },
  { key: "chest", label: "Chest", unit: "cm" },
  { key: "waist", label: "Waist", unit: "cm" },
  { key: "hips", label: "Hips", unit: "cm" },
  { key: "leftArm", label: "Left Arm", unit: "cm" },
  { key: "rightArm", label: "Right Arm", unit: "cm" },
  { key: "leftThigh", label: "Left Thigh", unit: "cm" },
  { key: "rightThigh", label: "Right Thigh", unit: "cm" },
];

export default function MeasurementsPage() {
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchMeasurements = async () => {
      try {
        const res = await fetch("/api/measurements");
        const data = await res.json() as BodyMeasurement[];
        setMeasurements(data);
      } finally {
        setLoading(false);
      }
    };
    void fetchMeasurements();
  }, []);

  const handleSave = async () => {
    const hasValues = Object.values(formData).some((v) => v.trim() !== "");
    if (!hasValues) {
      setError("Please enter at least one measurement");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: Record<string, number | string> = {};
      for (const [key, value] of Object.entries(formData)) {
        if (value.trim()) {
          payload[key] = parseFloat(value);
        }
      }

      const res = await fetch("/api/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Failed to save");
      }

      const created = await res.json() as BodyMeasurement;
      setMeasurements((prev) => [created, ...prev]);
      setShowForm(false);
      setFormData({});
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  // Latest vs previous for trend
  const latest = measurements[0];
  const previous = measurements[1];

  const getTrend = (field: keyof BodyMeasurement) => {
    if (!latest || !previous) return null;
    const l = latest[field] as number | null;
    const p = previous[field] as number | null;
    if (l === null || p === null) return null;
    return l - p;
  };

  return (
    <div className="space-y-6 fade-in">
      <div className="flex items-center justify-between">
        <p className="text-white/40 text-sm">
          {measurements.length} measurement{measurements.length !== 1 ? "s" : ""} logged
        </p>
        <Button onClick={() => setShowForm(!showForm)} className="gap-2">
          <Plus className="w-4 h-4" />
          Log Measurements
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <Card glass className="border-violet-500/20">
          <CardHeader>
            <CardTitle className="text-sm">New Measurement Entry</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FIELDS.map((field) => (
                <Input
                  key={field.key as string}
                  label={`${field.label} (${field.unit})`}
                  type="number"
                  value={formData[field.key as string] ?? ""}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      [field.key as string]: e.target.value,
                    }))
                  }
                  placeholder="—"
                  step="0.1"
                  min="0"
                />
              ))}
            </div>
            {error && <p className="text-sm text-red-400 mt-3">{error}</p>}
            <div className="flex gap-2 mt-4">
              <Button onClick={() => void handleSave()} loading={saving}>
                Save Measurements
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowForm(false);
                  setFormData({});
                  setError("");
                }}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Latest snapshot */}
      {latest && (
        <Card glass>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Ruler className="w-4 h-4 text-violet-400" />
              Latest Measurements —{" "}
              {format(new Date(latest.date), "MMM d, yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {FIELDS.map((field) => {
                const value = latest[field.key] as number | null;
                if (value === null) return null;
                const trend = getTrend(field.key);

                return (
                  <div
                    key={field.key as string}
                    className="bg-white/5 rounded-lg p-3"
                  >
                    <p className="text-xs text-white/40 mb-1">{field.label}</p>
                    <div className="flex items-end gap-1">
                      <span className="text-lg font-bold text-white">
                        {value}
                      </span>
                      <span className="text-xs text-white/40 mb-0.5">
                        {field.unit}
                      </span>
                      {trend !== null && trend !== 0 && (
                        <span
                          className={`text-xs ml-1 mb-0.5 flex items-center ${
                            trend > 0 ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {trend > 0 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          )}
                          {Math.abs(trend).toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* History */}
      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : measurements.length === 0 ? (
        <Card glass className="text-center py-14">
          <Ruler className="w-10 h-10 text-white/20 mx-auto mb-3" />
          <p className="text-white/50">No measurements logged yet</p>
          <p className="text-white/30 text-sm mt-1">
            Track your body measurements over time
          </p>
        </Card>
      ) : (
        <div>
          <h3 className="text-sm font-medium text-white/40 mb-3 uppercase tracking-wider">
            History
          </h3>
          <div className="space-y-2">
            {measurements.map((m) => (
              <Card key={m.id} glass>
                <CardContent className="p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-white">
                      {format(new Date(m.date), "EEEE, MMM d yyyy")}
                    </p>
                    {m.weight && (
                      <span className="text-sm font-bold text-violet-400">
                        {m.weight} kg
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {FIELDS.filter((f) => m[f.key] !== null).map((field) => (
                      <span
                        key={field.key as string}
                        className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded"
                      >
                        {field.label}: {m[field.key] as number}{field.unit}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
