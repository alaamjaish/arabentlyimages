"use client";

import { useGeneratorStore } from "@/store/generator-store";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { STYLES, STYLE_CATEGORIES, STYLES_BY_CATEGORY } from "@/lib/constants/styles";
import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function StyleSelector() {
  const { settings, updateSettings, selectionMode, setSelectionMode } =
    useGeneratorStore();

  const handleStyleClick = (styleKey: string) => {
    if (selectionMode === "single") {
      updateSettings({ styles: [styleKey] });
    } else {
      const currentStyles = settings.styles;
      if (currentStyles.includes(styleKey)) {
        if (currentStyles.length > 1) {
          updateSettings({
            styles: currentStyles.filter((s: string) => s !== styleKey),
          });
        }
      } else {
        updateSettings({ styles: [...currentStyles, styleKey] });
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Art Style</Label>
        <ToggleGroup
          type="single"
          value={selectionMode}
          onValueChange={(v) => {
            if (v) {
              setSelectionMode(v as "single" | "multi");
              if (v === "single" && settings.styles.length > 1) {
                updateSettings({ styles: [settings.styles[0]] });
              }
            }
          }}
          size="sm"
        >
          <ToggleGroupItem value="single">Single</ToggleGroupItem>
          <ToggleGroupItem value="multi">Multi-Style</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* All Styles - Grouped by Category in Rows */}
      <div className="space-y-2">
        {STYLE_CATEGORIES.map((category) => {
          const stylesInCategory = STYLES_BY_CATEGORY[category] || [];
          return (
            <div key={category} className="flex flex-wrap gap-2">
              {stylesInCategory.map((style) => (
                <Button
                  key={style.key}
                  variant={settings.styles.includes(style.key) ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "text-xs",
                    settings.styles.includes(style.key) &&
                      "bg-primary text-primary-foreground"
                  )}
                  title={style.description}
                  onClick={() => handleStyleClick(style.key)}
                >
                  {style.label}
                </Button>
              ))}
            </div>
          );
        })}
      </div>

      {/* Selected Styles Summary */}
      {selectionMode === "multi" && settings.styles.length > 0 && (
        <div className="text-xs text-muted-foreground">
          Selected: {settings.styles.map((s: string) => STYLES[s]?.label).join(", ")}
        </div>
      )}
    </div>
  );
}
