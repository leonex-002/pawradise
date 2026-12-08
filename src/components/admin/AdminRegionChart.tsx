"use client";

import * as React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface RegionAnalyticsRow {
  regionName: string;
  active: number;
  adopted: number;
  pending: number;
}

export function AdminRegionChart({ data }: { data: RegionAnalyticsRow[] }) {
  return (
    <div className="h-[340px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 10, right: 16, left: -12, bottom: 56 }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis
            dataKey="regionName"
            angle={-32}
            textAnchor="end"
            interval={0}
            tick={{ fontSize: 11 }}
            height={70}
          />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend verticalAlign="top" height={32} />
          <Bar dataKey="active" name="Aktiv elan" fill="#245C46" radius={[6, 6, 0, 0]} />
          <Bar dataKey="adopted" name="Sahibləndirildi" fill="#F4A261" radius={[6, 6, 0, 0]} />
          <Bar dataKey="pending" name="Gözləyir" fill="#6B7280" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
