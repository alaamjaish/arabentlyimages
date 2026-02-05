"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useGalleryStore } from "@/store/gallery-store";
import { useGeneratorStore } from "@/store/generator-store";
import { useCloudImages, CloudImage } from "@/lib/hooks/use-cloud-images";
import { useGeneration } from "@/lib/hooks/use-generation";
import { getAllImages, getUniqueWords, deleteImage as deleteLocalImage, getLocalImageIds } from "@/lib/db/indexeddb";
import { ImageCard } from "@/components/shared/image-card";
import { ImagePreviewDialog } from "@/components/gallery/image-preview-dialog";
import { EditImageDialog } from "@/components/shared/edit-image-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Image as ImageIcon } from "lucide-react";
import type { LocalImage } from "@/types/image";

// Helper function to convert blob to base64
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

interface GalleryGridProps {
  source: "local" | "cloud";
}

export function GalleryGrid({ source }: GalleryGridProps) {
  const {
    localImages,
    cloudImages,
    isLoading,
    filters,
    setLocalImages,
    setCloudImages,
    setIsLoading,
    setUniqueWords,
    removeLocalImage,
    removeCloudImage,
    updateLocalImageSync,
  } = useGalleryStore();

  const { setReferenceImage, setWordsInput, isGenerating } = useGeneratorStore();
  const { uploadToCloud, getCloudImages, getCloudUniqueWords, deleteCloudImage, unsyncFromCloud, unsyncById, saveToLocal } = useCloudImages();
  const { regenerateImage, editImage } = useGeneration();
  const router = useRouter();

  const [selectedImage, setSelectedImage] = useState<LocalImage | CloudImage | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedImageForEdit, setSelectedImageForEdit] = useState<LocalImage | null>(null);
  const [localImageIds, setLocalImageIds] = useState<Set<string>>(new Set());

  const loadLocalImages = useCallback(async () => {
    setIsLoading(true);
    try {
      let images = await getAllImages();
      const words = await getUniqueWords();

      // Apply filters
      if (filters.search) {
        const search = filters.search.toLowerCase();
        images = images.filter((img) => img.word.toLowerCase().includes(search));
      }
      if (filters.word) {
        images = images.filter((img) => img.word === filters.word);
      }
      if (filters.style) {
        images = images.filter((img) => img.style === filters.style);
      }

      if (filters.sortBy === "name") {
        images = [...images].sort((a, b) =>
          a.word.localeCompare(b.word, undefined, { numeric: true, sensitivity: "base" })
        );
      }

      setLocalImages(images);
      setUniqueWords(words);
    } catch (error) {
      console.error("Failed to load local images:", error);
    } finally {
      setIsLoading(false);
    }
  }, [filters, setLocalImages, setUniqueWords, setIsLoading]);

  const loadCloudImages = useCallback(async () => {
    setIsLoading(true);
    try {
      const images = await getCloudImages(filters);
      const words = await getCloudUniqueWords();

      // Get local image IDs to check which cloud images are also local
      const localIds = await getLocalImageIds();
      setLocalImageIds(localIds);

      setCloudImages(images);
      setUniqueWords(words);
    } catch (error) {
      console.error("Failed to load cloud images:", error);
    } finally {
      setIsLoading(false);
    }
  }, [filters, getCloudImages, getCloudUniqueWords, setCloudImages, setUniqueWords, setIsLoading]);

  useEffect(() => {
    if (source === "local") {
      loadLocalImages();
    } else {
      loadCloudImages();
    }
  }, [source, filters, loadLocalImages, loadCloudImages]);

  const handleUploadToCloud = useCallback(
    async (image: LocalImage) => {
      const url = await uploadToCloud(image);
      if (url) {
        // Optimistic update: update sync status in place
        updateLocalImageSync(image.id, true, url);
      }
    },
    [uploadToCloud, updateLocalImageSync]
  );

  const handleDeleteLocal = useCallback(
    async (id: string) => {
      // Optimistic update: remove from state immediately
      removeLocalImage(id);
      // Then delete from IndexedDB
      await deleteLocalImage(id);
    },
    [removeLocalImage]
  );

  const handleDeleteCloud = useCallback(
    async (image: CloudImage) => {
      // Optimistic update: remove from state immediately
      removeCloudImage(image.id);
      // Then delete from Supabase
      await deleteCloudImage(image);
    },
    [removeCloudImage, deleteCloudImage]
  );

  // Handlers for preview dialog actions - must be before early returns to follow React hooks rules
  const handlePreviewDelete = useCallback(async () => {
    if (!selectedImage) return;
    if (source === "local") {
      await handleDeleteLocal(selectedImage.id);
    } else {
      await handleDeleteCloud(selectedImage as CloudImage);
    }
    setSelectedImage(null);
  }, [selectedImage, source, handleDeleteLocal, handleDeleteCloud]);

  const handlePreviewUpload = useCallback(async () => {
    if (!selectedImage || source !== "local") return;
    await handleUploadToCloud(selectedImage as LocalImage);
  }, [selectedImage, source, handleUploadToCloud]);

  const handleUnsyncFromCloud = useCallback(
    async (image: LocalImage) => {
      const success = await unsyncFromCloud(image);
      if (success) {
        // Optimistic update: update sync status in place
        updateLocalImageSync(image.id, false, undefined);
      }
      setSelectedImage(null);
    },
    [unsyncFromCloud, updateLocalImageSync]
  );

  const handleSaveToLocal = useCallback(
    async (image: CloudImage) => {
      const success = await saveToLocal(image);
      if (success) {
        // Refresh local IDs so the button changes from "Save" to "Unsync"
        const localIds = await getLocalImageIds();
        setLocalImageIds(localIds);
      }
      setSelectedImage(null);
    },
    [saveToLocal]
  );

  // Unsync a cloud image (for cloud images that also exist locally)
  const handleUnsyncFromCloudImage = useCallback(
    async (cloudImage: CloudImage) => {
      // Optimistic update: remove from cloud view immediately
      removeCloudImage(cloudImage.id);
      await unsyncById(cloudImage.id, cloudImage.filename);
      setSelectedImage(null);
    },
    [unsyncById, removeCloudImage]
  );

  // Regenerate directly with stored prompt (no dialog needed)
  const handleRegenerate = useCallback(
    (image: LocalImage) => {
      regenerateImage(image);
    },
    [regenerateImage]
  );

  // Open edit dialog
  const handleOpenEditDialog = useCallback((image: LocalImage) => {
    setSelectedImageForEdit(image);
    setEditDialogOpen(true);
  }, []);

  // Handle edit
  const handleEdit = useCallback(
    (image: LocalImage, editPrompt: string) => {
      editImage(image, editPrompt);
    },
    [editImage]
  );

  const handleUseAsReference = useCallback(
    async (image: LocalImage) => {
      if (!image.imageBlob) return;

      // Convert blob to base64
      const base64 = await blobToBase64(image.imageBlob);

      // Set in store
      setReferenceImage(base64);
      setWordsInput(image.word);

      // Navigate to generator page
      router.push("/");
    },
    [setReferenceImage, setWordsInput, router]
  );

  const images = source === "local" ? localImages : cloudImages;

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="aspect-square rounded-lg" />
        ))}
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <ImageIcon className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold">No images found</h3>
        <p className="text-sm text-muted-foreground">
          {source === "local"
            ? "Generate some images to see them here"
            : "Upload images to cloud to see them here"}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {source === "local"
          ? localImages.map((image) => (
              <ImageCard
                key={image.id}
                image={image}
                onDelete={() => handleDeleteLocal(image.id)}
                onUploadToCloud={() => handleUploadToCloud(image)}
                onUnsyncFromCloud={image.syncedToCloud ? () => handleUnsyncFromCloud(image) : undefined}
                onClick={() => setSelectedImage(image)}
                onRegenerate={() => handleRegenerate(image)}
                onEdit={() => handleOpenEditDialog(image)}
                onUseAsReference={() => handleUseAsReference(image)}
              />
            ))
          : cloudImages.map((image) => {
              const isAlsoLocal = localImageIds.has(image.id);
              return (
                <ImageCard
                  key={image.id}
                  image={image}
                  isCloud
                  isAlsoLocal={isAlsoLocal}
                  onDelete={() => handleDeleteCloud(image)}
                  onClick={() => setSelectedImage(image)}
                  onUnsyncFromCloud={isAlsoLocal ? () => handleUnsyncFromCloudImage(image) : undefined}
                  onSaveToLocal={!isAlsoLocal ? () => handleSaveToLocal(image) : undefined}
                />
              );
            })}
      </div>

      <EditImageDialog
        image={selectedImageForEdit}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onEdit={handleEdit}
        isEditing={isGenerating}
      />

      <ImagePreviewDialog
        image={selectedImage}
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        onDelete={handlePreviewDelete}
        onUploadToCloud={source === "local" && selectedImage && !(selectedImage as LocalImage).syncedToCloud ? handlePreviewUpload : undefined}
        onUnsyncFromCloud={
          // For local synced images OR cloud images that exist locally
          (source === "local" && selectedImage && (selectedImage as LocalImage).syncedToCloud)
            ? () => handleUnsyncFromCloud(selectedImage as LocalImage)
            : (source === "cloud" && selectedImage && localImageIds.has(selectedImage.id))
              ? () => handleUnsyncFromCloudImage(selectedImage as CloudImage)
              : undefined
        }
        onSaveToLocal={
          // Only for cloud images that DON'T exist locally
          source === "cloud" && selectedImage && !localImageIds.has(selectedImage.id)
            ? () => handleSaveToLocal(selectedImage as CloudImage)
            : undefined
        }
      />
    </>
  );
}
