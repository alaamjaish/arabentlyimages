export interface BackgroundDefinition {
  key: string;
  label: string;
  description: string;
}

export const BACKGROUNDS: Record<string, BackgroundDefinition> = {
  clean: {
    key: "clean",
    label: "Clean",
    description:
      "pure clean white background, subject isolated for easy background removal",
  },
  minimal: {
    key: "minimal",
    label: "Minimal",
    description:
      "simple shadow, floor, or subtle environmental hint that doesn't distract from the subject",
  },
  "full-scene": {
    key: "full-scene",
    label: "Full Scene",
    description:
      "contextual scene background showing the subject in a relevant environment",
  },
};
