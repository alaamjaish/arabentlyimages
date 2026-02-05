export interface OutlineStyleDefinition {
  key: string;
  label: string;
  description: string;
}

export const OUTLINE_STYLES: Record<string, OutlineStyleDefinition> = {
  bold: {
    key: "bold",
    label: "Bold",
    description: "thick bold outlines around shapes and subjects",
  },
  thin: {
    key: "thin",
    label: "Thin",
    description: "delicate thin outlines with fine linework",
  },
  none: {
    key: "none",
    label: "None",
    description: "no outlines, shapes defined by color and shading only",
  },
  "not-mentioned": {
    key: "not-mentioned",
    label: "AI's Choice",
    description: "let the AI decide the appropriate outline style",
  },
};
