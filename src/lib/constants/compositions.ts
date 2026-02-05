export interface CompositionDefinition {
  key: string;
  label: string;
  description: string;
}

export const COMPOSITIONS: Record<string, CompositionDefinition> = {
  centered: {
    key: "centered",
    label: "Centered",
    description: "subject centered in the frame with balanced composition",
  },
  "breathing-room": {
    key: "breathing-room",
    label: "Breathing Room",
    description:
      "subject with generous whitespace around it, leaving room for context or text",
  },
  "full-bleed": {
    key: "full-bleed",
    label: "Full Bleed",
    description:
      "subject fills the entire frame edge-to-edge with minimal margins",
  },
};
