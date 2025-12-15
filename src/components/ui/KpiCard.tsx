import clsx from "clsx";
import { ReactNode } from "react";

interface KpiCardProps {
  label: string;
  value: string;
  sublabel?: string;
  trend?: string;
  icon?: ReactNode;
  accent?: "amber" | "blue" | "emerald" | "rose" | "purple";
}

const ACCENTS: Record<
  NonNullable<KpiCardProps["accent"]>,
  { card: string; icon: string; chip: string }
> = {
  amber: {
    card: "border-orange-100 bg-gradient-to-br from-orange-50 to-white",
    icon: "bg-orange-100 text-orange-600",
    chip: "bg-orange-100 text-orange-700",
  },
  blue: {
    card: "border-blue-100 bg-gradient-to-br from-blue-50 to-white",
    icon: "bg-blue-100 text-blue-600",
    chip: "bg-blue-100 text-blue-700",
  },
  emerald: {
    card: "border-emerald-100 bg-gradient-to-br from-emerald-50 to-white",
    icon: "bg-emerald-100 text-emerald-600",
    chip: "bg-emerald-100 text-emerald-700",
  },
  rose: {
    card: "border-rose-100 bg-gradient-to-br from-rose-50 to-white",
    icon: "bg-rose-100 text-rose-600",
    chip: "bg-rose-100 text-rose-700",
  },
  purple: {
    card: "border-violet-100 bg-gradient-to-br from-violet-50 to-white",
    icon: "bg-violet-100 text-violet-600",
    chip: "bg-violet-100 text-violet-700",
  },
};

export const KpiCard = ({
  label,
  value,
  sublabel,
  trend,
  icon,
  accent = "blue",
}: KpiCardProps) => {
  return (
    <div
      className={clsx(
        "rounded-3xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg",
        ACCENTS[accent].card,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        {icon && (
          <div className={clsx("rounded-2xl p-2", ACCENTS[accent].icon)}>
            {icon}
          </div>
        )}
      </div>
      <p className="mt-3 text-2xl font-semibold text-slate-900">{value}</p>
      {sublabel && <p className="text-sm text-slate-500">{sublabel}</p>}
      {trend && (
        <p
          className={clsx(
            "mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold",
            ACCENTS[accent].chip,
          )}
        >
          {trend}
        </p>
      )}
    </div>
  );
};

