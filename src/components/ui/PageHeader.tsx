import { cn } from "@/lib/cn";

export function PageHeader({
  eyebrow,
  title,
  heTitle,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  heTitle?: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 pb-8 pt-2 sm:flex-row sm:items-end sm:justify-between",
        className
      )}
    >
      <div className="max-w-3xl">
        {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
        <h1 className="font-serif text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          {title}
        </h1>
        {heTitle && (
          <div className="mt-3 font-hebrew text-xl text-gold" dir="rtl">
            {heTitle}
          </div>
        )}
        {description && (
          <p className="mt-4 max-w-2xl text-sm leading-6 text-muted sm:text-base">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
