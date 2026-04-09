import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpDown,
  Camera,
  Grid3x3,
  List,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import React, { useState } from "react";
import { CategoryBadge } from "../components/CategoryBadge";
import { ItemCard } from "../components/ItemCard";
import { Layout } from "../components/Layout";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useCategories } from "../hooks/use-categories";
import { useItems, useItemsSortedAlpha } from "../hooks/use-items";
import { useSearchItems } from "../hooks/use-search-items";

type SortMode = "recent" | "alpha";
type ViewMode = "grid" | "list";

export default function InventoryPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const { data: recentItems = [], isLoading: recentLoading } = useItems();
  const { data: alphaItems = [], isLoading: alphaLoading } =
    useItemsSortedAlpha();
  const { data: categories = [] } = useCategories();
  const { data: searchResults = [], isLoading: searchLoading } =
    useSearchItems(search);

  const isLoading = search
    ? searchLoading
    : sortMode === "recent"
      ? recentLoading
      : alphaLoading;

  const baseItems = search
    ? searchResults
    : sortMode === "recent"
      ? recentItems
      : alphaItems;

  const filteredItems = activeCategory
    ? baseItems.filter((item) => item.category === activeCategory)
    : baseItems;

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-foreground mb-1">
            My Estate Inventory
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            {recentItems.length > 0
              ? `${recentItems.length} item${recentItems.length !== 1 ? "s" : ""} documented`
              : "Your family archive, ready to build"}
          </p>
        </div>

        {/* Quick Capture CTA */}
        {recentItems.length === 0 && !recentLoading && (
          <Link to="/capture">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 relative overflow-hidden rounded-xl border-2 border-dashed border-primary/30 bg-card p-8 text-center cursor-pointer hover:border-accent/60 hover:bg-accent/5 transition-smooth group"
              data-ocid="empty-state-capture-cta"
            >
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-accent/20 transition-smooth">
                <Camera className="w-8 h-8 text-accent" />
              </div>
              <h2 className="font-display text-xl font-semibold text-foreground mb-2">
                Start Your Archive
              </h2>
              <p className="text-muted-foreground text-sm max-w-sm mx-auto mb-4">
                Point your camera at any item — furniture, jewelry, art, family
                heirlooms — and we'll document it automatically.
              </p>
              <Button
                variant="default"
                className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
              >
                <Camera className="w-4 h-4" />
                Capture Your First Item
              </Button>
            </motion.div>
          </Link>
        )}

        {/* Search & Controls */}
        {(recentItems.length > 0 || search) && (
          <div className="mb-6 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search items by name, description, or category…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9 bg-card border-border focus:border-primary/50"
                  data-ocid="search-input"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setSortMode(sortMode === "recent" ? "alpha" : "recent")
                }
                className={cn(
                  "border-border",
                  sortMode === "alpha" && "border-primary/50 bg-primary/5",
                )}
                title={sortMode === "recent" ? "Sort A–Z" : "Sort by recent"}
                data-ocid="sort-toggle"
              >
                <ArrowUpDown className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() =>
                  setViewMode(viewMode === "grid" ? "list" : "grid")
                }
                className="border-border"
                title={viewMode === "grid" ? "List view" : "Grid view"}
                data-ocid="view-toggle"
              >
                {viewMode === "grid" ? (
                  <List className="w-4 h-4" />
                ) : (
                  <Grid3x3 className="w-4 h-4" />
                )}
              </Button>
            </div>

            {/* Category filters */}
            {categories.length > 0 && (
              <div
                className="flex items-center gap-2 flex-wrap"
                data-ocid="category-filters"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className={cn(
                    "text-xs px-2.5 py-0.5 rounded-full border transition-smooth",
                    !activeCategory
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/30",
                  )}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <CategoryBadge
                    key={cat}
                    category={cat}
                    active={activeCategory === cat}
                    onClick={() =>
                      setActiveCategory(activeCategory === cat ? null : cat)
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Items Grid / List */}
        {isLoading ? (
          <div
            className={cn(
              viewMode === "grid"
                ? "grid grid-cols-2 sm:grid-cols-3 gap-4"
                : "flex flex-col gap-3",
            )}
          >
            {(["s0", "s1", "s2", "s3", "s4", "s5"] as const).map((k) => (
              <Skeleton
                key={k}
                className={cn(
                  "rounded-xl",
                  viewMode === "grid" ? "aspect-[3/4]" : "h-24",
                )}
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-20" data-ocid="empty-state">
            <div className="text-5xl mb-4 opacity-40">🗂️</div>
            <h3 className="font-display text-xl font-semibold text-foreground mb-2">
              {search
                ? "No items found"
                : activeCategory
                  ? `No ${activeCategory} items yet`
                  : "Nothing here yet"}
            </h3>
            <p className="text-muted-foreground text-sm mb-6">
              {search
                ? `No items match "${search}"`
                : "Add your first item by pointing the camera at it."}
            </p>
            {!search && (
              <Link to="/capture">
                <Button
                  className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                  data-ocid="empty-state-cta"
                >
                  <Camera className="w-4 h-4" />
                  Add Item
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={cn(
              viewMode === "grid"
                ? "grid grid-cols-2 sm:grid-cols-3 gap-4"
                : "flex flex-col gap-3",
            )}
          >
            {filteredItems.map((item, i) => (
              <motion.div
                key={item.id.toString()}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <ItemCard
                  item={item}
                  className={viewMode === "list" ? "flex-row" : ""}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
