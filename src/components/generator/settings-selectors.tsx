"use client";

import { useRef, useCallback } from "react";
import { useGeneratorStore } from "@/store/generator-store";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MOODS } from "@/lib/constants/moods";
import { BACKGROUNDS } from "@/lib/constants/backgrounds";
import { COMPOSITIONS } from "@/lib/constants/compositions";
import { TEXT_OPTIONS } from "@/lib/constants/text-options";
import { ASPECT_RATIOS } from "@/lib/constants/aspect-ratios";
import { OUTLINE_STYLES } from "@/lib/constants/outline-styles";
import { RESOLUTIONS } from "@/lib/constants/resolutions";
import { Upload, X, Minus, Plus } from "lucide-react";

// Exported separately so it can be placed after VocabularyInput
export function LLMAssistedToggle() {
  const { settings, updateSettings } = useGeneratorStore();

  return (
    <div className="flex items-center justify-between">
      <div className="space-y-0.5">
        <Label className="text-xs">LLM-Assisted Prompting</Label>
        <p className="text-[10px] text-muted-foreground">
          Use AI to generate visual concepts
        </p>
      </div>
      <Switch
        checked={settings.llmAssistedPrompting}
        onCheckedChange={(checked) =>
          updateSettings({ llmAssistedPrompting: checked })
        }
      />
    </div>
  );
}

export function SettingsSelectors() {
  const { settings, updateSettings, setReferenceImage, clearReferenceImage } =
    useGeneratorStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        const base64Data = base64.split(",")[1];
        setReferenceImage(base64Data);
      };
      reader.readAsDataURL(file);
    },
    [setReferenceImage]
  );

  const decrementVariations = () => {
    if (settings.variationsPerWord > 1) {
      updateSettings({ variationsPerWord: settings.variationsPerWord - 1 });
    }
  };

  const incrementVariations = () => {
    if (settings.variationsPerWord < 4) {
      updateSettings({ variationsPerWord: settings.variationsPerWord + 1 });
    }
  };

  return (
    <div className="space-y-4">
      {/* Outline Style */}
      <div className="space-y-2">
        <Label className="text-xs">Outline Style</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(OUTLINE_STYLES).map((outline) => (
            <Button
              key={outline.key}
              variant={
                settings.outlineStyle === outline.key ? "default" : "outline"
              }
              size="sm"
              className="text-xs"
              onClick={() =>
                updateSettings({
                  outlineStyle: outline.key as
                    | "bold"
                    | "thin"
                    | "none"
                    | "not-mentioned",
                })
              }
            >
              {outline.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Visual Mood */}
      <div className="space-y-2">
        <Label className="text-xs">Visual Mood</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(MOODS).map((mood) => (
            <Button
              key={mood.key}
              variant={settings.visualMood === mood.key ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => updateSettings({ visualMood: mood.key })}
            >
              {mood.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Color Palette (formerly Brand Colors toggle) */}
      <div className="space-y-2">
        <Label className="text-xs">Color Palette</Label>
        <div className="flex flex-wrap gap-2">
          <Button
            variant={settings.useBrandColors ? "default" : "outline"}
            size="sm"
            className="text-xs"
            onClick={() => updateSettings({ useBrandColors: true })}
          >
            Brand Colors
          </Button>
          <Button
            variant={!settings.useBrandColors ? "default" : "outline"}
            size="sm"
            className="text-xs"
            onClick={() => updateSettings({ useBrandColors: false })}
          >
            Default Colors
          </Button>
        </div>
      </div>

      {/* Background */}
      <div className="space-y-2">
        <Label className="text-xs">Background</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(BACKGROUNDS).map((bg) => (
            <Button
              key={bg.key}
              variant={settings.background === bg.key ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => updateSettings({ background: bg.key })}
            >
              {bg.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Composition */}
      <div className="space-y-2">
        <Label className="text-xs">Composition</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(COMPOSITIONS).map((comp) => (
            <Button
              key={comp.key}
              variant={settings.composition === comp.key ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => updateSettings({ composition: comp.key })}
            >
              {comp.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-2">
        <Label className="text-xs">Aspect Ratio</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(ASPECT_RATIOS).map((ratio) => (
            <Button
              key={ratio.key}
              variant={
                settings.aspectRatio === ratio.key ? "default" : "outline"
              }
              size="sm"
              className="text-xs"
              onClick={() => updateSettings({ aspectRatio: ratio.key })}
            >
              {ratio.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Text in Image */}
      <div className="space-y-2">
        <Label className="text-xs">Text in Image</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(TEXT_OPTIONS).map((opt) => (
            <Button
              key={opt.key}
              variant={settings.textContent === opt.key ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => updateSettings({ textContent: opt.key })}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Resolution */}
      <div className="space-y-2">
        <Label className="text-xs">Resolution</Label>
        <div className="flex flex-wrap gap-2">
          {Object.values(RESOLUTIONS).map((res) => (
            <Button
              key={res.key}
              variant={settings.resolution === res.key ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() =>
                updateSettings({
                  resolution: res.key as "1K" | "2K" | "4K",
                })
              }
            >
              {res.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Variations per Word - inline with +/- controls */}
      <div className="flex items-center justify-between">
        <Label className="text-xs">Variations per Word</Label>
        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="outline"
            className="h-7 w-7"
            onClick={decrementVariations}
            disabled={settings.variationsPerWord <= 1}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <span className="w-6 text-center text-sm font-medium">
            {settings.variationsPerWord}
          </span>
          <Button
            size="icon"
            variant="outline"
            className="h-7 w-7"
            onClick={incrementVariations}
            disabled={settings.variationsPerWord >= 4}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="border-t" />

      {/* Optional Section */}
      <div className="space-y-4">
        <span className="text-sm font-medium">Optional</span>

        {/* Additional Prompt */}
        <div className="space-y-2">
          <Label className="text-xs">Additional Prompt</Label>
          <Textarea
            placeholder="e.g., 'person looking at map' for 'lost'"
            value={settings.additionalPrompt || ""}
            onChange={(e) =>
              updateSettings({ additionalPrompt: e.target.value })
            }
            className="text-xs min-h-[60px]"
          />
          <p className="text-[10px] text-muted-foreground">
            Help the AI understand context for ambiguous words
          </p>
        </div>

        {/* Reference Image */}
        <div className="space-y-2">
          <Label className="text-xs">Reference Image</Label>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/*"
            onChange={handleImageUpload}
          />
          {settings.referenceImageBase64 ? (
            <div className="relative">
              <img
                src={`data:image/png;base64,${settings.referenceImageBase64}`}
                alt="Reference"
                className="w-full h-24 object-cover rounded-md border"
              />
              <Button
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6"
                onClick={clearReferenceImage}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              className="w-full h-20 flex flex-col gap-1"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              <span className="text-xs">Upload Reference Image</span>
            </Button>
          )}
          <p className="text-[10px] text-muted-foreground">
            Optional image to guide the style or composition
          </p>
        </div>
      </div>
    </div>
  );
}
