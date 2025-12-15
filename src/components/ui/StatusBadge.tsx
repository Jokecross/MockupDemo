import clsx from "clsx";

interface StatusBadgeProps {
  label: string;
  status?: "success" | "warning" | "danger" | "info";
}

const MAP = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-100",
  warning: "bg-amber-50 text-amber-700 border-amber-100",
  danger: "bg-rose-50 text-rose-700 border-rose-100",
  info: "bg-blue-50 text-blue-700 border-blue-100",
};

export const StatusBadge = ({ label, status = "info" }: StatusBadgeProps) => (
  <span
    className={clsx(
      "inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium",
      MAP[status],
    )}
  >
    {label}
  </span>
);

