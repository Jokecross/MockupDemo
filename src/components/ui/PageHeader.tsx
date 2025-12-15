interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
}

export const PageHeader = ({
  title,
  description,
  actions,
  icon,
  eyebrow,
}: PageHeaderProps) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-widest text-blue-500">
          {eyebrow}
        </p>
      )}
      <div className="mt-1 flex items-center gap-3">
        {icon && <div className="rounded-2xl bg-blue-50 p-3 text-blue-600">{icon}</div>}
      <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
      </div>
      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
    </div>
    {actions && <div className="flex items-center gap-3">{actions}</div>}
  </div>
);

