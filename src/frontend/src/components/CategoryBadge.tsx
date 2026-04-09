import { cn } from "@/lib/utils";
import React from "react";

interface CategoryBadgeProps {
  category: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  Furniture: "bg-primary/10 text-primary border-primary/20",
  Jewelry: "bg-accent/10 text-accent border-accent/20",
  "Art & Paintings": "bg-chart-3/10 text-chart-3 border-chart-3/20",
  Collectibles: "bg-chart-4/10 text-chart-4 border-chart-4/20",
  "Books & Documents": "bg-chart-5/10 text-chart-5 border-chart-5/20",
  Electronics: "bg-secondary/30 text-secondary-foreground border-secondary/40",
  "Clothing & Textiles": "bg-accent/10 text-accent border-accent/20",
  "Kitchen & Dining": "bg-primary/10 text-primary border-primary/20",
  "Tools & Equipment": "bg-muted text-muted-foreground border-border",
  Vehicles: "bg-chart-2/10 text-chart-2 border-chart-2/20",
  Other: "bg-muted text-muted-foreground border-border",
};

const DEFAULT_COLOR = "bg-primary/10 text-primary border-primary/20";

export function CategoryBadge({
  category,
  active,
  onClick,
  className,
}: CategoryBadgeProps) {
  const colorClass = CATEGORY_COLORS[category] ?? DEFAULT_COLOR;
  const Tag = onClick ? "button" : "span";

  return (
    <Tag
      onClick={onClick}
      type={onClick ? "button" : undefined}
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border transition-smooth",
        colorClass,
        active && "ring-1 ring-accent ring-offset-1",
        onClick && "cursor-pointer hover:opacity-80",
        className,
      )}
      data-ocid={
        onClick
          ? `category-filter-${category.toLowerCase().replace(/[^a-z0-9]/g, "-")}`
          : undefined
      }
    >
      {category}
    </Tag>
  );
}
