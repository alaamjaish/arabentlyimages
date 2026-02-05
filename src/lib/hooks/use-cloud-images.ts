"use client";

import { useCallback } from "react";
import { supabase, IMAGES_BUCKET, isSupabaseConfigured } from "@/lib/db/supabase";
import { markAsSynced, markAsUnsynced, saveImage } from "@/lib/db/indexeddb";
import type { LocalImage } from "@/types/image";

export interface CloudImage {
  id: string;
  filename: string;
  word: string;
  prompt: string;
  style: string;
  visual_mood: string;
  background: string;
  composition: string;
  aspect_ratio: string;
  variation_index: number;
  text_content: string;
  use_brand_colors: boolean;
  outline_style: string;
  resolution: string;
  llm_assisted_prompting: boolean;
  additional_prompt: string | null;
  edit_prompt: string | null;
  edited_from_id: string | null;
  image_url: string;
  created_at: string;
}

export function useCloudImages() {
  // Upload a local image to Supabase
  const uploadToCloud = useCallback(async (image: LocalImage): Promise<string | null> => {
    if (!isSupabaseConfigured() || !supabase) {
      console.error("Supabase not configured");
      return null;
    }

    try {
      if (!image.imageBlob) {
        throw new Error("No image blob to upload");
      }

      // 1. Upload image to storage bucket
      const filePath = `${image.id}/${image.filename}`;
      const { error: uploadError } = await supabase.storage
        .from(IMAGES_BUCKET)
        .upload(filePath, image.imageBlob, {
          contentType: "image/png",
          upsert: true,
        });

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        throw uploadError;
      }

      // 2. Get public URL
      const { data: urlData } = supabase.storage
        .from(IMAGES_BUCKET)
        .getPublicUrl(filePath);

      const imageUrl = urlData.publicUrl;

      // 3. Insert metadata into images table
      const { error: dbError } = await supabase.from("images").insert({
        id: image.id,
        filename: image.filename,
        word: image.word,
        prompt: image.prompt,
        style: image.style,
        visual_mood: image.visualMood,
        background: image.background,
        composition: image.composition,
        aspect_ratio: image.aspectRatio,
        variation_index: image.variationIndex,
        text_content: image.textContent,
        use_brand_colors: image.useBrandColors,
        outline_style: image.outlineStyle,
        resolution: image.resolution,
        llm_assisted_prompting: image.llmAssistedPrompting,
        additional_prompt: image.additionalPrompt || null,
        edit_prompt: image.editedFromId ? image.additionalPrompt : null,
        edited_from_id: image.editedFromId || null,
        image_url: imageUrl,
        created_at: image.createdAt,
      });

      if (dbError) {
        console.error("Database insert error:", dbError);
        throw dbError;
      }

      // 4. Mark local image as synced
      await markAsSynced(image.id, imageUrl);

      return imageUrl;
    } catch (error) {
      console.error("Upload to cloud failed:", error);
      return null;
    }
  }, []);

  // Fetch all cloud images with optional filters
  const getCloudImages = useCallback(
    async (filters?: { word?: string; style?: string; search?: string }): Promise<CloudImage[]> => {
      if (!isSupabaseConfigured() || !supabase) {
        return [];
      }

      try {
        let query = supabase
          .from("images")
          .select("*")
          .order("created_at", { ascending: false });

        if (filters?.word) {
          query = query.eq("word", filters.word);
        }
        if (filters?.style) {
          query = query.eq("style", filters.style);
        }
        if (filters?.search) {
          query = query.ilike("word", `%${filters.search}%`);
        }

        const { data, error } = await query;

        if (error) {
          console.error("Fetch cloud images error:", error);
          return [];
        }

        return data || [];
      } catch (error) {
        console.error("Get cloud images failed:", error);
        return [];
      }
    },
    []
  );

  // Get unique words from cloud images
  const getCloudUniqueWords = useCallback(async (): Promise<string[]> => {
    if (!isSupabaseConfigured() || !supabase) {
      return [];
    }

    try {
      const { data, error } = await supabase
        .from("images")
        .select("word")
        .order("word");

      if (error) {
        console.error("Fetch unique words error:", error);
        return [];
      }

      const uniqueWords = [...new Set(data?.map((d) => d.word) || [])];
      return uniqueWords;
    } catch (error) {
      console.error("Get unique words failed:", error);
      return [];
    }
  }, []);

  // Delete a cloud image
  const deleteCloudImage = useCallback(async (image: CloudImage): Promise<boolean> => {
    if (!isSupabaseConfigured() || !supabase) {
      return false;
    }

    try {
      // 1. Delete from storage
      const filePath = `${image.id}/${image.filename}`;
      const { error: storageError } = await supabase.storage
        .from(IMAGES_BUCKET)
        .remove([filePath]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
      }

      // 2. Delete from database
      const { error: dbError } = await supabase
        .from("images")
        .delete()
        .eq("id", image.id);

      if (dbError) {
        console.error("Database delete error:", dbError);
        throw dbError;
      }

      return true;
    } catch (error) {
      console.error("Delete cloud image failed:", error);
      return false;
    }
  }, []);

  // Unsync a local image from cloud (delete from cloud but keep local copy)
  const unsyncFromCloud = useCallback(async (image: LocalImage): Promise<boolean> => {
    if (!isSupabaseConfigured() || !supabase) {
      return false;
    }

    try {
      // 1. Delete from storage
      const filePath = `${image.id}/${image.filename}`;
      const { error: storageError } = await supabase.storage
        .from(IMAGES_BUCKET)
        .remove([filePath]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
      }

      // 2. Delete from database
      const { error: dbError } = await supabase
        .from("images")
        .delete()
        .eq("id", image.id);

      if (dbError) {
        console.error("Database delete error:", dbError);
        throw dbError;
      }

      // 3. Mark local image as unsynced
      await markAsUnsynced(image.id);

      return true;
    } catch (error) {
      console.error("Unsync from cloud failed:", error);
      return false;
    }
  }, []);

  // Unsync by ID - works for both local and cloud images
  const unsyncById = useCallback(async (id: string, filename: string): Promise<boolean> => {
    if (!isSupabaseConfigured() || !supabase) {
      return false;
    }

    try {
      // 1. Delete from storage
      const filePath = `${id}/${filename}`;
      const { error: storageError } = await supabase.storage
        .from(IMAGES_BUCKET)
        .remove([filePath]);

      if (storageError) {
        console.error("Storage delete error:", storageError);
      }

      // 2. Delete from database
      const { error: dbError } = await supabase
        .from("images")
        .delete()
        .eq("id", id);

      if (dbError) {
        console.error("Database delete error:", dbError);
        throw dbError;
      }

      // 3. Mark local image as unsynced (if it exists locally)
      await markAsUnsynced(id);

      return true;
    } catch (error) {
      console.error("Unsync by ID failed:", error);
      return false;
    }
  }, []);

  // Save a cloud image to local IndexedDB
  const saveToLocal = useCallback(async (cloudImage: CloudImage): Promise<boolean> => {
    try {
      // 1. Fetch image from URL
      const response = await fetch(cloudImage.image_url);
      const blob = await response.blob();

      // 2. Create LocalImage record
      const localImage: LocalImage = {
        id: cloudImage.id,
        filename: cloudImage.filename,
        word: cloudImage.word,
        prompt: cloudImage.prompt,
        style: cloudImage.style,
        visualMood: cloudImage.visual_mood,
        background: cloudImage.background,
        composition: cloudImage.composition,
        aspectRatio: cloudImage.aspect_ratio,
        variationIndex: cloudImage.variation_index,
        textContent: cloudImage.text_content,
        useBrandColors: cloudImage.use_brand_colors,
        outlineStyle: cloudImage.outline_style,
        resolution: cloudImage.resolution,
        llmAssistedPrompting: cloudImage.llm_assisted_prompting,
        additionalPrompt: cloudImage.additional_prompt || undefined,
        editedFromId: cloudImage.edited_from_id || undefined,
        imageBlob: blob,
        syncedToCloud: true,
        cloudImageUrl: cloudImage.image_url,
        createdAt: cloudImage.created_at,
      };

      // 3. Save to IndexedDB
      await saveImage(localImage);
      return true;
    } catch (error) {
      console.error("Save to local failed:", error);
      return false;
    }
  }, []);

  return {
    uploadToCloud,
    getCloudImages,
    getCloudUniqueWords,
    deleteCloudImage,
    unsyncFromCloud,
    unsyncById,
    saveToLocal,
    isConfigured: isSupabaseConfigured(),
  };
}
