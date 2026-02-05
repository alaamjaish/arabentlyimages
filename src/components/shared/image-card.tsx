"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Download, Cloud, CloudOff, Trash2, Check, Loader2, RefreshCw, ImagePlus, Pencil, HardDrive } from "lucide-react";
import type { LocalImage } from "@/types/image";
import type { CloudImage } from "@/lib/hooks/use-cloud-images";
import { STYLES } from "@/lib/constants/styles";
import { getDownloadFilename } from "@/lib/utils/filename-generator";

interface ImageCardProps {
  image: LocalImage | CloudImage;
  isCloud?: boolean;
  isAlsoLocal?: boolean;  // For cloud images that also exist locally
  onDelete?: () => void;
  onUploadToCloud?: () => Promise<void>;
  onUnsyncFromCloud?: () => Promise<void>;
  onSaveToLocal?: () => Promise<void>;  // For cloud-only images
  onClick?: () => void;
  onRegenerate?: () => void;
  onUseAsReference?: () => void;
  onEdit?: () => void;
}

export function ImageCard({
  image,
  isCloud = false,
  isAlsoLocal = false,
  onDelete,
  onUploadToCloud,
  onUnsyncFromCloud,
  onSaveToLocal,
  onClick,
  onRegenerate,
  onUseAsReference,
  onEdit,
}: ImageCardProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isUnsyncing, setIsUnsyncing] = useState(false);
  const [isSavingToLocal, setIsSavingToLocal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showUnsyncConfirm, setShowUnsyncConfirm] = useState(false);

  // Type guards
  const isLocalImage = (img: LocalImage | CloudImage): img is LocalImage => {
    return "imageBlob" in img;
  };

  const localImage = isLocalImage(image) ? image : null;
  const cloudImage = !isLocalImage(image) ? image : null;

  useEffect(() => {
    if (localImage?.imageBlob) {
      const url = URL.createObjectURL(localImage.imageBlob);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (localImage?.cloudImageUrl) {
      setImageUrl(localImage.cloudImageUrl);
    } else if (cloudImage?.image_url) {
      setImageUrl(cloudImage.image_url);
    }
  }, [localImage, cloudImage]);

  const handleDownload = async () => {
    if (!imageUrl) return;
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
  };

  const handleUpload = async () => {
    if (!onUploadToCloud) return;
    setIsUploading(true);
    try {
      await onUploadToCloud();
    } finally {
      setIsUploading(false);
    }
  };

  const handleUnsync = async () => {
    if (!onUnsyncFromCloud) return;
    setIsUnsyncing(true);
    try {
      await onUnsyncFromCloud();
    } finally {
      setIsUnsyncing(false);
    }
  };

  const handleSaveToLocal = async () => {
    if (!onSaveToLocal) return;
    setIsSavingToLocal(true);
    try {
      await onSaveToLocal();
    } finally {
      setIsSavingToLocal(false);
    }
  };

  const word = image.word;
  const style = image.style;
  const aspectRatio = isLocalImage(image) ? image.aspectRatio : image.aspect_ratio;
  const createdAt = isLocalImage(image) ? image.createdAt : image.created_at;
  // For local images: use syncedToCloud flag
  // For cloud images: use isAlsoLocal prop (passed by parent)
  const isSynced = localImage?.syncedToCloud || (isCloud && isAlsoLocal);

  const styleLabel = STYLES[style]?.label || style;

  return (
    <Card
      className={`group relative overflow-hidden ${onClick ? "cursor-pointer" : ""}`}
      onClick={onClick}
    >
      <CardContent className="p-0">
        <div className="relative aspect-square">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={word}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <span className="text-muted-foreground">Loading...</span>
            </div>
          )}

          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              size="icon"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                handleDownload();
              }}
              title="Download"
            >
              <Download className="h-4 w-4" />
            </Button>

            {isSynced && onUnsyncFromCloud ? (
              // Image exists in BOTH places (local synced OR cloud+local) - show Unsync
              <Button
                size="icon"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowUnsyncConfirm(true);
                }}
                disabled={isUnsyncing}
                title="Remove from Cloud"
              >
                {isUnsyncing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CloudOff className="h-4 w-4" />
                )}
              </Button>
            ) : !isSynced && !isCloud && onUploadToCloud ? (
              // Local-only image - show Upload
              <Button
                size="icon"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUpload();
                }}
                disabled={isUploading}
                title="Upload to Cloud"
              >
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Cloud className="h-4 w-4" />
                )}
              </Button>
            ) : !isSynced && isCloud && onSaveToLocal ? (
              // Cloud-only image - show Save to Local
              <Button
                size="icon"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSaveToLocal();
                }}
                disabled={isSavingToLocal}
                title="Save to Local"
              >
                {isSavingToLocal ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <HardDrive className="h-4 w-4" />
                )}
              </Button>
            ) : null}

            {onRegenerate && (
              <Button
                size="icon"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onRegenerate();
                }}
                title="Regenerate"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            )}

            {onEdit && (
              <Button
                size="icon"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
                title="Edit"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}

            {onUseAsReference && (
              <Button
                size="icon"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onUseAsReference();
                }}
                title="Use as Reference"
              >
                <ImagePlus className="h-4 w-4" />
              </Button>
            )}

            {onDelete && (
              <Button
                size="icon"
                variant="destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(true);
                }}
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>

          {isSynced && (
            <div className="absolute right-2 top-2">
              <Badge
                variant="secondary"
                className="bg-green-500/90 text-white hover:bg-green-500"
              >
                <Check className="mr-1 h-3 w-3" />
                Synced
              </Badge>
            </div>
          )}
        </div>

        <div className="p-3">
          <h3 className="font-semibold" dir="auto">
            {word}
          </h3>
          <p className="text-xs text-muted-foreground">
            {new Date(createdAt).toLocaleDateString()}
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {localImage?.sourceType === "text" && localImage.sectionLabel && (
              <Badge variant="outline" className="text-xs">
                {localImage.sectionLabel}
              </Badge>
            )}
            <Badge variant="secondary" className="text-xs">
              {styleLabel}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {aspectRatio}
            </Badge>
          </div>
        </div>
      </CardContent>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Image?"
        description="This will permanently delete this image. This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={onDelete || (() => {})}
        destructive
      />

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
    </Card>
  );
}
