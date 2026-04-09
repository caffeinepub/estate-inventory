import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, Save, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { Layout } from "../components/Layout";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  useGenerateDescription,
  useItem,
  useUpdateItem,
} from "../hooks/use-items";
import { PRESET_CATEGORIES } from "../types/item";

export default function EditItemPage() {
  const { id } = useParams({ from: "/item/$id/edit" });
  const navigate = useNavigate();
  const itemId = BigInt(id);

  const { data: item, isLoading } = useItem(itemId);
  const updateItem = useUpdateItem();
  const generateDescription = useGenerateDescription();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    notes: "",
    tags: "",
  });

  const [newPhotoFile, setNewPhotoFile] = useState<File | null>(null);
  const [newPhotoPreviewUrl, setNewPhotoPreviewUrl] = useState<string | null>(
    null,
  );
  const [isSaving, setIsSaving] = useState(false);

  // Pre-populate form when item loads
  useEffect(() => {
    if (item) {
      setFormData({
        name: item.name,
        description: item.description,
        category: item.category,
        notes: item.notes ?? "",
        tags: item.tags.join(", "),
      });
    }
  }, [item]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (newPhotoPreviewUrl) URL.revokeObjectURL(newPhotoPreviewUrl);
    setNewPhotoFile(file);
    setNewPhotoPreviewUrl(URL.createObjectURL(file));
  };

  const handleGenerateDescription = async () => {
    const previewUrl = newPhotoPreviewUrl ?? item?.photo?.getDirectURL?.();
    if (!previewUrl) {
      toast.error("No image available to analyse.");
      return;
    }
    try {
      const description = await generateDescription.mutateAsync(previewUrl);
      const lines = description.split("\n").filter(Boolean);
      setFormData((prev) => ({
        ...prev,
        description,
        name: prev.name || (lines[0] ?? ""),
      }));
      toast.success("Description generated!");
    } catch {
      toast.error("Could not generate description — please fill in manually.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || !formData.name || !formData.category) {
      toast.error("Please fill in required fields.");
      return;
    }
    setIsSaving(true);
    try {
      let photo = item.photo;
      if (newPhotoFile) {
        const bytes = new Uint8Array(await newPhotoFile.arrayBuffer());
        photo = ExternalBlob.fromBytes(bytes);
      }

      await updateItem.mutateAsync({
        id: item.id,
        name: formData.name,
        description: formData.description,
        category: formData.category,
        notes: formData.notes || undefined,
        photo,
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });

      toast.success("Item updated successfully.");
      await navigate({ to: "/item/$id", params: { id } });
    } catch {
      toast.error("Failed to update item. Please try again.");
      setIsSaving(false);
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

  const currentPhotoUrl = newPhotoPreviewUrl ?? item.photo?.getDirectURL?.();

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Back nav */}
        <Link
          to="/item/$id"
          params={{ id }}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Item
        </Link>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mb-6">
          Edit Item
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Current photo preview */}
          {currentPhotoUrl && (
            <div className="rounded-xl overflow-hidden border border-border bg-card max-h-48">
              <img
                src={currentPhotoUrl}
                alt="Item being edited"
                className="w-full h-48 object-cover"
              />
            </div>
          )}

          {/* Replace photo */}
          <div className="space-y-1.5">
            <Label htmlFor="photo-replace">Replace Photo (optional)</Label>
            <Input
              id="photo-replace"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="cursor-pointer"
              data-ocid="edit-photo-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-name">
              Item Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-name"
              placeholder="e.g., Grandmother's Pearl Necklace"
              value={formData.name}
              onChange={(e) =>
                setFormData((p) => ({ ...p, name: e.target.value }))
              }
              required
              data-ocid="edit-name-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-category">
              Category <span className="text-destructive">*</span>
            </Label>
            <Select
              value={formData.category}
              onValueChange={(val) =>
                setFormData((p) => ({ ...p, category: val }))
              }
            >
              <SelectTrigger
                id="edit-category"
                data-ocid="edit-category-select"
              >
                <SelectValue placeholder="Select a category…" />
              </SelectTrigger>
              <SelectContent>
                {PRESET_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="edit-description">Description</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleGenerateDescription}
                disabled={generateDescription.isPending}
                className="text-xs text-primary gap-1 h-auto py-0.5"
              >
                <Sparkles className="w-3 h-3" />
                AI Generate
              </Button>
            </div>
            <Textarea
              id="edit-description"
              placeholder="Describe the item — its history, condition, or significance…"
              value={formData.description}
              onChange={(e) =>
                setFormData((p) => ({ ...p, description: e.target.value }))
              }
              rows={3}
              data-ocid="edit-description-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-notes">Personal Notes</Label>
            <Textarea
              id="edit-notes"
              placeholder="Family stories, memories, or instructions for your children…"
              value={formData.notes}
              onChange={(e) =>
                setFormData((p) => ({ ...p, notes: e.target.value }))
              }
              rows={2}
              data-ocid="edit-notes-input"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-tags">
              Tags{" "}
              <span className="text-muted-foreground text-xs">
                (comma separated)
              </span>
            </Label>
            <Input
              id="edit-tags"
              placeholder="e.g., heirloom, grandmother, silver, 1920s"
              value={formData.tags}
              onChange={(e) =>
                setFormData((p) => ({ ...p, tags: e.target.value }))
              }
              data-ocid="edit-tags-input"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Link to="/item/$id" params={{ id }} className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full border-border"
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
              disabled={isSaving || !formData.name || !formData.category}
              data-ocid="save-edit-btn"
            >
              {isSaving ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isSaving ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
