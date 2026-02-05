"use client";

import { useState } from "react";
import { Star, Save, Settings2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
} from "@/components/ui/select";
import { usePresets } from "@/lib/hooks/use-presets";
import { useGeneratorStore } from "@/store/generator-store";
import { SavePresetDialog } from "./save-preset-dialog";
import { PresetManager } from "./preset-manager";
import type { Preset } from "@/types/preset";
import type { GeneratorSettings } from "@/types/generator";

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

export function PresetSelector() {
  const { presets, isLoading, isConfigured, fetchPresets } = usePresets();
  const { loadPreset, setSelectionMode } = useGeneratorStore();
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  // Use "__init__" to distinguish initial state (no user selection yet) from
  // user explicitly selecting "Default Settings" (null)
  const [activePresetId, setActivePresetId] = useState<string | "__init__" | null>("__init__");

  const handlePresetSelect = (presetId: string) => {
    if (presetId === "__save__") {
      setSaveDialogOpen(true);
      return;
    }
    if (presetId === "__manage__") {
      setManagerOpen(true);
      return;
    }
    if (presetId === "__default__") {
      // Reset to default settings
      useGeneratorStore.getState().resetSettings();
      setActivePresetId(null);
      return;
    }

    const preset = presets.find((p) => p.id === presetId);
    if (preset) {
      loadPreset(presetToSettings(preset));
      setSelectionMode(preset.selectionMode);
      setActivePresetId(presetId);
    }
  };

  // Handle new preset saved
  const handlePresetSaved = (newPreset: Preset) => {
    setActivePresetId(newPreset.id);
    fetchPresets(); // Refresh the list (API call only, no page refresh)
  };

  // Compute display name for trigger
  const defaultPreset = presets.find((p) => p.isDefault);
  const activePreset = activePresetId && activePresetId !== "__init__"
    ? presets.find((p) => p.id === activePresetId)
    : null;

  let displayName = "Default Settings";
  if (activePresetId === "__init__" && defaultPreset) {
    // Initial state with a default preset - show default preset name
    displayName = defaultPreset.name;
  } else if (activePreset) {
    // User selected a specific preset
    displayName = activePreset.name;
  }
  // else: User selected "Default Settings" or no default exists - show "Default Settings"

  if (!isConfigured) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Select value="" onValueChange={handlePresetSelect}>
        <SelectTrigger className="w-[200px] h-9">
          <span className="truncate">{displayName}</span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__default__">
            <span className="flex items-center gap-2">
              Default Settings
            </span>
          </SelectItem>

          {presets.length > 0 && <SelectSeparator />}

          {presets.map((preset) => (
            <SelectItem key={preset.id} value={preset.id}>
              <span className="flex items-center gap-2">
                {preset.isDefault && (
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                )}
                {preset.name}
              </span>
            </SelectItem>
          ))}

          <SelectSeparator />

          <SelectItem value="__save__">
            <span className="flex items-center gap-2 text-primary">
              <Save className="h-3 w-3" />
              Save Current...
            </span>
          </SelectItem>

          <SelectItem value="__manage__">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Settings2 className="h-3 w-3" />
              Manage Presets...
            </span>
          </SelectItem>
        </SelectContent>
      </Select>

      {isLoading && (
        <span className="text-xs text-muted-foreground">Loading...</span>
      )}

      <SavePresetDialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen} onSave={handlePresetSaved} />
      <PresetManager
        open={managerOpen}
        onOpenChange={setManagerOpen}
        presets={presets}
        onPresetsChange={fetchPresets}
      />
    </div>
  );
}
