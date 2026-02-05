export interface AspectRatioDefinition {
  key: string;
  label: string;
  description: string;
}

export const ASPECT_RATIOS: Record<string, AspectRatioDefinition> = {
  "1:1": {
    key: "1:1",
    label: "1:1",
    description: "Square - Flashcards, social media",
  },
  "4:3": {
    key: "4:3",
    label: "4:3",
    description: "Standard - Traditional display",
  },
  "16:9": {
    key: "16:9",
    label: "16:9",
    description: "Wide - Presentations, video",
  },
  "3:4": {
    key: "3:4",
    label: "3:4",
    description: "Portrait - Vertical cards",
  },
  "9:16": {
    key: "9:16",
    label: "9:16",
    description: "Tall - Mobile stories",
  },
};
