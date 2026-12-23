"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Tooltip,
  CartesianGrid,
  XAxis,
  Cell,
} from "recharts";

const CustomTooltip = ({ active, payload, label, color }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-lg text-[11px]"
        style={{
          background: "#0d0f14",
          border: `1px solid ${color}45`,
          color: "#fff",
        }}
      >
        <p style={{ color: "#6b7280" }} className="mb-0.5">
          {label}
        </p>
        <p className="font-bold" style={{ color }}>
          {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export default function MetricBarChart({ data, color }) {
  const [hovered, setHovered] = useState(null);
  const chartData = data.map((v, i) => ({ name: `W${i + 1}`, value: v }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={chartData}
        barCategoryGap={14}
        onMouseLeave={() => setHovered(null)}
      >
        <CartesianGrid
          stroke="rgba(255,255,255,0.04)"
          strokeDasharray="1 5"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "#374151", fontSize: 9, letterSpacing: "0.08em" }}
        />
        <Tooltip cursor={false} content={<CustomTooltip color={color} />} />
        <Bar
          dataKey="value"
          radius={[3, 3, 0, 0]}
          maxBarSize={22}
          onMouseEnter={(_, i) => setHovered(i)}
        >
          {chartData.map((_, i) => (
            <Cell
              key={i}
              fill={hovered === i ? color : `${color}50`}
              style={{ transition: "fill 0.12s ease" }}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
