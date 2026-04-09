import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Calendar, Edit3, Package, Tag, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { CategoryBadge } from "../components/CategoryBadge";
import { Layout } from "../components/Layout";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useDeleteItem, useItem } from "../hooks/use-items";

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp) / 1_000_000;
  return new Date(ms).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function ItemDetailPage() {
  const { id } = useParams({ from: "/item/$id" });
  const navigate = useNavigate();
  const itemId = BigInt(id);

  const { data: item, isLoading } = useItem(itemId);
  const deleteItem = useDeleteItem();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!item) return;
    setIsDeleting(true);
    try {
      await deleteItem.mutateAsync(item.id);
      toast.success("Item removed from archive.");
      await navigate({ to: "/" });
    } catch {
      toast.error("Failed to delete item.");
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-32">
          <LoadingSpinner size="lg" label="Loading item…" />
        </div>
      </Layout>
    );
  }

  if (!item) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h2 className="font-display text-2xl font-semibold text-foreground mb-2">
            Item Not Found
          </h2>
          <p className="text-muted-foreground mb-6">
            This item may have been deleted or doesn't exist.
          </p>
          <Link to="/">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="w-4 h-4" />
              Back to Inventory
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const photoUrl = item.photo?.getDirectURL?.();

  return (
    <Layout>
      <article className="max-w-3xl mx-auto">
        {/* Hero image — full-width, unclipped */}
        {photoUrl && (
          <div className="w-full bg-muted overflow-hidden max-h-[480px]">
            <img
              src={photoUrl}
              alt={item.name}
              className="w-full object-cover max-h-[480px]"
            />
          </div>
        )}

        {/* Content card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="px-4 sm:px-6 py-8 space-y-6"
        >
          {/* Back + actions */}
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              All Items
            </Link>
            <div className="flex items-center gap-2">
              <Link to="/item/$id/edit" params={{ id }}>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 border-border"
                  data-ocid="edit-item-btn"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Edit</span>
                </Button>
              </Link>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/5"
                    data-ocid="delete-item-btn"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Delete</span>
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete "{item.name}"?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently remove this item from your estate
                      archive. This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDelete}
                      disabled={isDeleting}
                      className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                      data-ocid="confirm-delete-btn"
                    >
                      {isDeleting ? "Deleting…" : "Delete Item"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* Title & category */}
          <div className="space-y-3">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-foreground leading-tight">
              {item.name}
            </h1>
            <div className="flex items-center gap-3 flex-wrap">
              <CategoryBadge category={item.category} />
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono">
                <Calendar className="w-3 h-3" />
                {formatDate(item.timestamp)}
              </span>
            </div>
          </div>

          {/* Description */}
          {item.description && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                Description
              </h2>
              <p className="text-foreground leading-relaxed text-sm sm:text-base whitespace-pre-wrap">
                {item.description}
              </p>
            </div>
          )}

          {/* Personal Notes */}
          {item.notes && (
            <div className="bg-card border border-border/60 rounded-xl p-5 space-y-2">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                Personal Notes
              </h2>
              <p className="text-foreground leading-relaxed text-sm italic whitespace-pre-wrap">
                "{item.notes}"
              </p>
            </div>
          )}

          {/* Tags */}
          {item.tags.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {item.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="outline"
                    className="border-border text-muted-foreground font-normal"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </article>
    </Layout>
  );
}
