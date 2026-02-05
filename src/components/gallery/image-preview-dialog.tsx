"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Download,
  Cloud,
  CloudOff,
  Trash2,
  Copy,
  Check,
  Loader2,
  HardDrive,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { LocalImage } from "@/types/image";
import type { CloudImage } from "@/lib/hooks/use-cloud-images";
import { STYLES } from "@/lib/constants/styles";
import { getDownloadFilename } from "@/lib/utils/filename-generator";
import { MOODS } from "@/lib/constants/moods";
import { BACKGROUNDS } from "@/lib/constants/backgrounds";
import { COMPOSITIONS } from "@/lib/constants/compositions";
import { TEXT_OPTIONS } from "@/lib/constants/text-options";
import { OUTLINE_STYLES } from "@/lib/constants/outline-styles";
import { RESOLUTIONS } from "@/lib/constants/resolutions";

interface ImagePreviewDialogProps {
  image: LocalImage | CloudImage | null;
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
  onUploadToCloud?: () => Promise<void>;
  onUnsyncFromCloud?: () => Promise<void>;
  onSaveToLocal?: () => Promise<void>;
}

export function ImagePreviewDialog({
  image,
  isOpen,
  onClose,
  onDelete,
  onUploadToCloud,
  onUnsyncFromCloud,
  onSaveToLocal,
}: ImagePreviewDialogProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUnsyncing, setIsUnsyncing] = useState(false);
  const [isSavingToLocal, setIsSavingToLocal] = useState(false);
  const [showUnsyncConfirm, setShowUnsyncConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Type guards
  const isLocalImage = (img: LocalImage | CloudImage): img is LocalImage => {
    return "imageBlob" in img;
  };

  const localImage = image && isLocalImage(image) ? image : null;
  const cloudImage = image && !isLocalImage(image) ? image : null;

  useEffect(() => {
    if (!image) {
      setImageUrl(null);
      return;
    }

    if (localImage?.imageBlob) {
      const url = URL.createObjectURL(localImage.imageBlob);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (localImage?.cloudImageUrl) {
      setImageUrl(localImage.cloudImageUrl);
    } else if (cloudImage?.image_url) {
      setImageUrl(cloudImage.image_url);
    }
  }, [image, localImage, cloudImage]);

  const handleDownload = useCallback(async () => {
    if (!imageUrl || !image) return;
    try {
      // Fetch the image as a blob to handle cross-origin URLs
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = getDownloadFilename(image);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Clean up the blob URL
      URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Download failed:", error);
    }
  }, [imageUrl, image]);

  const handleUpload = useCallback(async () => {
    if (!onUploadToCloud) return;
    setIsUploading(true);
    try {
      await onUploadToCloud();
    } finally {
      setIsUploading(false);
    }
  }, [onUploadToCloud]);

  const handleCopyPrompt = useCallback(async () => {
    if (!image?.prompt) return;
    try {
      await navigator.clipboard.writeText(image.prompt);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy prompt:", error);
    }
  }, [image?.prompt]);

  const handleDelete = useCallback(() => {
    if (onDelete) {
      onDelete();
      onClose();
    }
  }, [onDelete, onClose]);

  const handleUnsync = useCallback(async () => {
    if (!onUnsyncFromCloud) return;
    setIsUnsyncing(true);
    try {
      await onUnsyncFromCloud();
      setShowUnsyncConfirm(false);
    } finally {
      setIsUnsyncing(false);
    }
  }, [onUnsyncFromCloud]);

  const handleSaveToLocal = useCallback(async () => {
    if (!onSaveToLocal) return;
    setIsSavingToLocal(true);
    try {
      await onSaveToLocal();
    } finally {
      setIsSavingToLocal(false);
    }
  }, [onSaveToLocal]);

  if (!image) return null;

  // Extract metadata with proper field names for local vs cloud
  const word = image.word;
  const style = image.style;
  const visualMood = isLocalImage(image) ? image.visualMood : image.visual_mood;
  const background = image.background;
  const composition = image.composition;
  const aspectRatio = isLocalImage(image) ? image.aspectRatio : image.aspect_ratio;
  const variationIndex = isLocalImage(image) ? image.variationIndex : image.variation_index;
  const textContent = isLocalImage(image) ? image.textContent : image.text_content;
  const useBrandColors = isLocalImage(image) ? image.useBrandColors : image.use_brand_colors;
  const outlineStyle = isLocalImage(image) ? image.outlineStyle : image.outline_style;
  const resolution = isLocalImage(image) ? image.resolution : image.resolution;
  const llmAssistedPrompting = isLocalImage(image) ? image.llmAssistedPrompting : image.llm_assisted_prompting;
  const additionalPrompt = isLocalImage(image) ? image.additionalPrompt : image.additional_prompt;
  const createdAt = isLocalImage(image) ? image.createdAt : image.created_at;
  const isSynced = localImage?.syncedToCloud || !!cloudImage;
  const prompt = image.prompt;

  // Get human-readable labels
  const styleLabel = STYLES[style]?.label || style;
  const moodLabel = MOODS[visualMood]?.label || visualMood;
  const backgroundLabel = BACKGROUNDS[background]?.label || background;
  const compositionLabel = COMPOSITIONS[composition]?.label || composition;
  const textContentLabel = TEXT_OPTIONS[textContent]?.label || textContent;
  const outlineStyleLabel = OUTLINE_STYLES[outlineStyle]?.label || outlineStyle;
  const resolutionLabel = RESOLUTIONS[resolution]?.label || resolution;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-5xl h-[85vh] p-0 gap-0 overflow-hidden bg-transparent border-none shadow-none [&>button]:hidden pointer-events-none">
        <div className="flex h-full gap-4 items-center justify-center">
          {/* Left Panel - Image (independent, clicks pass through around it) */}
          <div className="flex items-center justify-center pointer-events-auto">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={word}
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl"
              />
            ) : (
              <div className="flex h-64 w-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>

          {/* Right Panel - Metadata (independent card) */}
          <div className="w-[340px] h-[85vh] flex flex-col bg-background rounded-2xl border shadow-lg overflow-hidden pointer-events-auto">
            {/* Header */}
            <DialogHeader className="p-4 pb-2 border-b">
              <DialogTitle className="text-xl font-bold" dir="auto">
                {word}
              </DialogTitle>
              {isSynced && (
                <Badge
                  variant="secondary"
                  className="w-fit bg-green-500/90 text-white hover:bg-green-500 mt-1"
                >
                  <Check className="mr-1 h-3 w-3" />
                  Synced to Cloud
                </Badge>
              )}
            </DialogHeader>

            {/* Scrollable Content */}
            <ScrollArea className="flex-1 min-h-0">
              <div className="p-4 pb-6 space-y-4">
                {/* Style Pills Grid */}
                <div className="flex flex-wrap gap-2">
                  <StylePill label="Style" value={styleLabel} />
                  <StylePill label="Mood" value={moodLabel} />
                  <StylePill label="Outline" value={outlineStyleLabel} />
                  <StylePill label="Background" value={backgroundLabel} />
                  <StylePill label="Composition" value={compositionLabel} />
                  <StylePill label="Text" value={textContentLabel} />
                  <StylePill label="Brand Colors" value={useBrandColors ? "Yes" : "No"} />
                  <StylePill label="Resolution" value={resolutionLabel} />
                  <StylePill label="LLM Assisted" value={llmAssistedPrompting ? "Yes" : "No"} />
                </div>

                {/* Other Metadata */}
                <div className="space-y-2 pt-2">
                  <MetadataRow label="Aspect Ratio" value={aspectRatio} />
                  <MetadataRow label="Variation" value={`#${variationIndex + 1}`} />
                  {additionalPrompt && (
                    <MetadataRow label="Additional Prompt" value={additionalPrompt} />
                  )}
                  <MetadataRow
                    label="Created"
                    value={new Date(createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  />
                </div>

                {/* Separator */}
                <div className="border-t" />

                {/* Prompt Section */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">
                      Generation Prompt
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={handleCopyPrompt}
                    >
                      {isCopied ? (
                        <>
                          <Check className="mr-1 h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="mr-1 h-3 w-3" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
                    {prompt || "No prompt available"}
                  </div>
                </div>
              </div>
            </ScrollArea>

            {/* Action Buttons */}
            <div className="p-4 border-t flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={handleDownload}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              {/* Unsync button - for synced images (local or cloud that exists locally) */}
              {onUnsyncFromCloud && (
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowUnsyncConfirm(true)}
                  disabled={isUnsyncing}
                >
                  {isUnsyncing ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CloudOff className="mr-2 h-4 w-4" />
                  )}
                  Unsync
                </Button>
              )}
              {/* Upload button - for local images that are not synced */}
              {!isSynced && onUploadToCloud && (
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={handleUpload}
                  disabled={isUploading}
                >
                  {isUploading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Cloud className="mr-2 h-4 w-4" />
                  )}
                  Upload
                </Button>
              )}
              {/* Save to Local button - for cloud-only images */}
              {cloudImage && onSaveToLocal && (
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={handleSaveToLocal}
                  disabled={isSavingToLocal}
                >
                  {isSavingToLocal ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <HardDrive className="mr-2 h-4 w-4" />
                  )}
                  Save to Local
                </Button>
              )}
              {onDelete && (
                <Button variant="destructive" size="icon" onClick={() => setShowDeleteConfirm(true)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Unsync Confirmation Dialog */}
        <ConfirmDialog
          open={showUnsyncConfirm}
          onOpenChange={setShowUnsyncConfirm}
          title="Remove from Cloud?"
          description="This will delete the image from cloud storage. Your local copy will be kept."
          confirmLabel="Remove from Cloud"
          onConfirm={handleUnsync}
          destructive
          loading={isUnsyncing}
        />

        {/* Delete Confirmation Dialog */}
        <ConfirmDialog
          open={showDeleteConfirm}
          onOpenChange={setShowDeleteConfirm}
          title="Delete Image?"
          description="This will permanently delete this image. This action cannot be undone."
          confirmLabel="Delete"
          onConfirm={handleDelete}
          destructive
        />
      </DialogContent>
    </Dialog>
  );
}

// Helper component for style pills with label on top, value below
function StylePill({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-muted rounded-full px-3 py-2 text-center min-w-[80px]">
      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">
        {label}
      </div>
      <div className="text-sm font-medium leading-tight">{value}</div>
    </div>
  );
}

// Helper component for metadata rows
function MetadataRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-start gap-2">
      <span className="text-sm text-muted-foreground shrink-0">{label}</span>
      <span className="text-sm font-medium text-right">{value}</span>
    </div>
  );
}
