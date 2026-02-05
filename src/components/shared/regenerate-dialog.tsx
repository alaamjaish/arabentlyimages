"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import type { LocalImage } from "@/types/image";
import { STYLES } from "@/lib/constants/styles";

interface RegenerateDialogProps {
  image: LocalImage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRegenerate: (image: LocalImage, additionalPrompt: string) => void;
  isGenerating?: boolean;
}

export function RegenerateDialog({
  image,
  open,
  onOpenChange,
  onRegenerate,
  isGenerating = false,
}: RegenerateDialogProps) {
  const [additionalPrompt, setAdditionalPrompt] = useState("");

  // Reset/populate the additional prompt when dialog opens or image changes
  useEffect(() => {
    if (open && image) {
      setAdditionalPrompt(image.additionalPrompt || "");
    }
  }, [open, image]);

  const handleGenerate = () => {
    if (!image) return;
    onRegenerate(image, additionalPrompt);
    onOpenChange(false);
  };

  if (!image) return null;

  const styleLabel = STYLES[image.style]?.label || image.style;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Regenerate Image</DialogTitle>
          <DialogDescription>
            Generate a new variation of this image with optional prompt adjustments.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label>Word</Label>
            <div className="rounded-md border bg-muted/50 px-3 py-2" dir="auto">
              {image.word}
            </div>
          </div>

          <div className="grid gap-2">
            <Label>Style</Label>
            <div>
              <Badge variant="secondary">{styleLabel}</Badge>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="additional-prompt">Additional Prompt (optional)</Label>
            <Textarea
              id="additional-prompt"
              placeholder="Add extra instructions or context for generation..."
              value={additionalPrompt}
              onChange={(e) => setAdditionalPrompt(e.target.value)}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              Modify or add instructions to influence the generated image.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
