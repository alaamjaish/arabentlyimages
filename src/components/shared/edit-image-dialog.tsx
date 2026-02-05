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
import { Loader2 } from "lucide-react";
import type { LocalImage } from "@/types/image";

interface EditImageDialogProps {
  image: LocalImage | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (image: LocalImage, editPrompt: string) => void;
  isEditing?: boolean;
}

export function EditImageDialog({
  image,
  open,
  onOpenChange,
  onEdit,
  isEditing = false,
}: EditImageDialogProps) {
  const [editPrompt, setEditPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // Reset edit prompt when dialog opens
  useEffect(() => {
    if (open) {
      setEditPrompt("");
    }
  }, [open]);

  // Create object URL for image preview
  useEffect(() => {
    if (image?.imageBlob) {
      const url = URL.createObjectURL(image.imageBlob);
      setImageUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (image?.cloudImageUrl) {
      setImageUrl(image.cloudImageUrl);
    }
  }, [image]);

  const handleApplyEdit = () => {
    if (!image || !editPrompt.trim()) return;
    onEdit(image, editPrompt.trim());
    onOpenChange(false);
  };

  if (!image) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Image</DialogTitle>
          <DialogDescription>
            Describe the changes you want to make to this image.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          {/* Image Preview */}
          <div className="flex justify-center">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={image.word}
                className="h-40 w-40 rounded-lg object-cover border"
              />
            ) : (
              <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-muted">
                <span className="text-muted-foreground">Loading...</span>
              </div>
            )}
          </div>

          {/* Word display */}
          <div className="text-center text-sm text-muted-foreground" dir="auto">
            {image.word}
          </div>

          {/* Edit instruction textarea */}
          <div className="grid gap-2">
            <Label htmlFor="edit-prompt">Edit Instruction</Label>
            <Textarea
              id="edit-prompt"
              placeholder="Describe your edit (e.g., 'add a red heart', 'make background blue', 'remove the text')"
              value={editPrompt}
              onChange={(e) => setEditPrompt(e.target.value)}
              rows={3}
              autoFocus
            />
            <p className="text-xs text-muted-foreground">
              Be specific about what you want to change in the image.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleApplyEdit}
            disabled={isEditing || !editPrompt.trim()}
          >
            {isEditing ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Applying Edit...
              </>
            ) : (
              "Apply Edit"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
