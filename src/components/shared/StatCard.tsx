import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "success" | "warning";
  className?: string;
}

const TONE_MAP = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-accent-soft text-accent-hover",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
};

export default function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = "primary",
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "surface-card rounded-2xl p-4 transition-all duration-200 hover:shadow-md sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2.5 sm:gap-4">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs">
            {label}
          </p>
          <p className="font-editorial mt-1.5 truncate text-xl font-semibold tracking-tight text-foreground sm:mt-2 sm:text-2xl lg:text-3xl">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 truncate text-[11px] text-ink-secondary sm:mt-1.5 sm:text-xs">
              {sublabel}
            </p>
          )}
        </div>
        <div
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11",
            TONE_MAP[tone],
          )}
        >
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
      </div>
    </div>
  );
}
