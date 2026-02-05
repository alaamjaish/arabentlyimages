"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/db/supabase";
import type { Preset, PresetInput } from "@/types/preset";

interface UsePresetsReturn {
  presets: Preset[];
  isLoading: boolean;
  error: string | null;
  isConfigured: boolean;

  // CRUD operations
  fetchPresets: () => Promise<Preset[]>;
  getDefaultPreset: () => Promise<Preset | null>;
  savePreset: (input: PresetInput) => Promise<Preset | null>;
  deletePreset: (id: string) => Promise<boolean>;
  setAsDefault: (id: string) => Promise<boolean>;
  clearDefault: () => Promise<boolean>;
}

// Convert database row to Preset type
function rowToPreset(row: Record<string, unknown>): Preset {
  return {
    id: row.id as string,
    name: row.name as string,
    styles: row.styles as string[],
    selectionMode: (row.selection_mode as "single" | "multi") || "single",
    outlineStyle: row.outline_style as string,
    visualMood: row.visual_mood as string,
    useBrandColors: row.use_brand_colors as boolean,
    background: row.background as string,
    composition: row.composition as string,
    aspectRatio: row.aspect_ratio as string,
    textContent: row.text_content as string,
    resolution: row.resolution as string,
    variationsPerWord: row.variations_per_word as number,
    llmAssistedPrompting: row.llm_assisted_prompting as boolean,
    additionalPrompt: row.additional_prompt as string | undefined,
    isDefault: row.is_default as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

// Convert PresetInput to database row format
function presetInputToRow(input: PresetInput): Record<string, unknown> {
  return {
    name: input.name,
    styles: input.styles,
    selection_mode: input.selectionMode,
    outline_style: input.outlineStyle,
    visual_mood: input.visualMood,
    use_brand_colors: input.useBrandColors,
    background: input.background,
    composition: input.composition,
    aspect_ratio: input.aspectRatio,
    text_content: input.textContent,
    resolution: input.resolution,
    variations_per_word: input.variationsPerWord,
    llm_assisted_prompting: input.llmAssistedPrompting,
    additional_prompt: input.additionalPrompt || null,
    is_default: input.isDefault || false,
  };
}

export function usePresets(): UsePresetsReturn {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isConfigured = isSupabaseConfigured();

  const fetchPresets = useCallback(async (): Promise<Preset[]> => {
    if (!isConfigured || !supabase) {
      return [];
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("presets")
        .select("*")
        .order("name", { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      const fetchedPresets = (data || []).map(rowToPreset);
      setPresets(fetchedPresets);
      return fetchedPresets;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to fetch presets";
      setError(message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  const getDefaultPreset = useCallback(async (): Promise<Preset | null> => {
    if (!isConfigured || !supabase) {
      return null;
    }

    try {
      const { data, error: fetchError } = await supabase
        .from("presets")
        .select("*")
        .eq("is_default", true)
        .single();

      if (fetchError) {
        // PGRST116 means no rows returned - not an error for our case
        if (fetchError.code === "PGRST116") {
          return null;
        }
        throw fetchError;
      }

      return data ? rowToPreset(data) : null;
    } catch (err) {
      console.error("Failed to fetch default preset:", err);
      return null;
    }
  }, [isConfigured]);

  const savePreset = useCallback(async (input: PresetInput): Promise<Preset | null> => {
    if (!isConfigured || !supabase) {
      setError("Supabase is not configured");
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      // If this preset should be default, clear existing default first
      if (input.isDefault) {
        await supabase
          .from("presets")
          .update({ is_default: false })
          .eq("is_default", true);
      }

      const row = presetInputToRow(input);
      const { data, error: insertError } = await supabase
        .from("presets")
        .insert(row)
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      const newPreset = rowToPreset(data);

      // Update local state
      setPresets((prev) => [...prev, newPreset].sort((a, b) => a.name.localeCompare(b.name)));

      return newPreset;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save preset";
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  const deletePreset = useCallback(async (id: string): Promise<boolean> => {
    if (!isConfigured || !supabase) {
      setError("Supabase is not configured");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: deleteError } = await supabase
        .from("presets")
        .delete()
        .eq("id", id);

      if (deleteError) {
        throw deleteError;
      }

      // Update local state
      setPresets((prev) => prev.filter((p) => p.id !== id));

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete preset";
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  const setAsDefault = useCallback(async (id: string): Promise<boolean> => {
    if (!isConfigured || !supabase) {
      setError("Supabase is not configured");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      // First, clear existing default
      await supabase
        .from("presets")
        .update({ is_default: false })
        .eq("is_default", true);

      // Then set new default
      const { error: updateError } = await supabase
        .from("presets")
        .update({ is_default: true, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (updateError) {
        throw updateError;
      }

      // Update local state
      setPresets((prev) =>
        prev.map((p) => ({
          ...p,
          isDefault: p.id === id,
        }))
      );

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to set default preset";
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  const clearDefault = useCallback(async (): Promise<boolean> => {
    if (!isConfigured || !supabase) {
      setError("Supabase is not configured");
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error: updateError } = await supabase
        .from("presets")
        .update({ is_default: false })
        .eq("is_default", true);

      if (updateError) {
        throw updateError;
      }

      // Update local state
      setPresets((prev) =>
        prev.map((p) => ({
          ...p,
          isDefault: false,
        }))
      );

      return true;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to clear default preset";
      setError(message);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  // Fetch presets on mount
  useEffect(() => {
    if (isConfigured) {
      fetchPresets();
    }
  }, [isConfigured, fetchPresets]);

  return {
    presets,
    isLoading,
    error,
    isConfigured,
    fetchPresets,
    getDefaultPreset,
    savePreset,
    deletePreset,
    setAsDefault,
    clearDefault,
  };
}
