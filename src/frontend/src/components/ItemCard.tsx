import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Calendar, Tag } from "lucide-react";
import React from "react";
import type { Item } from "../types/item";
import { CategoryBadge } from "./CategoryBadge";

interface ItemCardProps {
  item: Item;
  className?: string;
}

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function ItemCard({ item, className }: ItemCardProps) {
  const photoUrl = item.photo?.getDirectURL?.();

  return (
    <Link
      to="/item/$id"
      params={{ id: item.id.toString() }}
      className={cn(
        "group flex flex-col bg-card border border-border rounded-xl overflow-hidden",
        "hover:border-primary/40 transition-smooth hover:-translate-y-0.5",
        className,
      )}
      data-ocid="item-card"
    >
      {/* Photo */}
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={item.name}
            className="w-full h-full object-cover transition-smooth group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-muted">
            <span className="text-4xl opacity-30">📷</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <h3 className="font-display font-semibold text-foreground text-base leading-snug line-clamp-2 group-hover:text-primary transition-colors">
          {item.name}
        </h3>

        {item.description && (
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {item.description}
          </p>
        )}

        <div className="mt-auto pt-2 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3 flex-shrink-0" />
            <span className="font-mono">{formatDate(item.timestamp)}</span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <CategoryBadge category={item.category} />
            {item.tags.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Tag className="w-3 h-3" />
                <span className="line-clamp-1">
                  {item.tags.slice(0, 2).join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
