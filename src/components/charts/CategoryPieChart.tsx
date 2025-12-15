"use client";

import { Pie, PieChart, Tooltip, Cell, ResponsiveContainer } from "recharts";

const COLORS = ["#2563eb", "#0ea5e9", "#f97316", "#22c55e", "#a855f7"];

interface CategoryPieChartProps {
  data: { name: string; value: number }[];
}

export const CategoryPieChart = ({ data }: CategoryPieChartProps) => (
  <div className="h-64 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={60}
          outerRadius={90}
          paddingAngle={2}
        >
          {data.map((entry, index) => (
            <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  </div>
);

