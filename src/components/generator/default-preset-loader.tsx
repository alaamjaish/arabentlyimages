"use client";

import { useEffect, useRef } from "react";
import { useGeneratorStore, type GeneratorState } from "@/store/generator-store";
import { supabase, isSupabaseConfigured } from "@/lib/db/supabase";
import type { Preset } from "@/types/preset";
import type { GeneratorSettings } from "@/types/generator";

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

function presetToSettings(preset: Preset): GeneratorSettings {
  return {
    styles: preset.styles,
    outlineStyle: preset.outlineStyle as GeneratorSettings["outlineStyle"],
    visualMood: preset.visualMood,
    useBrandColors: preset.useBrandColors,
    background: preset.background,
    composition: preset.composition,
    aspectRatio: preset.aspectRatio,
    textContent: preset.textContent,
    resolution: preset.resolution as GeneratorSettings["resolution"],
    variationsPerWord: preset.variationsPerWord,
    llmAssistedPrompting: preset.llmAssistedPrompting,
    additionalPrompt: preset.additionalPrompt,
  };
}

export function DefaultPresetLoader() {
  const loadPreset = useGeneratorStore((state: GeneratorState) => state.loadPreset);
  const setSelectionMode = useGeneratorStore((state: GeneratorState) => state.setSelectionMode);
  const hasLoaded = useRef(false);

  useEffect(() => {
    // Only load once
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    async function loadDefaultPreset() {
      if (!isSupabaseConfigured() || !supabase) {
        return;
      }

      try {
        const { data, error } = await supabase
          .from("presets")
          .select("*")
          .eq("is_default", true)
          .single();

        if (error) {
          // PGRST116 means no rows returned - not an error for our case
          if (error.code === "PGRST116") {
            return;
          }
          console.error("Failed to load default preset:", error);
          return;
        }

        if (data) {
          const preset = rowToPreset(data);
          loadPreset(presetToSettings(preset));
          setSelectionMode(preset.selectionMode);
          console.log(`Loaded default preset: ${preset.name}`);
        }
      } catch (err) {
        console.error("Failed to load default preset:", err);
      }
    }

    loadDefaultPreset();
  }, [loadPreset, setSelectionMode]);

  // This component doesn't render anything
  return null;
}
