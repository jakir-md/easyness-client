"use client";

import { LucideIcon, Plus } from "lucide-react";
import { Button } from "../ui/button";

interface ManagementPageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: {
    icon?: LucideIcon;
    label: string;
    onClick: () => void;
  };
  children?: React.ReactNode;
}

export default function ManagementPageHeader({
  title,
  description,
  eyebrow,
  action,
  children,
}: ManagementPageHeaderProps) {
  const Icon = action?.icon || Plus;

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
            {eyebrow}
          </p>
        )}
        <h1 className="font-editorial text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        {description && (
          <p className="mt-1 text-sm text-ink-secondary">{description}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {children}
        {action && (
          <Button onClick={action.onClick}>
            <Icon className="h-4 w-4" />
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}
