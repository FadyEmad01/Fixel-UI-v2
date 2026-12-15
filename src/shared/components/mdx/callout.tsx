import {
  AlertTriangle,
  Info,
  Lightbulb,
  type LucideIcon,
  OctagonAlert,
} from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export type CalloutType = "info" | "tip" | "warning" | "danger";

type CalloutStyle = {
  accent: string;
  icon: LucideIcon;
  iconColor: string;
};

const calloutStyles: Record<CalloutType, CalloutStyle> = {
  info: {
    accent: "bg-sky-600/50",
    icon: Info,
    iconColor: "text-sky-600 dark:text-sky-400",
  },

  tip: {
    accent: "bg-emerald-600/50",
    icon: Lightbulb,
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },

  warning: {
    accent: "bg-amber-600/50",
    icon: AlertTriangle,
    iconColor: "text-amber-600 dark:text-amber-400",
  },

  danger: {
    accent: "bg-red-600/50",
    icon: OctagonAlert,
    iconColor: "text-red-600 dark:text-red-400",
  },
};

type CalloutProps = {
  type?: CalloutType;
  title?: string;
  children?: ReactNode;
  className?: string;
};

/** Fumadocs-inspired callout for MDX documentation. */
export function Callout({
  type = "tip",
  title,
  children,
  className,
}: CalloutProps) {
  const styles = calloutStyles[type] ?? calloutStyles.tip;
  const Icon = styles.icon;

  return (
    <div
      role="note"
      data-slot="callout"
      data-callout-type={type}
      className={cn(
        "my-4 flex min-w-0 gap-2",
        "rounded-xl bg-background p-3 ps-1 ring-4 ring-my-primary/70",
        "text-sm text-card-foreground",
        className,
      )}
    >
      {/* Colored accent bar */}
      <div
        aria-hidden="true"
        className={cn("w-0.75 shrink-0 self-stretch rounded-sm", styles.accent)}
      />

      {/* Filled icon */}
      <Icon
        aria-hidden="true"
        className={cn("size-4 shrink-0 -me-0.5 mt-0.5", styles.iconColor)}
      />

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {title ? (
          <p className="my-0! font-medium leading-5 text-card-foreground">
            {title}
          </p>
        ) : null}

        <div
          className={cn(
            "min-w-0 flex-1 text-muted-foreground",
            "[&>p:first-child]:my-0",
            "[&>p:last-child]:my-0",
            "[&>ul]:my-0 [&>ol]:my-0",
            "[&>blockquote]:my-0 [&>pre]:my-0",
            "[&>div[data-slot=codeblock]]:my-0",
            "[&>*:empty]:hidden",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
