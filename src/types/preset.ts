export interface Preset {
  id: string;
  name: string;
  styles: string[];
  selectionMode: "single" | "multi";
  outlineStyle: string;
  visualMood: string;
  useBrandColors: boolean;
  background: string;
  composition: string;
  aspectRatio: string;
  textContent: string;
  resolution: string;
  variationsPerWord: number;
  llmAssistedPrompting: boolean;
  additionalPrompt?: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PresetInput {
  name: string;
  styles: string[];
  selectionMode: "single" | "multi";
  outlineStyle: string;
  visualMood: string;
  useBrandColors: boolean;
  background: string;
  composition: string;
  aspectRatio: string;
  textContent: string;
  resolution: string;
  variationsPerWord: number;
  llmAssistedPrompting: boolean;
  additionalPrompt?: string;
  isDefault?: boolean;
}
