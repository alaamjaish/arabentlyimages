"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { usePresets } from "@/lib/hooks/use-presets";
import { useGeneratorStore } from "@/store/generator-store";
import type { Preset, PresetInput } from "@/types/preset";

interface SavePresetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave?: (preset: Preset) => void;
}

export function SavePresetDialog({ open, onOpenChange, onSave }: SavePresetDialogProps) {
  const { settings, selectionMode } = useGeneratorStore();
  const { savePreset, isLoading } = usePresets();
  const [name, setName] = useState("");
  const [setAsDefault, setSetAsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      setError("Please enter a preset name");
      return;
    }

    setError(null);

    const input: PresetInput = {
      name: name.trim(),
      styles: settings.styles,
      selectionMode,
      outlineStyle: settings.outlineStyle,
      visualMood: settings.visualMood,
      useBrandColors: settings.useBrandColors,
      background: settings.background,
      composition: settings.composition,
      aspectRatio: settings.aspectRatio,
      textContent: settings.textContent,
      resolution: settings.resolution,
      variationsPerWord: settings.variationsPerWord,
      llmAssistedPrompting: settings.llmAssistedPrompting,
      additionalPrompt: settings.additionalPrompt,
      isDefault: setAsDefault,
    };

    const result = await savePreset(input);
    if (result) {
      onSave?.(result);
      setName("");
      setSetAsDefault(false);
      onOpenChange(false);
    } else {
      setError("Failed to save preset. Please try again.");
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setName("");
      setSetAsDefault(false);
      setError(null);
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Save Preset</DialogTitle>
          <DialogDescription>
            Save your current settings as a reusable preset.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="preset-name">Preset Name</Label>
            <Input
              id="preset-name"
              placeholder="e.g., Arabic Theme"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSave();
                }
              }}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="set-default">Set as Default</Label>
              <p className="text-xs text-muted-foreground">
                Load this preset automatically on page start
              </p>
            </div>
            <Switch
              id="set-default"
              checked={setAsDefault}
              onCheckedChange={setSetAsDefault}
            />
          </div>

          <div className="rounded-lg border border-border/70 p-3 space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Settings Summary
            </p>
            <div className="text-sm space-y-1">
              <p>
                <span className="text-muted-foreground">Styles:</span>{" "}
                {settings.styles.length > 0 ? settings.styles.join(", ") : "None"}
              </p>
              <p>
                <span className="text-muted-foreground">Mode:</span> {selectionMode}
              </p>
              <p>
                <span className="text-muted-foreground">Mood:</span> {settings.visualMood}
              </p>
              <p>
                <span className="text-muted-foreground">Background:</span> {settings.background}
              </p>
              <p>
                <span className="text-muted-foreground">Aspect Ratio:</span> {settings.aspectRatio}
              </p>
              <p>
                <span className="text-muted-foreground">Variations:</span> {settings.variationsPerWord}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading}>
            {isLoading ? "Saving..." : "Save Preset"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
