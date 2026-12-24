import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  // Order & payment statuses
  DELIVERED: "bg-success-soft text-success border-success/20",
  PAID: "bg-success-soft text-success border-success/20",
  ACTIVE: "bg-success-soft text-success border-success/20",

  CONFIRMED: "bg-info-soft text-info border-info/20",
  SHIPPED: "bg-primary-soft text-primary border-primary/20",

  PENDING: "bg-warning-soft text-warning border-warning/20",
  INITIATED: "bg-warning-soft text-warning border-warning/20",

  CANCELLED: "bg-destructive-soft text-destructive border-destructive/20",
  FAILED: "bg-destructive-soft text-destructive border-destructive/20",
  BLOCKED: "bg-destructive-soft text-destructive border-destructive/20",
  INACTIVE: "bg-secondary text-muted-foreground border-border",

  // Roles
  ADMIN: "bg-primary text-primary-foreground border-primary",
  SELLER: "bg-accent-soft text-accent-foreground border-accent/40",
  CUSTOMER: "bg-secondary text-ink-secondary border-border",
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const key = status?.toUpperCase() || "PENDING";
  const style =
    STATUS_STYLES[key] || "bg-secondary text-ink-secondary border-border";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase",
        style,
        className,
      )}
    >
      {key}
    </span>
  );
}
