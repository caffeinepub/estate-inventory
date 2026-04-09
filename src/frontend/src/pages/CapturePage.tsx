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
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  CheckCircle,
  FlipHorizontal,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../backend";
import { Layout } from "../components/Layout";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { useAddItem, useGenerateDescription } from "../hooks/use-items";
import { PRESET_CATEGORIES } from "../types/item";

type CaptureStep = "camera" | "preview" | "form" | "saving";

export default function CapturePage() {
  const navigate = useNavigate();
  const [step, setStep] = useState<CaptureStep>("camera");
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(
    null,
  );
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    notes: "",
    tags: "",
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const addItem = useAddItem();
  const generateDescription = useGenerateDescription();

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      for (const t of streamRef.current.getTracks()) t.stop();
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (mode: "environment" | "user" = facingMode) => {
      setCameraLoading(true);
      setCameraError(null);
      stopStream();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: mode,
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        if (msg.includes("Permission") || msg.includes("NotAllowed")) {
          setCameraError(
            "Camera access was denied. Please enable it in your browser settings.",
          );
        } else if (
          msg.includes("NotFound") ||
          msg.includes("DevicesNotFound")
        ) {
          setCameraError("No camera found on this device.");
        } else {
          setCameraError(`Could not start camera. ${msg}`);
        }
      } finally {
        setCameraLoading(false);
      }
    },
    [facingMode, stopStream],
  );

  // Cleanup stream on unmount
  useEffect(() => {
    return () => stopStream();
  }, [stopStream]);

  const handleCapture = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || !cameraActive) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], "capture.jpg", { type: "image/jpeg" });
        setCapturedFile(file);
        const url = URL.createObjectURL(blob);
        setCapturedPreviewUrl(url);
        stopStream();
        setStep("preview");
      },
      "image/jpeg",
      0.92,
    );
  }, [cameraActive, stopStream]);

  const handleRetake = useCallback(async () => {
    if (capturedPreviewUrl) URL.revokeObjectURL(capturedPreviewUrl);
    setCapturedFile(null);
    setCapturedPreviewUrl(null);
    setStep("camera");
    await startCamera();
  }, [capturedPreviewUrl, startCamera]);

  const handleSwitchCamera = useCallback(async () => {
    const newMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(newMode);
    await startCamera(newMode);
  }, [facingMode, startCamera]);

  const handleGenerateDescription = async () => {
    if (!capturedPreviewUrl) return;
    try {
      const description =
        await generateDescription.mutateAsync(capturedPreviewUrl);
      const lines = description.split("\n").filter(Boolean);
      setFormData((prev) => ({
        ...prev,
        description: description,
        name: prev.name || (lines[0] ?? ""),
      }));
      toast.success("Description generated!");
    } catch {
      toast.error("Could not generate description — please fill in manually.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!capturedFile || !formData.name || !formData.category) {
      toast.error("Please fill in required fields.");
      return;
    }
    setStep("saving");
    try {
      const bytes = new Uint8Array(await capturedFile.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((pct) => {
        setUploadProgress(pct);
      });

      await addItem.mutateAsync({
        name: formData.name,
        description: formData.description,
        category: formData.category,
        notes: formData.notes || undefined,
        photo: blob,
        tags: formData.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      });

      toast.success("Item added to your archive!");
      await navigate({ to: "/" });
    } catch {
      toast.error("Failed to save item. Please try again.");
      setStep("form");
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Back nav */}
        <button
          type="button"
          onClick={() => navigate({ to: "/" })}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Inventory
        </button>

        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mb-6">
          {step === "camera" && "Point & Capture"}
          {step === "preview" && "Review Capture"}
          {step === "form" && "Add Details"}
          {step === "saving" && "Saving to Archive…"}
        </h1>

        {/* STEP: Camera */}
        {step === "camera" && (
          <div className="space-y-4">
            {cameraError && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 text-sm text-destructive">
                {cameraError}
              </div>
            )}

            {/* Camera preview */}
            <div
              className="relative bg-card border border-border rounded-xl overflow-hidden"
              style={{ aspectRatio: "4/3" }}
              data-ocid="camera-preview"
            >
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
              />
              <canvas ref={canvasRef} className="hidden" />
              {!cameraActive && !cameraLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-muted/60">
                  <Camera className="w-12 h-12 text-muted-foreground opacity-50" />
                  <Button
                    type="button"
                    onClick={() => startCamera()}
                    className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                    data-ocid="start-camera-btn"
                  >
                    <Camera className="w-4 h-4" />
                    Start Camera
                  </Button>
                </div>
              )}
              {cameraLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/60">
                  <LoadingSpinner label="Starting camera…" />
                </div>
              )}
              {cameraActive && (
                <div className="absolute top-3 right-3">
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    className="w-9 h-9 rounded-full bg-card/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-card transition-smooth"
                    title="Switch camera"
                    aria-label="Switch camera"
                    data-ocid="switch-camera-btn"
                  >
                    <FlipHorizontal className="w-4 h-4 text-foreground" />
                  </button>
                </div>
              )}
            </div>

            {/* Capture button */}
            <div className="flex justify-center">
              <button
                type="button"
                disabled={!cameraActive || cameraLoading}
                onClick={handleCapture}
                className={cn(
                  "w-16 h-16 rounded-full border-4 border-primary flex items-center justify-center transition-smooth",
                  cameraActive && !cameraLoading
                    ? "bg-primary hover:bg-primary/80 cursor-pointer hover:scale-105"
                    : "bg-muted opacity-50 cursor-not-allowed",
                )}
                data-ocid="capture-btn"
                aria-label="Capture"
              >
                <Camera className="w-7 h-7 text-primary-foreground" />
              </button>
            </div>

            {/* Also allow file upload */}
            <div className="text-center">
              <label
                htmlFor="file-upload"
                className="text-sm text-muted-foreground hover:text-foreground cursor-pointer underline underline-offset-2 transition-colors"
              >
                Or choose from your device
              </label>
              <input
                id="file-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCapturedFile(file);
                  const url = URL.createObjectURL(file);
                  setCapturedPreviewUrl(url);
                  setStep("preview");
                }}
              />
            </div>
          </div>
        )}

        {/* STEP: Preview */}
        {step === "preview" && capturedPreviewUrl && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden border border-border bg-card">
              <img
                src={capturedPreviewUrl}
                alt="Captured item"
                className="w-full object-contain max-h-96"
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleRetake}
                className="flex-1 gap-2 border-border"
                data-ocid="retake-btn"
              >
                <RefreshCw className="w-4 h-4" />
                Retake
              </Button>
              <Button
                type="button"
                onClick={() => setStep("form")}
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                data-ocid="use-photo-btn"
              >
                <CheckCircle className="w-4 h-4" />
                Use This
              </Button>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleGenerateDescription}
              disabled={generateDescription.isPending}
              className="w-full gap-2 border-dashed border-primary/40 text-primary hover:bg-primary/5"
              data-ocid="generate-desc-btn"
            >
              {generateDescription.isPending ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              {generateDescription.isPending
                ? "Analyzing…"
                : "Auto-generate Description with AI"}
            </Button>
          </div>
        )}

        {/* STEP: Form */}
        {step === "form" && (
          <form onSubmit={handleSubmit} className="space-y-5">
            {capturedPreviewUrl && (
              <div className="rounded-xl overflow-hidden border border-border bg-card max-h-48">
                <img
                  src={capturedPreviewUrl}
                  alt="Item being catalogued"
                  className="w-full h-48 object-cover"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="item-name">
                Item Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="item-name"
                placeholder="e.g., Grandmother's Pearl Necklace"
                value={formData.name}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, name: e.target.value }))
                }
                required
                data-ocid="item-name-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="item-category">
                Category <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.category}
                onValueChange={(val) =>
                  setFormData((p) => ({ ...p, category: val }))
                }
                required
              >
                <SelectTrigger
                  id="item-category"
                  data-ocid="item-category-select"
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
                <Label htmlFor="item-description">Description</Label>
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
                id="item-description"
                placeholder="Describe the item — its history, condition, or significance…"
                value={formData.description}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, description: e.target.value }))
                }
                rows={3}
                data-ocid="item-description-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="item-notes">Personal Notes</Label>
              <Textarea
                id="item-notes"
                placeholder="Family stories, memories, or instructions for your children…"
                value={formData.notes}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, notes: e.target.value }))
                }
                rows={2}
                data-ocid="item-notes-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="item-tags">
                Tags{" "}
                <span className="text-muted-foreground text-xs">
                  (comma separated)
                </span>
              </Label>
              <Input
                id="item-tags"
                placeholder="e.g., heirloom, grandmother, silver, 1920s"
                value={formData.tags}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, tags: e.target.value }))
                }
                data-ocid="item-tags-input"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep("preview")}
                className="flex-1 border-border"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
                disabled={!formData.name || !formData.category}
                data-ocid="save-item-btn"
              >
                Save to Archive
              </Button>
            </div>
          </form>
        )}

        {/* STEP: Saving */}
        {step === "saving" && (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <LoadingSpinner size="lg" />
            <p className="font-display text-lg text-foreground">
              Adding to your archive…
            </p>
            {uploadProgress > 0 && uploadProgress < 100 && (
              <div className="w-48 bg-muted rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              {uploadProgress > 0
                ? `Uploading… ${uploadProgress}%`
                : "Preparing your item…"}
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
