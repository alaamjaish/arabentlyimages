export interface ResolutionDefinition {
  key: string;
  label: string;
  description: string;
  apiValue: string;
}

export const RESOLUTIONS: Record<string, ResolutionDefinition> = {
  "1K": {
    key: "1K",
    label: "1K",
    description: "1024px - Fast generation, smaller file size",
    apiValue: "1K",
  },
  "2K": {
    key: "2K",
    label: "2K",
    description: "2048px - Balanced quality and speed",
    apiValue: "2K",
  },
  "4K": {
    key: "4K",
    label: "4K",
    description: "4096px - Highest quality, larger file size",
    apiValue: "4K",
  },
};
