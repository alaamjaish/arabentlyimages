"use client";

import { useState } from "react";
import { Star, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { usePresets } from "@/lib/hooks/use-presets";
import type { Preset } from "@/types/preset";

interface PresetManagerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presets: Preset[];           // Receive presets from parent
  onPresetsChange: () => void; // Callback to refresh after modifications
}

export function PresetManager({ open, onOpenChange, presets, onPresetsChange }: PresetManagerProps) {
  // Only need mutation functions from hook, use presets from props
  const { isLoading, setAsDefault, clearDefault, deletePreset } = usePresets();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [presetToDelete, setPresetToDelete] = useState<string | null>(null);

  const handleSetDefault = async (id: string) => {
    const success = await setAsDefault(id);
    if (success) onPresetsChange(); // Refresh parent's list
  };

  const handleClearDefault = async () => {
    const success = await clearDefault();
    if (success) onPresetsChange(); // Refresh parent's list
  };

  const handleDelete = (id: string) => {
    setPresetToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (presetToDelete) {
      const success = await deletePreset(presetToDelete);
      if (success) onPresetsChange(); // Refresh parent's list
      setPresetToDelete(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Manage Presets</DialogTitle>
          <DialogDescription>
            Set a default preset or delete presets you no longer need.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[400px] pr-4">
          {presets.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">
              <p>No presets saved yet.</p>
              <p className="text-sm mt-1">
                Save your current settings as a preset to see them here.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/70 bg-background/50"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {preset.isDefault && (
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                      )}
                      <span className="font-medium truncate">{preset.name}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Created {formatDate(preset.createdAt)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {preset.styles.length} style{preset.styles.length !== 1 ? "s" : ""} | {preset.visualMood} | {preset.aspectRatio}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                    {preset.isDefault ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleClearDefault}
                        disabled={isLoading}
                      >
                        Remove Default
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(preset.id)}
                        disabled={isLoading}
                      >
                        <Star className="h-3 w-3 mr-1" />
                        Set Default
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDelete(preset.id)}
                      disabled={isLoading}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Preset?"
        description="Are you sure you want to delete this preset? This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={handleConfirmDelete}
        destructive
      />
    </Dialog>
  );
}
