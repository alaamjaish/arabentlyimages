"use client";

import { useGeneratorStore } from "@/store/generator-store";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { parseTexts } from "@/lib/utils/text-parser";

export function TextsInput() {
  const { textsInput, setTextsInput } = useGeneratorStore();
  const parsedTexts = parseTexts(textsInput);

  return (
    <div className="space-y-2">
      <Label htmlFor="texts">Dialogue / Monologue Texts</Label>
      <Textarea
        id="texts"
        placeholder={`U2-L4-P1\nT18\nسارة: صباح الخير.\nخالد: صباح النور.\nT19\nأنا اليوم رحت الدوام...`}
        value={textsInput}
        onChange={(e) => setTextsInput(e.target.value)}
        className="min-h-[200px] font-mono"
        dir="auto"
      />
      <p className="text-xs text-muted-foreground">
        Paste formatted text. Section headers (U2-L4-P1) and text markers (T18) are detected automatically.
      </p>
      {parsedTexts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {parsedTexts.map((t, index) => (
            <Badge key={index} variant="secondary">
              {t.sectionLabel ? `${t.sectionLabel} / ` : ""}{t.textNumber}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
